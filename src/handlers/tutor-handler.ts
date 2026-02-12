import { tutorService, TutorRequest, TutorResponse, AnswerCheckRequest, AnswerCheckResponse } from "../services/tutor-service";
import { StudentProfile } from "../mastra/memory/student-profile";

/**
 * Not used yet.
 * Request handler for tutor interactions (Math and Physics)
 * This is the API layer that delegates to the service layer
 */

// Re-export types for convenience
export type { TutorRequest, TutorResponse, AnswerCheckRequest, AnswerCheckResponse };

/**
 * Main handler for tutor requests (handles both math and physics)
 * Delegates to the service layer
 */
export async function handleTutorRequest(
  request: TutorRequest
): Promise<TutorResponse> {
  return await tutorService.processRequest(request);
}

/**
 * Handler specifically for checking student answers
 * Delegates to the service layer
 */
export async function handleAnswerCheck(
  userId: string,
  threadId: string,
  problem: string,
  userAnswer: string,
  correctAnswer: string
): Promise<AnswerCheckResponse> {
  return await tutorService.checkAnswer({
    userId,
    threadId,
    problem,
    userAnswer,
    correctAnswer,
  });
}

/**
 * Get student profile for a thread
 * Delegates to the service layer
 */
export async function getStudentProfile(threadId: string): Promise<StudentProfile | null> {
  return await tutorService.getStudentProfile(threadId);
}

// Legacy exports for backward compatibility (can be removed if not needed)
export const handleMathTutorRequest = handleTutorRequest;
export const handlePhysicsTutorRequest = handleTutorRequest;
