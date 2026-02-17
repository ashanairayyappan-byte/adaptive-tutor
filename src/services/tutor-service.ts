import { subjectTutorAgent } from "../mastra/agents/subject-tutor-agent";
import { generateWithLegacyFallback } from "../mastra/agent-generate";
import { initializeStudentSession } from "../mastra/memory/initialize-student-session";
import { 
  updateTopicProgress,
  setCurrentTopic,
  updateStudentProfile, 
  getStudentProfileFromThread 
} from "../mastra/memory/update-student-profile";
import { StudentProfile } from "../mastra/memory/student-profile";
import { Logger } from "../utils/logger";

/**
 * Not used yet.
 * Service layer for tutor interactions
 * This layer handles business logic and coordinates between agents, memory, and handlers
 */

export interface TutorRequest {
  userId: string;
  message: string;
  gradeLevel?: StudentProfile['gradeLevel'];
  threadId?: string;
}

export interface TutorResponse {
  response: string;
  threadId: string;
  studentProfile?: StudentProfile;
}

export interface AnswerCheckRequest {
  userId: string;
  threadId: string;
  problem: string;
  userAnswer: string;
  correctAnswer: string;
}

export interface AnswerCheckResponse {
  response: string;
  isCorrect: boolean;
  studentProfile: StudentProfile;
}

/**
 * Service class for tutor operations
 */
export class TutorService {
  /**
   * Process a tutor request (question, explanation, etc.)
   */
  async processRequest(request: TutorRequest): Promise<TutorResponse> {
    const { userId, message, gradeLevel = 9, threadId } = request;

    // Generate or use existing threadId
    const sessionThreadId = threadId || `tutor-thread-${userId}-${Date.now()}`;

    try {
      // Ensure student profile exists
      let studentProfile = await this.ensureStudentProfile(
        sessionThreadId,
        userId,
        gradeLevel
      );

      Logger.logInput('tutorService', 'processRequest', {
        threadId: sessionThreadId,
        message,
        studentProfile,
      });

      // Generate response using the agent (with legacy fallback for Google Gemini)
      const response = await generateWithLegacyFallback(
        subjectTutorAgent as never,
        [{ role: "user", content: message }],
        { threadId: sessionThreadId, resourceId: userId }
      );

      const responseText = response.text;

      Logger.logOutput('tutorService', 'processRequest', {
        threadId: sessionThreadId,
        response: responseText,
      });

      return {
        response: responseText,
        threadId: sessionThreadId,
        studentProfile,
      };
    } catch (error) {
      Logger.log('tutorService', 'processRequestError', request, { 
        error: String(error) 
      });
      throw error;
    }
  }

  /**
   * Check a student's answer and update their profile
   */
  async checkAnswer(request: AnswerCheckRequest): Promise<AnswerCheckResponse> {
    const { userId, threadId, problem, userAnswer, correctAnswer } = request;

    try {
      // Get current student profile
      const studentProfile = await getStudentProfileFromThread(threadId);
      if (!studentProfile) {
        throw new Error(`Student profile not found for thread ${threadId}`);
      }

      // Use checkAnswer tool through the agent (with legacy fallback for Google Gemini)
      const response = await generateWithLegacyFallback(
        subjectTutorAgent as never,
        [
          {
            role: "user",
            content: `Check my answer: Problem: ${problem}, My answer: ${userAnswer}, Correct answer: ${correctAnswer}`,
          },
        ],
        { threadId, resourceId: userId }
      );

      const isCorrect = userAnswer.trim() === correctAnswer.trim();
      const responseText = response.text;

      // Update student profile based on result
      await this.updateProfileFromAnswer(
        threadId,
        problem,
        isCorrect,
        studentProfile
      );

      // Get updated profile
      const updatedProfile = await getStudentProfileFromThread(threadId);

      Logger.log('tutorService', 'checkAnswer', {
        threadId,
        problem,
        isCorrect,
      }, {
        response: responseText,
        updatedProfile,
      });

      return {
        response: responseText,
        isCorrect,
        studentProfile: updatedProfile || studentProfile,
      };
    } catch (error) {
      Logger.log('tutorService', 'checkAnswerError', {
        threadId,
        problem,
      }, { error: String(error) });
      throw error;
    }
  }

  /**
   * Get student profile for a thread
   */
  async getStudentProfile(threadId: string): Promise<StudentProfile | null> {
    return await getStudentProfileFromThread(threadId);
  }

  /**
   * Ensure student profile exists, create if needed
   */
  private async ensureStudentProfile(
    threadId: string,
    userId: string,
    gradeLevel: StudentProfile['gradeLevel']
  ): Promise<StudentProfile> {
    let studentProfile = await getStudentProfileFromThread(threadId);
    
    if (!studentProfile) {
      Logger.logInput('tutorService', 'initializeSession', {
        threadId,
        userId,
        gradeLevel,
      });

      const { studentProfile: newProfile } = await initializeStudentSession(
        threadId,
        userId,
        gradeLevel
      );
      studentProfile = newProfile;
    }

    return studentProfile;
  }

  /**
   * Update student profile based on answer correctness
   */
  private async updateProfileFromAnswer(
    threadId: string,
    problem: string,
    isCorrect: boolean,
    currentProfile: StudentProfile
  ): Promise<void> {
    // Extract topic ID from problem
    const topicId = this.extractTopicId(problem);
    
    if (topicId) {
      // Update topic progress
      await updateTopicProgress(threadId, topicId, isCorrect);
      
      // Set as current topic if not already set
      if (!currentProfile.currentTopicId) {
        await setCurrentTopic(threadId, topicId);
      }
      
      // Get updated profile to calculate confidence
      const updatedProfile = await getStudentProfileFromThread(threadId);
      if (!updatedProfile) return;
      
      // Update confidence based on overall success rate
      const allTopics = Object.values(updatedProfile.topicProgress);
      if (allTopics.length > 0) {
        const totalAttempts = allTopics.reduce((sum, p) => sum + p.attempts, 0);
        const totalSuccesses = allTopics.reduce((sum, p) => sum + p.successes, 0);
        const successRate = totalSuccesses / totalAttempts;
        
        let newConfidence: StudentProfile['confidenceLevel'];
        if (successRate >= 0.7) {
          newConfidence = 'high';
        } else if (successRate >= 0.5) {
          newConfidence = 'medium';
        } else {
          newConfidence = 'low';
        }
        
        if (newConfidence !== updatedProfile.confidenceLevel) {
          await updateStudentProfile(threadId, { confidenceLevel: newConfidence });
        }
      }
    }
  }

  /**
   * Extract topic ID from problem text
   * Maps problem content to curriculum topic IDs
   * Works for both math and physics problems
   */
  private extractTopicId(problem: string): string | null {
    const lowerProblem = problem.toLowerCase();
    
    // Math topics - map to curriculum topic IDs
    if (lowerProblem.includes('quadratic') || lowerProblem.includes('x²')) {
      return 'quadratic-equations';
    }
    if (lowerProblem.includes('linear') || lowerProblem.includes('slope')) {
      return 'linear-equations';
    }
    if (lowerProblem.includes('algebra')) {
      return 'linear-equations'; // Default to linear equations for general algebra
    }
    if (lowerProblem.includes('geometry') || lowerProblem.includes('area') || lowerProblem.includes('volume')) {
      return 'geometry-basics';
    }
    if (lowerProblem.includes('trigonometry') || lowerProblem.includes('sin') || lowerProblem.includes('cos')) {
      return 'trigonometry-basic';
    }
    if (lowerProblem.includes('polynomial') || lowerProblem.includes('factoring')) {
      return 'polynomials-basic';
    }
    if (lowerProblem.includes('exponent') || lowerProblem.includes('logarithm')) {
      return 'exponents';
    }
    if (lowerProblem.includes('systems') || lowerProblem.includes('system of')) {
      return 'systems';
    }
    
    // Physics topics - map to curriculum topic IDs (when physics curriculum is added)
    if (lowerProblem.includes('force') || lowerProblem.includes('newton')) {
      return 'forces';
    }
    if (lowerProblem.includes('motion') || lowerProblem.includes('velocity') || lowerProblem.includes('acceleration')) {
      return 'kinematics';
    }
    if (lowerProblem.includes('energy') || lowerProblem.includes('work') || lowerProblem.includes('power')) {
      return 'energy';
    }
    if (lowerProblem.includes('wave') || lowerProblem.includes('frequency') || lowerProblem.includes('wavelength')) {
      return 'waves';
    }
    if (lowerProblem.includes('electric') || lowerProblem.includes('current') || lowerProblem.includes('voltage')) {
      return 'electricity';
    }
    if (lowerProblem.includes('momentum') || lowerProblem.includes('collision')) {
      return 'momentum';
    }
    
    return null;
  }
}

// Export singleton instance
export const tutorService = new TutorService();
