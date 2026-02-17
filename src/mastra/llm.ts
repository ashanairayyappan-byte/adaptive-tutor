/**
 * Shared LLM configuration. Provider and model are selected via environment.
 * Set LLM_PROVIDER=groq (default) or LLM_PROVIDER=google to switch.
 */

import { groq } from "@ai-sdk/groq";
import { google } from "@ai-sdk/google";
import type { MastraModelConfig } from "@mastra/core";

const provider = (process.env.LLM_PROVIDER ?? "groq").toLowerCase();

function getLlm() {
  if (provider === "google") {
    const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
    if (!apiKey?.trim()) {
      throw new Error(
        "LLM_PROVIDER=google requires GOOGLE_GENERATIVE_AI_API_KEY. Get a key at https://aistudio.google.com/apikey"
      );
    }
    return google("gemini-2.0-flash");
  }
  return groq("llama-3.3-70b-versatile");
}

/** Shared model for all agents. Cast to MastraModelConfig so Mastra (V2 types) accepts AI SDK models (V2/V3). */
export const llm: MastraModelConfig = getLlm() as MastraModelConfig;

export const providerName = provider === "google" ? "google" : "groq";
