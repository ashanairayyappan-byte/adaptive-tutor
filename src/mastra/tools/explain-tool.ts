import { createTool } from "@mastra/core";
import { explainerAgent } from "../agents/explainer-agent";
import { generateTextWithLegacyFallback } from "../agent-generate";
import { z } from "zod";
import { Logger } from "../../utils/logger";
import { getStudentProfileFromThread } from "../memory/update-student-profile";

export const explainTool = createTool({
  id: "explainTool",
  description: "Explain a mathematical or physical concept. Use this when the student asks 'explain', 'how does this work', 'why', or needs conceptual understanding. IMPORTANT: Always pass the threadId parameter so the tool can retrieve the student's grade level and personalize the explanation. The gradeLevel will be retrieved from the student profile if threadId is provided, otherwise defaults to 9.",
  inputSchema: z.object({
    concept: z.string().describe("The concept or topic to explain (e.g., 'factoring perfect squares', 'quadratic equations', 'x²+4x+4')"),
    gradeLevel: z.number().optional().describe("Student's grade level (9 or 10). If not provided, will try to get from student profile."),
    threadId: z.string().optional().describe("Thread ID to retrieve student profile for grade level"),
  }),
  outputSchema: z.string(),
  execute: async ({ context }) => {
    let gradeLevel = context.gradeLevel;
    
    // Try to get grade level from student profile if not provided
    if (!gradeLevel && context.threadId) {
      try {
        const profile = await getStudentProfileFromThread(context.threadId);
        if (profile) {
          gradeLevel = profile.gradeLevel;
        }
      } catch (error) {
        // If we can't get profile, continue with default
      }
    }
    
    // Default to 9 if still not set
    gradeLevel = gradeLevel ?? 9;
    
    const input = {
      concept: context.concept,
      gradeLevel,
    };
    
    // Log before calling agent to confirm invocation
    Logger.logInput("explainerAgent", "explain", input);
    
    const output = await generateTextWithLegacyFallback(explainerAgent as never, [
      { role: "user", content: `Explain the following concept for a grade ${gradeLevel} student: ${context.concept}` },
    ]);
    
    // Log after agent call completes with full input and output
    Logger.log("explainerAgent", "explain", input, output);
    
    return output;
  },
});
