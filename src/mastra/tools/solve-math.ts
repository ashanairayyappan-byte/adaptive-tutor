import { createTool } from "@mastra/core";
import { solverAgent } from "../agents/solver-agent";
import { generateTextWithLegacyFallback } from "../agent-generate";
import { z } from "zod";

export const solveMath = createTool({
  id: "solveMath",
  description: "Solve a math problem. Use this tool when the student asks to solve a problem, find the answer, or calculate something.",
  inputSchema: z.object({
    problem: z.string().describe("The math or physics problem to solve (e.g., 'x²+4x+4', '2x + 3 = 7', 'What is the force?')"),
  }),
  outputSchema: z.string(),
  execute: async ({ context }) => {
    return await generateTextWithLegacyFallback(solverAgent as never, [
      { role: "user", content: context.problem },
    ]);
  },
});