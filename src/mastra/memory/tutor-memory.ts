/**
 * Shared Memory instance for the tutor agent.
 * Lives in memory/ so that initialize-student-session can use it without
 * importing from subject-tutor-agent (which would create a circular dependency).
 */
import { Memory } from "@mastra/memory";
import { LibSQLStore } from "@mastra/libsql";

export const tutorMemory = new Memory({
  storage: new LibSQLStore({
    url: ":memory:",
  }),
});
