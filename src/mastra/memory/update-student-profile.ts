import { StudentProfile, TopicProgress } from "./student-profile";

// In-memory storage for student profiles (since Memory doesn't expose getThread/updateThread directly)
// In production, you might want to use a proper database or the storage instance directly
const studentProfiles = new Map<string, StudentProfile>();

/**
 * Get student profile for a thread
 * First checks in-memory cache, then tries to get from thread metadata if thread exists
 */
async function getStudentProfileFromThread(threadId: string): Promise<StudentProfile | null> {
  // Check in-memory cache first
  if (studentProfiles.has(threadId)) {
    return studentProfiles.get(threadId)!;
  }
  
  // Try to get from thread (if Memory exposes it through storage)
  // For now, return null if not in cache - will be set during initialization
  return null;
}

/**
 * Set student profile for a thread
 */
async function setStudentProfileForThread(threadId: string, profile: StudentProfile): Promise<void> {
  studentProfiles.set(threadId, profile);
}

/**
 * Update student profile based on interaction results
 * This can be called after checking answers or identifying patterns
 */
export async function updateStudentProfile(
  threadId: string,
  updates: {
    currentTopicId?: string;
    topicProgress?: Record<string, TopicProgress>;
    confidenceLevel?: StudentProfile['confidenceLevel'];
  }
) {
  const currentProfile = await getStudentProfileFromThread(threadId);
  if (!currentProfile) {
    throw new Error(`Student profile not found for thread ${threadId}`);
  }

  // Merge updates with current profile
  const updatedProfile: StudentProfile = {
    gradeLevel: currentProfile.gradeLevel,
    currentTopicId: updates.currentTopicId ?? currentProfile.currentTopicId,
    topicProgress: updates.topicProgress ?? currentProfile.topicProgress,
    confidenceLevel: updates.confidenceLevel ?? currentProfile.confidenceLevel,
  };

  // Update in-memory cache
  await setStudentProfileForThread(threadId, updatedProfile);

  // Update working memory in thread (if thread update is supported via agent calls)
  // The profile will be available through working memory on next agent call

  return updatedProfile;
}

// Export the getter so initialize-student-session can set the profile
export { setStudentProfileForThread, getStudentProfileFromThread };

/**
 * Update topic progress for a specific topic
 * Increments attempts and optionally successes
 */
export async function updateTopicProgress(
  threadId: string,
  topicId: string,
  isSuccess: boolean
) {
  const currentProfile = await getStudentProfileFromThread(threadId);
  if (!currentProfile) {
    throw new Error(`Student profile not found for thread ${threadId}`);
  }

  const currentProgress = currentProfile.topicProgress[topicId] || {
    attempts: 0,
    successes: 0,
  };

  const updatedProgress: TopicProgress = {
    attempts: currentProgress.attempts + 1,
    successes: isSuccess ? currentProgress.successes + 1 : currentProgress.successes,
  };

  const updatedTopicProgress = {
    ...currentProfile.topicProgress,
    [topicId]: updatedProgress,
  };

  return await updateStudentProfile(threadId, {
    topicProgress: updatedTopicProgress,
  });
}

/**
 * Set the current topic the student is working on
 */
export async function setCurrentTopic(
  threadId: string,
  topicId: string
) {
  return await updateStudentProfile(threadId, {
    currentTopicId: topicId,
  });
}

/**
 * Get topic progress for a specific topic
 */
export async function getTopicProgress(
  threadId: string,
  topicId: string
): Promise<TopicProgress | null> {
  const currentProfile = await getStudentProfileFromThread(threadId);
  if (!currentProfile) {
    return null;
  }

  return currentProfile.topicProgress[topicId] || null;
}
