/**
 * API Server for Tutor Service
 * Exposes the tutor service as HTTP endpoints
 * Can be used by LangChain, other services, or frontend applications
 * 
 * To use this server:
 * 1. Install dependencies: npm install express @types/express
 * 2. Run: npm run dev:api (development) or npm run start:api (production)
 */

import express from 'express';
import { handleTutorRequest, handleAnswerCheck, getStudentProfile } from '../handlers/tutor-handler';
import { TutorRequest, AnswerCheckRequest } from '../services/tutor-service';

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;

/**
 * POST /api/tutor
 * Main endpoint for tutor interactions
 */
app.post('/api/tutor', async (req, res) => {
  try {
    const request: TutorRequest = {
      userId: req.body.userId,
      message: req.body.message,
      gradeLevel: req.body.gradeLevel,
      threadId: req.body.threadId,
    };

    const response = await handleTutorRequest(request);
    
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

/**
 * POST /api/tutor/check-answer
 * Check a student's answer
 */
app.post('/api/tutor/check-answer', async (req, res) => {
  try {
    const request: AnswerCheckRequest = {
      userId: req.body.userId,
      threadId: req.body.threadId,
      problem: req.body.problem,
      userAnswer: req.body.userAnswer,
      correctAnswer: req.body.correctAnswer,
    };

    const result = await handleAnswerCheck(
      request.userId,
      request.threadId,
      request.problem,
      request.userAnswer,
      request.correctAnswer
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

/**
 * GET /api/tutor/profile/:threadId
 * Get student profile for a thread
 */
app.get('/api/tutor/profile/:threadId', async (req, res) => {
  try {
    const { threadId } = req.params;
    const profile = await getStudentProfile(threadId);
    
    if (!profile) {
      return res.status(404).json({
        success: false,
        error: 'Profile not found',
      });
    }
    
    res.json({
      success: true,
      data: profile,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: String(error),
    });
  }
});

/**
 * Health check endpoint
 */
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.listen(PORT, () => {
  console.log(`Tutor API server running on http://localhost:${PORT}`);
  console.log(`Endpoints:`);
  console.log(`  POST /api/tutor`);
  console.log(`  POST /api/tutor/check-answer`);
  console.log(`  GET  /api/tutor/profile/:threadId`);
  console.log(`  GET  /health`);
});
