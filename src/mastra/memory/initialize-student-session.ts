import { createInitialStudentProfile, StudentProfile } from "./student-profile";
import { tutorMemory } from "../agents/subject-tutor-agent";
import { setStudentProfileForThread } from "./update-student-profile";

/**
 * Initialize a student session with a profile
 * This should be called when a new session/thread starts
 * 
 * @param threadId - Unique identifier for the thread/session
 * @param resourceId - User/resource identifier (e.g., user ID)
 * @param gradeLevel - Student's grade level (9 or 10)
 * @returns The created thread with student profile in working memory
 */
export async function initializeStudentSession(
  threadId: string,
  resourceId: string,
  gradeLevel: StudentProfile['gradeLevel']
) {
  const studentProfile = createInitialStudentProfile(gradeLevel);
  
  // Use the exported memory instance from subject-tutor-agent
  const memory = tutorMemory;

  // Create thread with student profile in working memory
  const thread = await memory.createThread({
    threadId,
    resourceId,
    title: `Tutoring Session - Grade ${gradeLevel}`,
      metadata: {
        workingMemory: `# Student Profile
- Grade Level: ${studentProfile.gradeLevel}
- Current Topic: ${studentProfile.currentTopicId || 'None yet'}
- Topic Progress: ${Object.keys(studentProfile.topicProgress).length} topics tracked
- Confidence Level: ${studentProfile.confidenceLevel}
`,
        studentProfile: studentProfile,
      },
  });

  // Store profile in our in-memory cache for quick access
  await setStudentProfileForThread(threadId, studentProfile);

  return { thread, studentProfile };
}
