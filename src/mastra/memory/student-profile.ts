export type TopicProgress = {
  attempts: number;
  successes: number;
};

export type StudentProfile = {
  gradeLevel: 9 | 10;
  currentTopicId: string;
  topicProgress: Record<string, TopicProgress>;
  confidenceLevel: "low" | "medium" | "high";
};

export function createInitialStudentProfile(
  gradeLevel: StudentProfile['gradeLevel'],
  currentTopicId?: string,
  confidenceLevel?: StudentProfile['confidenceLevel']
): StudentProfile {
  return {
    gradeLevel,
    currentTopicId: currentTopicId ?? "",
    topicProgress: {},
    confidenceLevel: confidenceLevel ?? "medium",
  };
}
  