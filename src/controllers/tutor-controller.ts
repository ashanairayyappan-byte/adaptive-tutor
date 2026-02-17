import { subjectTutorAgent } from "../mastra/agents/subject-tutor-agent";
import { generateWithLegacyFallback } from "../mastra/agent-generate";
import { mathCurriculum, getTopicById as getMathTopicById } from "../curriculum/math";
import { physicsCurriculum, getTopicById as getPhysicsTopicById } from "../curriculum/physics";
import { extractTopicIdFromInput } from "../curriculum/topic-from-input";
import {
  recordAttempt,
  hasMasteredTopic,
  getConfidenceLevelFromProfile,
} from "../curriculum/mastery";
import { getNextTopic } from "../curriculum/progression";
import { Topic } from "../curriculum/types";
import { StudentProfile } from "../mastra/memory/student-profile";
import {
  getStudentProfileFromThread,
  setStudentProfileForThread,
  setCurrentTopic,
} from "../mastra/memory/update-student-profile";
import { getPendingPractice, clearPendingPractice } from "../mastra/practice-store";
import { runCheckAnswer } from "../mastra/tools/check-answer";
import { Logger } from "../utils/logger";

// Thread-based request (for Mastra integration)
export interface TutorTurnRequest {
  userInput: string;
  threadId: string;
  userId: string;
  assessment?: {
    topicId: string;
    success: boolean;
  };
}

// Direct profile request (for entry point usage)
export interface TutorTurnRequestWithProfile {
  userInput: string;
  studentProfile: StudentProfile;
  userId?: string; // Optional for agent memory context
  assessment?: {
    topicId: string;
    success: boolean;
  };
}

export interface TutorTurnResponse {
  response: string;
  studentProfile: StudentProfile;
  nextTopicRecommended?: string;
  topicMastered?: boolean;
}

/**
 * Get topic from either math or physics curriculum
 */
function getTopicById(topicId: string): Topic | undefined {
  return getMathTopicById(topicId) || getPhysicsTopicById(topicId);
}

/**
 * Get all curricula combined
 */
function getAllCurricula(): Topic[] {
  return [...mathCurriculum, ...physicsCurriculum];
}

/**
 * Infer whether the student's answer was correct from checkAnswer tool output.
 * The tool is instructed to start with "CORRECT" or "INCORRECT".
 */
function inferSuccessFromCheckAnswerResult(feedbackText: string): boolean {
  const t = feedbackText.trim().toLowerCase();
  if (t.startsWith('incorrect')) return false;
  if (t.startsWith('correct')) return true;
  return false;
}

/**
 * Core logic for processing a tutor turn
 * This is shared between thread-based and direct profile usage
 */
async function processTutorTurnCore(
  userInput: string,
  studentProfile: StudentProfile,
  assessment?: { topicId: string; success: boolean },
  threadId?: string,
  userId?: string
): Promise<TutorTurnResponse> {
  // Use provided threadId or generate a stable one based on userId/session
  // For web UI, we want to reuse the same threadId per session to avoid loading too much history
  // This prevents creating new threads for each request which could accumulate context
  const sessionThreadId = threadId || `thread-${userId || 'user'}`;
  const sessionUserId = userId || 'user';

  Logger.logInput("tutor-controller", "processTutorTurn", {
    userInput,
    sessionThreadId,
    sessionUserId,
  });

  // 0. If there is a pending practice question, treat this message as the student's answer
  const pending = getPendingPractice(sessionThreadId);
  if (pending) {
    clearPendingPractice(sessionThreadId);
    const feedback = await runCheckAnswer(pending.problem, userInput, pending.correctAnswer);
    const success = inferSuccessFromCheckAnswerResult(feedback);
    const topicId = pending.topicId;

    let updatedProfile = studentProfile;
    let topicMastered = false;
    let nextTopicRecommended: string | undefined;

    if (topicId) {
      updatedProfile = recordAttempt(updatedProfile, topicId, success);
      updatedProfile = { ...updatedProfile, currentTopicId: topicId };

      const topic = getTopicById(topicId);
      if (topic) {
        topicMastered = hasMasteredTopic(updatedProfile, topic);
        const topicCurriculum = getMathTopicById(topicId)
          ? mathCurriculum
          : getPhysicsTopicById(topicId)
            ? physicsCurriculum
            : getAllCurricula();
        if (topicMastered && studentProfile.currentTopicId === topicId) {
          let nextTopic = getNextTopic(topicCurriculum, updatedProfile);
          if (!nextTopic && topicCurriculum === mathCurriculum) {
            nextTopic = getNextTopic(physicsCurriculum, updatedProfile);
          } else if (!nextTopic && topicCurriculum === physicsCurriculum) {
            nextTopic = getNextTopic(mathCurriculum, updatedProfile);
          }
          if (nextTopic) {
            updatedProfile.currentTopicId = nextTopic.id;
            nextTopicRecommended = nextTopic.id;
            if (threadId) await setCurrentTopic(threadId, nextTopic.id);
          }
        }
      }

      updatedProfile = {
        ...updatedProfile,
        confidenceLevel: getConfidenceLevelFromProfile(updatedProfile),
      };
      if (threadId) await setStudentProfileForThread(threadId, updatedProfile);
    }

    return {
      response: feedback,
      studentProfile: updatedProfile,
      nextTopicRecommended,
      topicMastered,
    };
  }

  // 1. Call Tutor Agent (inject sessionThreadId so the agent can pass it to tools like generatePracticeQuestion and explainTool)
  const userMessage =
    userInput + `\n[Use threadId "${sessionThreadId}" when calling generatePracticeQuestion or explainTool.]`;
  const messages = [{ role: "user" as const, content: userMessage }];
  const agentOptions = { threadId: sessionThreadId, resourceId: sessionUserId };
  const agentResponse = await generateWithLegacyFallback(
    subjectTutorAgent as never,
    messages,
    agentOptions
  );

  let response = agentResponse.text ?? "";
  // Deterministic response assembly: when a content-producing tool ran, show its output verbatim.
  const CONTENT_TOOL_IDS = ['explainTool', 'solveMath', 'checkAnswer', 'generatePracticeQuestion'];
  const toolResults = agentResponse.toolResults ?? [];
  const lastContentToolResult = [...toolResults].reverse().find(
    (tr) =>
      CONTENT_TOOL_IDS.includes(tr?.payload?.toolName ?? '') &&
      tr?.payload?.result != null &&
      typeof tr.payload.result === 'string' &&
      String(tr.payload.result).trim().length > 0
  );
  const lastContentToolName = lastContentToolResult?.payload?.toolName;
  if (lastContentToolResult?.payload) {
    response = String(lastContentToolResult.payload.result).trim();
    Logger.log("tutor-controller", "processTutorTurnResponseFromTool", {
      toolName: lastContentToolResult.payload.toolName,
      responseLength: response.length,
    });
  }

  // Only keep pending practice when we actually showed the practice question. If we showed solveMath/explainTool (or no tool), clear so the next message is not treated as an answer.
  if (lastContentToolName !== 'generatePracticeQuestion') {
    clearPendingPractice(sessionThreadId);
  }

  // If the agent returned nothing (e.g. declined to respond or failed to call a tool), surface a fallback
  const wasEmpty = !response.trim();
  if (wasEmpty) {
    response =
      "I didn't get a response for that. Try rephrasing or starting with something like \"Can you help\" or \"Solve this\" so I know to work through it.";
  }

  const topicIdForLog = assessment?.topicId ?? extractTopicIdFromInput(userInput) ?? studentProfile.currentTopicId ?? null;
  Logger.logOutput("tutor-controller", "processTutorTurn", {
    responseLength: response.length,
    responseEmpty: wasEmpty,
    topicId: topicIdForLog,
  });

  // 2. Only count attempts when the student actually answered (not when the tool explained or solved)
  const topicId =
    assessment?.topicId ??
    extractTopicIdFromInput(userInput) ??
    studentProfile.currentTopicId ??
    null;

  let updatedProfile = studentProfile;
  let topicMastered = false;
  let nextTopicRecommended: string | undefined;

  const shouldRecordAttempt =
    assessment != null ||
    lastContentToolName === 'checkAnswer';

  if (shouldRecordAttempt && topicId) {
    const success =
      assessment != null
        ? assessment.success
        : lastContentToolName === 'checkAnswer'
          ? inferSuccessFromCheckAnswerResult(response)
          : false;

    // Record the attempt (student answered; success from assessment or checkAnswer feedback)
    updatedProfile = recordAttempt(updatedProfile, topicId, success);
    updatedProfile = { ...updatedProfile, currentTopicId: topicId };

    const topic = getTopicById(topicId);
    if (topic) {
      topicMastered = hasMasteredTopic(updatedProfile, topic);

      const topicCurriculum = getMathTopicById(topicId)
        ? mathCurriculum
        : getPhysicsTopicById(topicId)
          ? physicsCurriculum
          : getAllCurricula();

      if (topicMastered && studentProfile.currentTopicId === topicId) {
        let nextTopic = getNextTopic(topicCurriculum, updatedProfile);
        if (!nextTopic && topicCurriculum === mathCurriculum) {
          nextTopic = getNextTopic(physicsCurriculum, updatedProfile);
        } else if (!nextTopic && topicCurriculum === physicsCurriculum) {
          nextTopic = getNextTopic(mathCurriculum, updatedProfile);
        }
        if (nextTopic) {
          updatedProfile.currentTopicId = nextTopic.id;
          nextTopicRecommended = nextTopic.id;
          if (threadId) await setCurrentTopic(threadId, nextTopic.id);
        }
      }
    }

    updatedProfile = {
      ...updatedProfile,
      confidenceLevel: getConfidenceLevelFromProfile(updatedProfile),
    };
    if (threadId) await setStudentProfileForThread(threadId, updatedProfile);
  } else {
    // No attempt to record (explainTool, solveMath, or no content tool). Only update currentTopicId for UI.
    if (topicId) {
      updatedProfile = {
        ...studentProfile,
        currentTopicId: topicId,
        confidenceLevel: getConfidenceLevelFromProfile(studentProfile),
      };
      if (threadId) await setStudentProfileForThread(threadId, updatedProfile);
    }
  }

  return {
    response,
    studentProfile: updatedProfile,
    nextTopicRecommended,
    topicMastered,
  };
}

/**
 * Handle a tutor turn with thread-based profile (for Mastra integration)
 */
export async function handleTutorTurn({
  userInput,
  threadId,
  userId,
  assessment,
}: TutorTurnRequest): Promise<TutorTurnResponse> {
  // Get student profile from thread
  let studentProfile = await getStudentProfileFromThread(threadId);
  if (!studentProfile) {
    throw new Error(`Student profile not found for thread ${threadId}. Please initialize session first.`);
  }

  return await processTutorTurnCore(userInput, studentProfile, assessment, threadId, userId);
}

/**
 * Handle a tutor turn with direct profile (for entry point usage)
 * This version manages the profile directly without requiring thread persistence
 */
export async function handleTutorTurnWithProfile({
  userInput,
  studentProfile,
  userId,
  assessment,
}: TutorTurnRequestWithProfile): Promise<TutorTurnResponse> {
  return await processTutorTurnCore(userInput, studentProfile, assessment, undefined, userId);
}
