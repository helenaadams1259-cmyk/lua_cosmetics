import { apiRequest } from "./api-client";

export type ChatMessage = { role: "user" | "assistant"; content: string };

/** Sản phẩm thật mà trợ lý nhắc tới trong câu trả lời. */
export type ChatProduct = {
  id: number;
  name: string;
  slug: string;
  price: number;
  original_price: number | null;
  stock: number;
  image: string | null;
};

export type ChatReply = { reply: string; products: ChatProduct[] };

/** Gửi lịch sử hội thoại lên trợ lý AI và nhận câu trả lời kèm sản phẩm gợi ý. */
export async function sendChat(messages: ChatMessage[]): Promise<ChatReply> {
  const res = await apiRequest<Partial<ChatReply> & { reply: string }>("/chat", {
    method: "POST",
    body: { messages },
  });
  return { reply: res.reply, products: res.products ?? [] };
}
