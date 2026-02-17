/**
 * Thin wrapper around agent.generate() that returns a consistent shape.
 * No generateLegacy fallback: with current @mastra/core, Google Gemini is classified
 * as v4 for stream() but V2 for generateLegacy(), so neither path works. Use Groq
 * (default) or upgrade Mastra/AI SDK when Gemini is supported.
 */
type Message = { role: "user"; content: string };
type Options = { threadId?: string; resourceId?: string };

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AgentLike = any;

export async function generateWithLegacyFallback(
  agent: AgentLike,
  messages: Message[],
  options?: Options
): Promise<{ text: string; toolResults: Array<{ payload?: { toolName?: string; result?: unknown } }> }> {
  const result = await agent.generate(messages, options);
  const toolResults = (result.toolResults as Array<{ payload?: { toolName?: string; result?: unknown } }>) ?? [];
  return { text: result.text ?? "", toolResults };
}

export async function generateTextWithLegacyFallback(
  agent: AgentLike,
  messages: Message[]
): Promise<string> {
  const result = await agent.generate(messages);
  return result.text ?? "";
}
