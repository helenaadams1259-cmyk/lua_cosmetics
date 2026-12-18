import { apiRequest } from "./api-client";

export type ChatMessage = { role: "user" | "assistant"; content: string };

/** Gửi lịch sử hội thoại lên trợ lý AI và nhận câu trả lời. */
export async function sendChat(messages: ChatMessage[]): Promise<string> {
  const res = await apiRequest<{ reply: string }>("/chat", {
    method: "POST",
    body: { messages },
  });
  return res.reply;
}
