import { StudentProfile, TopicProgress } from "../mastra/memory/student-profile";
import { Topic } from "./types";

/**
 * Record an attempt for a topic and update progress
 * This is a pure function that returns an updated profile
 */
export function recordAttempt(
  profile: StudentProfile,
  topicId: string,
  success: boolean
): StudentProfile {
  const currentProgress = profile.topicProgress[topicId] || {
    attempts: 0,
    successes: 0,
  };

  const updatedProgress: TopicProgress = {
    attempts: currentProgress.attempts + 1,
    successes: success ? currentProgress.successes + 1 : currentProgress.successes,
  };

  return {
    ...profile,
    topicProgress: {
      ...profile.topicProgress,
      [topicId]: updatedProgress,
    },
  };
}

/**
 * Get mastery score for a specific topic (0-1)
 * Returns the success rate: successes / attempts
 */
export function getMasteryScore(
  profile: StudentProfile,
  topicId: string
): number {
  const progress = profile.topicProgress[topicId];
  if (!progress || progress.attempts === 0) {
    return 0;
  }
  return progress.successes / progress.attempts;
}

/**
 * Check if a student has mastered a topic
 * Compares mastery score against the topic's mastery threshold
 */
export function hasMasteredTopic(
  profile: StudentProfile,
  topic: Topic
): boolean {
  const masteryScore = getMasteryScore(profile, topic.id);
  return masteryScore >= topic.masteryThreshold;
}

/**
 * Get mastery score for a topic by ID
 * Looks up the topic from the provided curriculum
 */
export function getMasteryScoreById(
  profile: StudentProfile,
  topicId: string,
  curriculum: Topic[]
): number {
  return getMasteryScore(profile, topicId);
}

/**
 * Check if a student has mastered a topic by ID
 * Looks up the topic from the provided curriculum
 */
export function hasMasteredTopicById(
  profile: StudentProfile,
  topicId: string,
  curriculum: Topic[]
): boolean {
  const topic = curriculum.find(t => t.id === topicId);
  if (!topic) {
    return false;
  }
  return hasMasteredTopic(profile, topic);
}

/**
 * Get all mastered topics for a student
 */
export function getMasteredTopics(
  profile: StudentProfile,
  topics: Topic[]
): Topic[] {
  return topics.filter((topic) => hasMasteredTopic(profile, topic));
}

/**
 * Get all topics the student is working on (has attempts but not mastered)
 */
export function getInProgressTopics(
  profile: StudentProfile,
  topics: Topic[]
): Topic[] {
  return topics.filter((topic) => {
    const progress = profile.topicProgress[topic.id];
    if (!progress || progress.attempts === 0) {
      return false;
    }
    return !hasMasteredTopic(profile, topic);
  });
}

/**
 * Get all topics the student hasn't started yet
 */
export function getUnstartedTopics(
  profile: StudentProfile,
  topics: Topic[]
): Topic[] {
  return topics.filter((topic) => {
    const progress = profile.topicProgress[topic.id];
    return !progress || progress.attempts === 0;
  });
}

/**
 * Get overall mastery percentage across all topics
 */
export function getOverallMastery(
  profile: StudentProfile,
  topics: Topic[]
): number {
  if (topics.length === 0) {
    return 0;
  }

  const masteredCount = getMasteredTopics(profile, topics).length;
  return masteredCount / topics.length;
}

/**
 * Get overall success rate across all topics (total successes / total attempts).
 * Returns 0 if no attempts.
 */
export function getOverallSuccessRate(profile: StudentProfile): number {
  const progress = profile.topicProgress;
  const entries = Object.values(progress || {});
  if (entries.length === 0) return 0;
  const totalAttempts = entries.reduce((sum, p) => sum + p.attempts, 0);
  const totalSuccesses = entries.reduce((sum, p) => sum + p.successes, 0);
  if (totalAttempts === 0) return 0;
  return totalSuccesses / totalAttempts;
}

/**
 * Derive confidence level from overall success rate for UI display.
 */
export function getConfidenceLevelFromProfile(
  profile: StudentProfile
): StudentProfile["confidenceLevel"] {
  const rate = getOverallSuccessRate(profile);
  if (rate >= 0.8) return "high";
  if (rate < 0.5) return "low";
  return "medium";
}
