import { createTool } from "@mastra/core";
import { z } from "zod";

export const addTool = createTool({
  id: "addTool",
  description: "Add two numbers together",
  inputSchema: z.object({
    a: z.number(),
    b: z.number(),
  }),
  outputSchema: z.number(),
  execute: async ({ context }) => {
    return context.a + context.b;
  },
});
