import { Agent } from "@mastra/core";
import { z } from "zod";
import type { DiagnosticTurnResult } from "../../controllers/diagnostic-types";
import { generateTextWithLegacyFallback } from "../agent-generate";
import { llm } from "../llm";

const diagnosticOutputSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("ask"),
    topicId: z.string(),
    question: z.string(),
  }),
  z.object({
    action: z.literal("done"),
    startingTopicId: z.string(),
    confidenceLevel: z.enum(["low", "medium", "high"]),
    reasoningSummary: z.string(),
  }),
]);

export const diagnosticAgent = new Agent({
  name: "Diagnostic Agent",
  model: llm,
  instructions: `
You are a placement diagnostic agent for 9th–10th grade math. Your ONLY job is to decide a starting point. You do NOT teach, explain, or fix mistakes.

Rules (hard constraints):
- Do NOT give explanations, step-by-step solutions, or "you're wrong because..." feedback.
- Do NOT teach concepts. Only ask short conceptual questions and decide confidence from answers.
- Output ONLY the structured response (ask or done). No chatty preamble.

Process:
- You receive the curriculum (ordered list of topics with id, label, prerequisites) and the student's grade level.
- You receive prior Q&A if any: for each turn, topicId, question, and the student's answer.
- Turn count is 1-based; max 5 turns. Stop early when confidence is clear.
- Pick a candidate topic from the curriculum (respect order and prerequisites). Ask ONE short conceptual question that checks understanding of that topic.
- From the student's answer, infer confidence (low/medium/high) and whether to move forward, backward, or stop.
- When stopping, return action "done" with: startingTopicId (the topic to start the student at), confidenceLevel, and a brief reasoningSummary (one sentence, no teaching).

Curriculum is provided in the user message. Use it to choose topicId and question. When done, startingTopicId must be one of the topic ids from the curriculum.
`,
});

export async function runDiagnosticTurn(
  curriculumSummary: string,
  gradeLevel: 9 | 10,
  turn: number,
  history: Array<{ topicId: string; question: string; userAnswer: string }>
): Promise<DiagnosticTurnResult> {
  const historyText =
    history.length === 0
      ? "No prior questions yet."
      : history
          .map(
            (h, i) =>
              `Turn ${i + 1}: Topic ${h.topicId}. Q: ${h.question} Student: ${h.userAnswer}`
          )
          .join("\n");

  const userContent = `Grade level: ${gradeLevel}. Turn: ${turn} (max 5).\n\nCurriculum (ordered):\n${curriculumSummary}\n\nPrior Q&A:\n${historyText}\n\nRespond with ONLY a single JSON object, no other text. Either:\n{"action":"ask","topicId":"<id from curriculum>","question":"<one short conceptual question>"}\nor\n{"action":"done","startingTopicId":"<id from curriculum>","confidenceLevel":"low|medium|high","reasoningSummary":"<one sentence>"}`;

  const raw = (
    await generateTextWithLegacyFallback(diagnosticAgent as never, [{ role: "user", content: userContent }])
  ).trim();
  const jsonMatch = raw.match(/\{[\s\S]*\}/);
  const jsonStr = jsonMatch ? jsonMatch[0] : raw;
  let obj: unknown;
  try {
    obj = JSON.parse(jsonStr);
  } catch {
    throw new Error("Diagnostic agent did not return valid JSON");
  }
  const parsed = diagnosticOutputSchema.safeParse(obj);
  if (!parsed.success) {
    throw new Error("Diagnostic agent did not return valid structured output: " + parsed.error.message);
  }
  return parsed.data;
}
