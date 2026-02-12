import { createTool } from "@mastra/core";
import { z } from "zod";
import { initializeStudentSession } from "../memory/initialize-student-session";
import { getStudentProfileFromThread } from "../memory/update-student-profile";
import { Logger } from "../../utils/logger";

/**
 * Tool for initializing a student session
 * The agent can use this to set up a student profile when starting a new session
 */
export const initializeSessionTool = createTool({
  id: "initializeSession",
  description: "Initialize a new student tutoring session with a profile. Use this when a student first interacts or when you need to set up their grade level. If a profile already exists for the thread, this will return the existing profile.",
  inputSchema: z.object({
    threadId: z.string().describe("The thread ID for this session"),
    userId: z.string().describe("The user/student ID"),
    gradeLevel: z.number().min(9).max(10).describe("Student's grade level (9 or 10)"),
  }),
  outputSchema: z.object({
    success: z.boolean(),
    message: z.string(),
      studentProfile: z.object({
        gradeLevel: z.number(),
        currentTopicId: z.string(),
        topicProgress: z.record(z.string(), z.object({
          attempts: z.number(),
          successes: z.number(),
        })),
        confidenceLevel: z.string(),
      }),
  }),
  execute: async ({ context }) => {
    const { threadId, userId, gradeLevel } = context;

    try {
      // Check if profile already exists
      const existingProfile = await getStudentProfileFromThread(threadId);
      
      if (existingProfile) {
        Logger.log('initializeSessionTool', 'profileExists', {
          threadId,
          userId,
          gradeLevel,
        }, { existingProfile });
        
        return {
          success: true,
          message: `Student profile already exists for this session. Grade level: ${existingProfile.gradeLevel}`,
          studentProfile: existingProfile,
        };
      }

      // Initialize new session
      Logger.logInput('initializeSessionTool', 'initialize', {
        threadId,
        userId,
        gradeLevel,
      });

      // Ensure grade level is 9 or 10 (for now, can be extended later)
      const validGradeLevel = (gradeLevel === 9 || gradeLevel === 10) 
        ? (gradeLevel as 9 | 10)
        : 9; // Default to 9 if outside range
      
      const { studentProfile } = await initializeStudentSession(
        threadId,
        userId,
        validGradeLevel
      );

      Logger.logOutput('initializeSessionTool', 'initialize', {
        threadId,
        studentProfile,
      });

      return {
        success: true,
        message: `Student session initialized successfully for grade ${gradeLevel}`,
        studentProfile,
      };
    } catch (error) {
      Logger.log('initializeSessionTool', 'error', {
        threadId,
        userId,
        gradeLevel,
      }, { error: String(error) });
      
      return {
        success: false,
        message: `Failed to initialize session: ${String(error)}`,
        studentProfile: {
          gradeLevel: gradeLevel,
          currentTopicId: '',
          topicProgress: {},
          confidenceLevel: 'medium',
        },
      };
    }
  },
});
