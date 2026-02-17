/**
 * Types for the diagnostic (placement) flow.
 * Assessment-only; result is used to create initial student profile for the tutor.
 */

export type DiagnosticOutput = {
  startingTopicId: string;
  confidenceLevel: "low" | "medium" | "high";
  reasoningSummary: string;
};

export type DiagnosticAsk = {
  action: "ask";
  topicId: string;
  question: string;
};

export type DiagnosticDone = {
  action: "done";
  startingTopicId: string;
  confidenceLevel: "low" | "medium" | "high";
  reasoningSummary: string;
};

export type DiagnosticTurnResult = DiagnosticAsk | DiagnosticDone;

export type DiagnosticQAndA = {
  topicId: string;
  question: string;
  userAnswer: string;
};

export type DiagnosticState = {
  gradeLevel: 9 | 10;
  turn: number;
  history: DiagnosticQAndA[];
  lastQuestion: { topicId: string; question: string } | null;
};
