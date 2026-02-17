/**
 * In-memory store for in-progress diagnostic sessions.
 * Keyed by sessionId; cleared when diagnostic completes.
 */

import type { DiagnosticState } from "./diagnostic-types";

const store = new Map<string, DiagnosticState>();

const MAX_TURNS = 5;

export function getDiagnosticState(sessionId: string): DiagnosticState | null {
  return store.get(sessionId) ?? null;
}

export function setDiagnosticState(sessionId: string, state: DiagnosticState): void {
  store.set(sessionId, state);
}

export function clearDiagnosticState(sessionId: string): void {
  store.delete(sessionId);
}

export function getMaxTurns(): number {
  return MAX_TURNS;
}
