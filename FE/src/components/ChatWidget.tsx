import { Link } from "@tanstack/react-router";
import { MessageCircle, Send, ShoppingBag, Sparkles, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { apiErrorMessage } from "@/lib/api-client";
import { sendChat, type ChatMessage, type ChatProduct } from "@/lib/chat-api";
import { useCart } from "@/lib/cart";
import { formatVND } from "@/lib/format";
import { toast } from "sonner";

const GREETING =
  "Xin chào! Mình là trợ lý của Lụa Cosmetics. Bạn cần tư vấn chăm sóc da hay cách mua hàng nào?";

const SUGGESTIONS = [
  "Da dầu nên chăm sóc thế nào?",
  "Gợi ý sữa rửa mặt cho da dầu dưới 200k",
  "Cách đặt hàng và thanh toán trên web?",
];

const MAX_LENGTH = 1000;

/** Tin nhắn hiển thị: tin của trợ lý có thể kèm thẻ sản phẩm. */
type ChatItem = ChatMessage & { products?: ChatProduct[] };

function ProductMiniCard({ product }: { product: ChatProduct }) {
  const { add } = useCart();
  const outOfStock = product.stock <= 0;

  const addToCart = () => {
    const ok = add({
      id: String(product.id),
      slug: product.slug,
      name: product.name,
      price: product.price,
      image: product.image ?? "",
      stock: product.stock,
    });
    if (ok) toast.success("Đã thêm vào giỏ hàng");
  };

  return (
    <div className="flex items-center gap-2 rounded-xl border border-border bg-background p-2">
      <Link
        to="/san-pham/$"
        params={{ _splat: `${product.slug}-${product.id}.html` }}
        className="flex min-w-0 flex-1 items-center gap-3 transition-colors hover:text-primary"
      >
        {product.image ? (
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            className="h-14 w-14 shrink-0 rounded-lg bg-muted object-cover"
          />
        ) : (
          <div className="h-14 w-14 shrink-0 rounded-lg bg-muted" />
        )}
        <div className="min-w-0">
          <p className="line-clamp-2 text-xs font-medium text-foreground">{product.name}</p>
          <p className="mt-0.5 text-xs">
            <span className="font-semibold text-primary">{formatVND(product.price)}</span>
            {product.original_price && product.original_price > product.price && (
              <span className="ml-2 text-muted-foreground line-through">
                {formatVND(product.original_price)}
              </span>
            )}
          </p>
        </div>
      </Link>
      <button
        type="button"
        onClick={addToCart}
        disabled={outOfStock}
        aria-label={`Thêm ${product.name} vào giỏ hàng`}
        className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground transition-opacity disabled:cursor-not-allowed disabled:opacity-50"
      >
        <ShoppingBag className="h-4 w-4" />
      </button>
    </div>
  );
}

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatItem[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, loading, open]);

  const send = async (text: string) => {
    const content = text.trim();
    if (!content || loading) return;
    const next: ChatItem[] = [...messages, { role: "user", content }];
    setMessages(next);
    setInput("");
    setError(null);
    setLoading(true);
    try {
      // Chỉ gửi vai trò và nội dung, không gửi kèm thẻ sản phẩm.
      const history: ChatMessage[] = next.map(({ role, content: text }) => ({
        role,
        content: text,
      }));
      const res = await sendChat(history);
      setMessages([...next, { role: "assistant", content: res.reply, products: res.products }]);
    } catch (e) {
      setError(apiErrorMessage(e, "Không gửi được câu hỏi, vui lòng thử lại."));
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void send(input);
  };

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {open ? (
        <div className="flex h-[70vh] max-h-[34rem] w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-border bg-background shadow-xl sm:w-96">
          <div className="flex items-center justify-between bg-primary px-4 py-3 text-primary-foreground">
            <div>
              <p className="text-sm font-semibold">Trợ lý Lụa Cosmetics</p>
              <p className="text-xs opacity-90">Tư vấn chăm sóc da và mua hàng</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Đóng khung chat"
              className="rounded-full p-1 transition-colors hover:bg-white/20"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto px-4 py-3 text-sm">
            <div className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-tl-sm bg-muted px-3 py-2 text-foreground">
              {GREETING}
            </div>

            {messages.length === 0 && (
              <div className="flex flex-wrap gap-2">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => void send(s)}
                    className="rounded-full border border-border bg-background px-3 py-1 text-xs text-foreground transition-colors hover:bg-accent"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}

            {messages.map((m, i) =>
              m.role === "user" ? (
                <div
                  key={i}
                  className="ml-auto max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-tr-sm bg-primary px-3 py-2 text-primary-foreground"
                >
                  {m.content}
                </div>
              ) : (
                <div key={i} className="max-w-[85%] space-y-2">
                  <div className="whitespace-pre-wrap break-words rounded-2xl rounded-tl-sm bg-muted px-3 py-2 text-foreground">
                    {m.content}
                  </div>
                  {m.products && m.products.length > 0 && (
                    <div className="space-y-2">
                      {m.products.map((p) => (
                        <ProductMiniCard key={p.id} product={p} />
                      ))}
                    </div>
                  )}
                </div>
              ),
            )}

            {loading && (
              <div className="max-w-[85%] rounded-2xl rounded-tl-sm bg-muted px-3 py-2 text-muted-foreground">
                Đang trả lời...
              </div>
            )}
            {error && <p className="text-xs text-destructive">{error}</p>}
            <div ref={bottomRef} />
          </div>

          <form onSubmit={onSubmit} className="flex items-center gap-2 border-t border-border p-3">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value.slice(0, MAX_LENGTH))}
              placeholder="Nhập câu hỏi của bạn..."
              aria-label="Câu hỏi cho trợ lý"
              className="flex-1 rounded-full border border-input bg-background px-4 py-2 text-sm outline-none focus:border-primary"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Gửi"
              className="grid h-9 w-9 place-items-center rounded-full bg-primary text-primary-foreground transition-opacity disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      ) : (
       <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Mở trợ lý tư vấn"
          className="group relative flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-xl transition-transform hover:scale-105"
        >
          <span className="absolute inset-0 -z-10 animate-ping rounded-full bg-primary opacity-40" />
          <Sparkles className="h-5 w-5" />
          <span>Tư vấn cùng AI</span>
        </button>
      )}
    </div>
  );
}
