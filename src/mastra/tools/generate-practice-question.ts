import { createTool } from "@mastra/core";
import { z } from "zod";
import { problemGeneratorAgent } from "../agents/problem-generator-agent";
import { generateTextWithLegacyFallback } from "../agent-generate";
import {
  setPendingPractice,
  getRecentPracticeQuestions,
  addRecentPracticeQuestion,
} from "../practice-store";
import { extractTopicIdFromInput } from "../../curriculum/topic-from-input";

const QUESTION_PREFIX = "QUESTION:";
const CORRECT_ANSWER_PREFIX = "CORRECT_ANSWER:";

function parseGeneratorResponse(text: string): { question: string; correctAnswer: string } | null {
  const t = text.trim();
  const qIdx = t.toUpperCase().indexOf(QUESTION_PREFIX);
  const aIdx = t.toUpperCase().indexOf(CORRECT_ANSWER_PREFIX);
  if (qIdx === -1 || aIdx === -1 || aIdx <= qIdx) return null;
  const question = t.slice(qIdx + QUESTION_PREFIX.length, aIdx).trim();
  const correctAnswer = t.slice(aIdx + CORRECT_ANSWER_PREFIX.length).trim();
  if (!question || !correctAnswer) return null;
  return { question, correctAnswer };
}

export const generatePracticeQuestion = createTool({
  id: "generatePracticeQuestion",
  description:
    "Generate a single practice question for the student to try. Use when the student asks for practice, a practice question, or a problem to try on a topic. Always pass threadId.",
  inputSchema: z.object({
    concept: z.string().describe("The topic or concept for the practice problem (e.g. 'finding the missing angle in a triangle', 'quadratic equations')"),
    threadId: z.string().optional().describe("Thread ID for this session (pass so the next message can be checked as the student's answer)"),
  }),
  outputSchema: z.string(),
  execute: async ({ context }) => {
    try {
      const threadId = context.threadId?.trim() ?? "";
      const recent = threadId ? getRecentPracticeQuestions(threadId) : [];
      const avoidHint =
        recent.length > 0
          ? ` Use different numbers and a different scenario than before. Do not repeat or closely mimic these problems: ${recent.join(" | ")}`
          : "";
      const prompt = `Generate one practice problem for: ${context.concept}.${avoidHint}`;

      const text = await generateTextWithLegacyFallback(problemGeneratorAgent as never, [
        { role: "user", content: prompt },
      ]);
      const parsed = parseGeneratorResponse(text);
      if (!parsed) {
        return "I couldn't generate a practice problem right now. Try again or ask for an explanation.";
      }
      const topicId = extractTopicIdFromInput(context.concept);
      if (threadId) {
        setPendingPractice(threadId, {
          problem: parsed.question,
          correctAnswer: parsed.correctAnswer,
          topicId,
        });
        addRecentPracticeQuestion(threadId, parsed.question);
      }
      return parsed.question;
    } catch {
      return "I couldn't generate a practice problem right now. Try again or ask for an explanation.";
    }
  },
});
