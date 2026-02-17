/**
 * Web UI Server for Tutor System
 * Provides a simple chat interface that uses the controller
 */

import "dotenv/config";
import express from 'express';
import { handleTutorTurnWithProfile } from "../controllers/tutor-controller";
import { createInitialStudentProfile } from "../mastra/memory/student-profile";
import { StudentProfile } from "../mastra/memory/student-profile";
import { startDiagnostic, submitDiagnosticAnswer } from "../controllers/diagnostic-controller";

const app = express();
app.use(express.json());
app.use(express.static('src/web-ui/public'));

const PORT = process.env.PORT || 3001;

// In-memory session storage (in production, use a database)
const sessions = new Map<string, StudentProfile>();

/**
 * Initialize or get student session
 */
app.post('/api/session', (req, res) => {
  const { sessionId, gradeLevel = 9, currentTopicId } = req.body;
  
  if (!sessionId) {
    return res.status(400).json({ error: 'Session ID required' });
  }

  let profile = sessions.get(sessionId);
  
  if (!profile) {
    profile = createInitialStudentProfile(gradeLevel as 9 | 10, currentTopicId);
    sessions.set(sessionId, profile);
  }

  res.json({ studentProfile: profile });
});

/**
 * Handle tutor turn
 */
app.post('/api/tutor', async (req, res) => {
  const { sessionId, userInput } = req.body;

  if (!sessionId || !userInput) {
    return res.status(400).json({ error: 'Session ID and user input required' });
  }

  // Get or create student profile
  let studentProfile = sessions.get(sessionId);
  if (!studentProfile) {
    studentProfile = createInitialStudentProfile(9);
    sessions.set(sessionId, studentProfile);
  }

  // Store references for error handling
  const currentSessionId = sessionId;
  const currentStudentProfile = studentProfile;

  // Log incoming request (truncate long input for readability)
  const userInputPreview = userInput.length > 80 ? userInput.slice(0, 80) + "…" : userInput;
  console.log("[tutor] request", { sessionId: currentSessionId, userInput: userInputPreview, userInputLength: userInput.length });

  try {
    // Process the turn using controller
    // Pass sessionId as userId to create a stable threadId for memory
    const result = await handleTutorTurnWithProfile({
      userInput,
      studentProfile,
      userId: currentSessionId, // Use sessionId as userId for stable threadId
    });

    // Update session with new profile
    sessions.set(currentSessionId, result.studentProfile);

    // Log response (length; empty responses are handled in controller with fallback text)
    const responsePreview = result.response?.length ?? 0;
    console.log("[tutor] response", { sessionId: currentSessionId, responseLength: responsePreview, responseEmpty: !(result.response?.trim()) });

    // Return only the LLM response
    res.json({
      response: result.response,
      studentProfile: result.studentProfile,
    });
  } catch (error) {
    console.error("[tutor] error", error);
    
    // Check for rate limit errors
    const errorMessage = error instanceof Error ? error.message : String(error);
    const errorString = String(error);
    const errorObj = error as any;
    
    // Get the most recent profile from session or use the one we had
    const profileForError = sessions.get(currentSessionId) || currentStudentProfile;
    
    // Check for tool call errors
    if (
      errorMessage.includes('tool_use_failed') ||
      errorMessage.includes('Failed to call a function') ||
      errorString.includes('tool_use_failed') ||
      (errorObj?.data?.error?.code === 'tool_use_failed')
    ) {
      // Return user-friendly message for tool call errors
      res.status(500).json({
        response: 'I encountered an issue processing your question. Please try rephrasing it or asking in a different way.',
        error: 'tool_call_failed',
        studentProfile: profileForError,
      });
    } else if (
      errorMessage.includes('Rate limit reached') ||
      errorMessage.includes('rate limit') ||
      errorString.includes('Rate limit reached') ||
      errorString.includes('rate limit') ||
      (error instanceof Error && error.name === 'AI_APICallError' && errorMessage.includes('Rate limit'))
    ) {
      // Return rate limit message
      res.status(429).json({
        response: 'Rate limit reached. Please try again in a few moments.',
        error: 'rate_limit',
        studentProfile: profileForError,
      });
    } else {
      // Generic error handling
      res.status(500).json({ 
        error: 'Failed to process request',
        message: errorMessage,
        studentProfile: profileForError,
      });
    }
  }
});

/**
 * Start diagnostic (placement). Returns first question or done.
 */
app.post('/api/diagnostic/start', async (req, res) => {
  const { sessionId, gradeLevel = 9 } = req.body;
  if (!sessionId) {
    return res.status(400).json({ error: 'Session ID required' });
  }
  const level = gradeLevel === 10 ? 10 : 9;
  try {
    const result = await startDiagnostic(sessionId, level);
    if (result.kind === 'error') {
      return res.status(400).json({ error: result.message });
    }
    if (result.kind === 'done') {
      sessions.set(sessionId, result.studentProfile);
      return res.json({ done: true, output: result.output, studentProfile: result.studentProfile });
    }
    res.json({ question: result.question, topicId: result.topicId });
  } catch (err) {
    console.error('[diagnostic] start error', err);
    res.status(500).json({ error: 'Failed to start diagnostic' });
  }
});

/**
 * Submit diagnostic answer. Returns next question or done.
 */
app.post('/api/diagnostic/answer', async (req, res) => {
  const { sessionId, answer } = req.body;
  if (!sessionId || answer === undefined) {
    return res.status(400).json({ error: 'Session ID and answer required' });
  }
  try {
    const result = await submitDiagnosticAnswer(sessionId, String(answer));
    if (result.kind === 'error') {
      return res.status(400).json({ error: result.message });
    }
    if (result.kind === 'done') {
      sessions.set(sessionId, result.studentProfile);
      return res.json({ done: true, output: result.output, studentProfile: result.studentProfile });
    }
    res.json({ question: result.question, topicId: result.topicId });
  } catch (err) {
    console.error('[diagnostic] answer error', err);
    res.status(500).json({ error: 'Failed to submit answer' });
  }
});

/**
 * Get student profile
 */
app.get('/api/profile/:sessionId', (req, res) => {
  const { sessionId } = req.params;
  const profile = sessions.get(sessionId);
  
  if (!profile) {
    return res.status(404).json({ error: 'Session not found' });
  }

  res.json({ studentProfile: profile });
});

app.listen(PORT, () => {
  console.log(`🎓 Tutor Web UI running on http://localhost:${PORT}`);
  console.log(`Open your browser and navigate to the URL above`);
});
