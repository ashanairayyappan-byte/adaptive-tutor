import { createTool } from "@mastra/core";
import { z } from "zod";

export const subtractTool = createTool({
  id: "subtractTool",
  description: "Subtract two numbers",
  inputSchema: z.object({
    a: z.number(),
    b: z.number(),
  }),
  outputSchema: z.number(),
  execute: async ({ context }) => {
    return context.a - context.b;
  },
});