import { runDiagnosticTurn } from "../mastra/agents/diagnostic-agent";
import { getTopicsUpToGrade } from "../curriculum/math";
import { createInitialStudentProfile } from "../mastra/memory/student-profile";
import type { DiagnosticOutput, DiagnosticState } from "./diagnostic-types";
import {
  getDiagnosticState,
  setDiagnosticState,
  clearDiagnosticState,
  getMaxTurns,
} from "./diagnostic-store";

const MAX_TURNS = getMaxTurns();

function buildCurriculumSummary(gradeLevel: 9 | 10): string {
  const topics = getTopicsUpToGrade(gradeLevel);
  return topics
    .map(
      (t) =>
        `id: ${t.id}, label: ${t.label}, prerequisites: [${t.prerequisites.join(", ")}]`
    )
    .join("\n");
}

/**
 * Start a new diagnostic. Returns the first question or error.
 */
export async function startDiagnostic(
  sessionId: string,
  gradeLevel: 9 | 10
): Promise<
  | { kind: "ask"; question: string; topicId: string }
  | { kind: "done"; output: DiagnosticOutput; studentProfile: ReturnType<typeof createInitialStudentProfile> }
  | { kind: "error"; message: string }
> {
  if (getDiagnosticState(sessionId)) {
    return { kind: "error", message: "Diagnostic already in progress for this session." };
  }

  const curriculumSummary = buildCurriculumSummary(gradeLevel);
  let result;
  try {
    result = await runDiagnosticTurn(curriculumSummary, gradeLevel, 1, []);
  } catch (e) {
    return {
      kind: "error",
      message: e instanceof Error ? e.message : "Diagnostic failed to produce first question.",
    };
  }

  if (result.action === "done") {
    clearDiagnosticState(sessionId);
    const profile = createInitialStudentProfile(
      gradeLevel,
      result.startingTopicId,
      result.confidenceLevel
    );
    return {
      kind: "done",
      output: {
        startingTopicId: result.startingTopicId,
        confidenceLevel: result.confidenceLevel,
        reasoningSummary: result.reasoningSummary,
      },
      studentProfile: profile,
    };
  }

  const state: DiagnosticState = {
    gradeLevel,
    turn: 1,
    history: [],
    lastQuestion: { topicId: result.topicId, question: result.question },
  };
  setDiagnosticState(sessionId, state);
  return { kind: "ask", question: result.question, topicId: result.topicId };
}

/**
 * Submit an answer and get the next question or the final diagnostic result.
 */
export async function submitDiagnosticAnswer(
  sessionId: string,
  userAnswer: string
): Promise<
  | { kind: "ask"; question: string; topicId: string }
  | { kind: "done"; output: DiagnosticOutput; studentProfile: ReturnType<typeof createInitialStudentProfile> }
  | { kind: "error"; message: string }
> {
  const state = getDiagnosticState(sessionId);
  if (!state || !state.lastQuestion) {
    return { kind: "error", message: "No diagnostic in progress. Start a diagnostic first." };
  }

  const history = [
    ...state.history,
    {
      topicId: state.lastQuestion.topicId,
      question: state.lastQuestion.question,
      userAnswer: userAnswer.trim(),
    },
  ];
  const nextTurn = state.turn + 1;

  if (nextTurn > MAX_TURNS) {
    clearDiagnosticState(sessionId);
    const topics = getTopicsUpToGrade(state.gradeLevel);
    const startingTopicId = topics[0]?.id ?? "linear-equations";
    const profile = createInitialStudentProfile(
      state.gradeLevel,
      startingTopicId,
      "medium"
    );
    return {
      kind: "done",
      output: {
        startingTopicId,
        confidenceLevel: "medium",
        reasoningSummary: "Max turns reached; starting at first topic.",
      },
      studentProfile: profile,
    };
  }

  const curriculumSummary = buildCurriculumSummary(state.gradeLevel);
  let result;
  try {
    result = await runDiagnosticTurn(curriculumSummary, state.gradeLevel, nextTurn, history);
  } catch (e) {
    return {
      kind: "error",
      message: e instanceof Error ? e.message : "Diagnostic failed.",
    };
  }

  if (result.action === "done") {
    clearDiagnosticState(sessionId);
    const profile = createInitialStudentProfile(
      state.gradeLevel,
      result.startingTopicId,
      result.confidenceLevel
    );
    return {
      kind: "done",
      output: {
        startingTopicId: result.startingTopicId,
        confidenceLevel: result.confidenceLevel,
        reasoningSummary: result.reasoningSummary,
      },
      studentProfile: profile,
    };
  }

  setDiagnosticState(sessionId, {
    gradeLevel: state.gradeLevel,
    turn: nextTurn,
    history,
    lastQuestion: { topicId: result.topicId, question: result.question },
  });
  return { kind: "ask", question: result.question, topicId: result.topicId };
}
