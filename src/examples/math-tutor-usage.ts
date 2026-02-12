/**
 * Example usage of the Tutor Handler (Math and Physics)
 * This demonstrates how to integrate student profile tracking
 */

import { handleTutorRequest, handleAnswerCheck, getStudentProfile } from "../handlers/tutor-handler";

/**
 * Example 1: Starting a new session
 */
export async function exampleNewSession() {
  const response = await handleTutorRequest({
    userId: "user-123",
    message: "Hi, I need help with quadratic equations",
    gradeLevel: 9, // Required for new sessions
  });

  console.log("Agent Response:", response.response);
  console.log("Thread ID:", response.threadId);
  console.log("Student Profile:", response.studentProfile);
  
  // Use threadId for subsequent requests
  return response.threadId;
}

/**
 * Example 2: Continuing an existing session
 */
export async function exampleContinueSession(threadId: string) {
  const response = await handleTutorRequest({
    userId: "user-123",
    message: "Can you explain how to solve x² + 5x + 6 = 0?",
    threadId, // Use existing threadId
  });

  console.log("Agent Response:", response.response);
  console.log("Updated Profile:", response.studentProfile);
}

/**
 * Example 3: Checking a student's answer and tracking progress
 */
export async function exampleCheckAnswer(threadId: string) {
  const result = await handleAnswerCheck(
    "user-123",
    threadId,
    "Solve: x² + 5x + 6 = 0",
    "x = -2, x = -3", // Student's answer
    "x = -2, x = -3"  // Correct answer
  );

  console.log("Is Correct:", result.isCorrect);
  console.log("Agent Feedback:", result.response);
  console.log("Updated Profile:", result.studentProfile);
  
  // The profile now includes:
  // - Updated topic progress (attempts and successes)
  // - Current topic ID
  // - Adjusted confidence level based on overall success rate
}

/**
 * Example 4: Getting current student profile
 */
export async function exampleGetProfile(threadId: string) {
  const profile = await getStudentProfile(threadId);
  
  if (profile) {
    console.log("Grade Level:", profile.gradeLevel);
    console.log("Current Topic:", profile.currentTopicId);
    console.log("Topic Progress:", profile.topicProgress);
    console.log("Confidence:", profile.confidenceLevel);
  }
}

/**
 * Example 5: Complete conversation flow
 */
export async function exampleCompleteFlow() {
  // Step 1: Start session
  const threadId = await exampleNewSession();
  
  // Step 2: Ask a question
  await exampleContinueSession(threadId);
  
  // Step 3: Check an answer
  await exampleCheckAnswer(threadId);
  
  // Step 4: View updated profile
  await exampleGetProfile(threadId);
  
  // Step 5: Continue conversation with updated context
  await handleTutorRequest({
    userId: "user-123",
    message: "Can you give me another problem to practice?",
    threadId,
  });
}

/**
 * Example 6: Using in an API endpoint (pseudo-code)
 */
/*
// In your API route handler (e.g., Express, Next.js, etc.)
app.post('/api/tutor', async (req, res) => {
  try {
    const { userId, message, gradeLevel, threadId } = req.body;
    
    const response = await handleTutorRequest({
      userId,
      message,
      gradeLevel,
      threadId,
    });
    
    res.json({
      success: true,
      data: response,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: String(error),
    });
  }
});

app.post('/api/tutor/check-answer', async (req, res) => {
  try {
    const { userId, threadId, problem, userAnswer, correctAnswer } = req.body;
    
    const result = await handleAnswerCheck(
      userId,
      threadId,
      problem,
      userAnswer,
      correctAnswer
    );
    
    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: String(error),
    });
  }
});
*/
