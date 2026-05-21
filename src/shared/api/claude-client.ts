import axios from "axios";
import { normalizeApiError } from "./normalize-error";

export interface ClaudeMessage {
  role: "user";
  content: string;
}

export interface ClaudeRequestOptions {
  prompt: string;
  useWebSearch?: boolean;
  maxTokens?: number;
}

const claudeAxios = axios.create({
  baseURL: "https://api.anthropic.com",
  timeout: 60_000,
  headers: {
    "Content-Type": "application/json",
    // NOTE: In production, this key must be proxied through a backend to avoid exposure.
    // Do not ship this client without a server-side proxy.
    "x-api-key": import.meta.env.VITE_ANTHROPIC_API_KEY ?? "",
    "anthropic-version": "2023-06-01",
    "anthropic-dangerous-direct-browser-access": "true",
  },
});

export async function callClaude({
  prompt,
  useWebSearch = false,
  maxTokens = 1000,
}: ClaudeRequestOptions): Promise<string> {
  const body: Record<string, unknown> = {
    model: "claude-sonnet-4-20250514",
    max_tokens: maxTokens,
    messages: [{ role: "user", content: prompt }],
  };

  if (useWebSearch) {
    body.tools = [{ type: "web_search_20250305", name: "web_search" }];
  }

  try {
    const res = await claudeAxios.post<{
      content: Array<{ type: string; text?: string }>;
    }>("/v1/messages", body);

    return res.data.content
      .filter((b) => b.type === "text")
      .map((b) => b.text ?? "")
      .join("\n");
  } catch (err) {
    throw normalizeApiError(err);
  }
}
