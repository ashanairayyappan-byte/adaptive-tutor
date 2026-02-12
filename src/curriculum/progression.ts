import { Topic } from "./types";
import { StudentProfile } from "../mastra/memory/student-profile";
import { hasMasteredTopic } from "./mastery";

/**
 * Get the next topic in the curriculum sequence
 * Checks if prerequisites are met before returning the next topic
 */
export function getNextTopic(
  curriculum: Topic[],
  profile: StudentProfile
): Topic | null {
  const currentIndex = curriculum.findIndex(
    t => t.id === profile.currentTopicId
  );

  if (currentIndex === -1) return null;

  const next = curriculum[currentIndex + 1];
  if (!next) return null;

  const prerequisitesMet = next.prerequisites.every(prereqId =>
    hasMasteredTopic(
      profile,
      curriculum.find(t => t.id === prereqId)!
    )
  );

  return prerequisitesMet ? next : null;
}

/**
 * Get the first available topic for a student
 * Returns the first topic with no prerequisites or all prerequisites met
 */
export function getFirstAvailableTopic(
  curriculum: Topic[],
  profile: StudentProfile
): Topic | null {
  for (const topic of curriculum) {
    if (topic.prerequisites.length === 0) {
      return topic;
    }
    
    const prerequisitesMet = topic.prerequisites.every(prereqId =>
      hasMasteredTopic(
        profile,
        curriculum.find(t => t.id === prereqId)!
      )
    );

    if (prerequisitesMet) {
      return topic;
    }
  }

  return null;
}

/**
 * Get all available topics for a student
 * Returns topics where prerequisites are met
 */
export function getAvailableTopics(
  curriculum: Topic[],
  profile: StudentProfile
): Topic[] {
  return curriculum.filter(topic => {
    if (topic.prerequisites.length === 0) {
      return true;
    }

    return topic.prerequisites.every(prereqId =>
      hasMasteredTopic(
        profile,
        curriculum.find(t => t.id === prereqId)!
      )
    );
  });
}

/**
 * Get recommended next topic
 * If current topic exists, tries to get next topic
 * Otherwise, returns first available topic
 */
export function getRecommendedTopic(
  curriculum: Topic[],
  profile: StudentProfile
): Topic | null {
  // If student has a current topic, try to get next
  if (profile.currentTopicId) {
    const next = getNextTopic(curriculum, profile);
    if (next) return next;
  }

  // Otherwise, get first available topic
  return getFirstAvailableTopic(curriculum, profile);
}

/**
 * Check if a topic is available for a student
 * Returns true if all prerequisites are met
 */
export function isTopicAvailable(
  curriculum: Topic[],
  profile: StudentProfile,
  topicId: string
): boolean {
  const topic = curriculum.find(t => t.id === topicId);
  if (!topic) return false;

  if (topic.prerequisites.length === 0) {
    return true;
  }

  return topic.prerequisites.every(prereqId =>
    hasMasteredTopic(
      profile,
      curriculum.find(t => t.id === prereqId)!
    )
  );
}
