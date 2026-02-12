/**
 * In-memory store for pending practice questions and recent question texts.
 * When the user asks for a practice question, we store the problem and correct answer
 * keyed by threadId so the next message is treated as their answer.
 * Recent question texts are used to avoid repeating the same problem in the same session.
 */

const RECENT_QUESTIONS_CAP = 3;

export interface PendingPractice {
  problem: string;
  correctAnswer: string;
  topicId: string | null;
}

const store = new Map<string, PendingPractice>();
const recentQuestionsStore = new Map<string, string[]>();

export function getPendingPractice(threadId: string): PendingPractice | null {
  return store.get(threadId) ?? null;
}

export function setPendingPractice(threadId: string, data: PendingPractice): void {
  store.set(threadId, data);
}

export function clearPendingPractice(threadId: string): void {
  store.delete(threadId);
}

export function getRecentPracticeQuestions(threadId: string): string[] {
  return recentQuestionsStore.get(threadId) ?? [];
}

export function addRecentPracticeQuestion(threadId: string, questionText: string): void {
  const list = recentQuestionsStore.get(threadId) ?? [];
  list.push(questionText);
  if (list.length > RECENT_QUESTIONS_CAP) {
    list.splice(0, list.length - RECENT_QUESTIONS_CAP);
  }
  recentQuestionsStore.set(threadId, list);
}
