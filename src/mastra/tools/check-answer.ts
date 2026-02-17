import { createTool } from "@mastra/core";
import { solverAgent } from "../agents/solver-agent";
import { generateTextWithLegacyFallback } from "../agent-generate";
import { z } from "zod";

/**
 * Run the same check logic as the checkAnswer tool (for use from controller when handling pending practice).
 */
export async function runCheckAnswer(problem: string, userAnswer: string, correctAnswer: string): Promise<string> {
  const prompt = `Problem: ${problem}\nCorrect: ${correctAnswer}\nStudent: ${userAnswer}\n\nIs the student correct? If yes: CORRECT + one encouragement. If no: INCORRECT, error type, one sentence on the mistake. No full solution.`;
  return await generateTextWithLegacyFallback(solverAgent as never, [{ role: "user", content: prompt }]);
}

/**
 * NOTE ON DESIGN (Solver vs Checker)
 *
 * Historically, `checkAnswer` used TWO agents:
 * - `solverAgent` to compute a correct answer
 * - `checkerAgent` to evaluate the student's answer and provide feedback
 *
 * That separation is often "cleaner" design-wise (separation of concerns, easier tuning),
 * but it costs an extra LLM call per request (and tends to hit rate limits sooner).
 *
 * To optimize for rate limits, we currently use a SINGLE LLM call via `solverAgent` with a
 * combined prompt that both solves (if needed) and evaluates the student's answer.
 *
 * If you want to switch back to the 2-agent approach, see the commented code below.
 */
export const checkAnswer = createTool({
  id: "checkAnswer",
  description: "Check a student's answer. Solves the problem if needed, then evaluates in one step.",
  inputSchema: z.object({
    problem: z.string().describe("The math problem to check"),
    userAnswer: z.string().describe("The student's answer to check"),
    correctAnswer: z.string().optional().describe("The correct answer (optional)"),
  }),
  outputSchema: z.string(),
  execute: async ({ context }) => {
    if (context.correctAnswer) {
      return runCheckAnswer(context.problem, context.userAnswer, context.correctAnswer);
    }
    const prompt = `Solve: ${context.problem}. State the correct answer clearly. Then: student answered "${context.userAnswer}". Correct? If yes: CORRECT + one encouragement. If no: INCORRECT, error type, one sentence. No full solution.`;
    return await generateTextWithLegacyFallback(solverAgent as never, [{ role: "user", content: prompt }]);
  },
});

/*
// -------- Optional: 2-agent approach (more calls, clearer separation) --------
//
// import { checkerAgent } from "../agents/checker-agent";
//
// execute: async ({ context }) => {
//   let correctAnswer = context.correctAnswer;
//
//   // 1) Solve (LLM call #1)
//   if (!correctAnswer) {
//     const solveResult = await solverAgent.generate([
//       { role: "user", content: context.problem },
//     ]);
//     correctAnswer = solveResult.text;
//   }
//
//   // 2) Check (LLM call #2)
//   const checkResult = await checkerAgent.generate([
//     {
//       role: "user",
//       content:
//         `Original problem: ${context.problem}\n` +
//         `Correct answer: ${correctAnswer}\n` +
//         `Student's answer: ${context.userAnswer}\n\n` +
//         `Please evaluate the student's answer.`,
//     },
//   ]);
//
//   return checkResult.text;
// },
*/