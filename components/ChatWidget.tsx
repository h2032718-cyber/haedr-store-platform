"use client";
import { useState, useEffect, useRef } from "react";
import { MessageCircle, X, Send, Loader2 } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { normalizeAr } from "@/lib/arabic";
import { normalizeWhatsApp } from "@/lib/phone";

type Msg = { text: string; sender: "bot" | "user"; waLink?: string };

export default function ChatWidget({
  whatsapp,
  storeId,
  primaryColor = "#38bdf8",
}: {
  whatsapp: string;
  storeId: string;
  primaryColor?: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([
    {
      text: "مرحباً بك! أنا المساعد الذكي للمتجر. كيف يمكنني مساعدتك اليوم؟",
      sender: "bot",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [faqs, setFaqs] = useState<any[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchFaqs = async () => {
      try {
        const { data } = await supabase
          .from("faqs")
          .select("*")
          .eq("store_id", storeId)
          .limit(4);
        if (data) setFaqs(data);
      } catch (err) {
        console.error("FAQ fetch error:", err);
      }
    };
    fetchFaqs();
  }, [storeId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleQuickReply = (question: string, answer: string) => {
    setMessages((prev) => [...prev, { text: question, sender: "user" }]);
    setLoading(true);
    setTimeout(() => {
      setMessages((prev) => [...prev, { text: answer, sender: "bot" }]);
      setLoading(false);
    }, 500);
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMsg = input.trim();
    setMessages((prev) => [...prev, { text: userMsg, sender: "user" }]);
    setInput("");
    setLoading(true);

    try {
      const { data: allFaqs } = await supabase
        .from("faqs")
        .select("*")
        .eq("store_id", storeId);

      let bestMatch: any = null;

      if (allFaqs) {
        const userNorm = normalizeAr(userMsg);
        const userWords = userNorm.split(" ").filter((w: string) => w.length > 0);
        for (const faq of allFaqs) {
          const qNorm = normalizeAr(faq.question || "");
          if (!qNorm) continue;
          if (qNorm.length >= 3 && (qNorm.includes(userNorm) || userNorm.includes(qNorm))) {
            bestMatch = faq;
            break;
          }
          const faqWords = qNorm.split(" ").filter((w: string) => w.length > 0);
          const matchCount = userWords.filter((w: string) =>
            faqWords.includes(w)
          ).length;
          if (matchCount > 1 || (faqWords.length === 1 && matchCount === 1)) {
            bestMatch = faq;
            break;
          }
        }
      }

      setTimeout(() => {
        if (bestMatch) {
          setMessages((prev) => [
            ...prev,
            { text: bestMatch.answer, sender: "bot" },
          ]);
        } else {
          const waMessage = encodeURIComponent(
            `مرحباً، أرغب بالاستفسار عن: ${userMsg}`
          );
          const waLink = `https://wa.me/${normalizeWhatsApp(whatsapp)}?text=${waMessage}`;
          setMessages((prev) => [
            ...prev,
            {
              text: "لم أجد إجابة دقيقة لسؤالك، لكن يمكنك التواصل معنا مباشرة عبر واتساب وسنساعدك فوراً.",
              sender: "bot",
              waLink,
            },
          ]);
        }
        setLoading(false);
      }, 600);
    } catch (err) {
      console.error("Send error:", err);
      setMessages((prev) => [
        ...prev,
        {
          text: "حدث خطأ أثناء الاتصال. حاول مرة أخرى أو تواصل معنا عبر واتساب.",
          sender: "bot",
        },
      ]);
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 p-4 rounded-full shadow-2xl hover:scale-105 transition-transform z-50 flex items-center justify-center store-primary-bg"
      style={{ "--store-primary-raw": primaryColor } as any}
        aria-label="المساعد الذكي"
      >
        {isOpen ? (
          <X className="w-6 h-6" />
        ) : (
          <MessageCircle className="w-6 h-6" />
        )}
      </button>

      {/* Chat Panel */}
      {isOpen && (
        <div
          className="fixed bottom-24 right-6 w-80 sm:w-96 bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl z-50 flex flex-col overflow-hidden"
          dir="rtl"
        >
          {/* Header */}
          <div className="bg-zinc-950/90 border-b border-zinc-800 p-4 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <MessageCircle className="w-5 h-5 text-sky-400" />
              <span className="font-bold text-zinc-50">المساعد الذكي</span>
            </div>
            <span className="text-xs bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-full">
              متصل الآن
            </span>
          </div>

          {/* Messages */}
          <div className="flex-1 h-80 overflow-y-auto p-4 space-y-3">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${
                  msg.sender === "user" ? "justify-start" : "justify-end"
                }`}
              >
                <div
                  className={`max-w-[85%] p-3 rounded-2xl text-sm leading-relaxed ${
                    msg.sender === "user"
                      ? "bg-zinc-800 text-zinc-50 rounded-tr-none border border-zinc-700"
                      : "bg-sky-400/10 text-zinc-100 rounded-tl-none border border-sky-400/20"
                  }`}
                >
                  {msg.text}
                  {msg.waLink && (
                    <a
                      href={msg.waLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 flex items-center justify-center gap-1.5 bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/25 text-center py-2 rounded-lg font-semibold text-xs transition"
                    >
                      <MessageCircle className="w-4 h-4" />
                      تواصل عبر واتساب
                    </a>
                  )}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-end">
                <div className="flex items-center gap-1.5 text-zinc-400 text-xs bg-zinc-800/60 px-3 py-2 rounded-xl">
                  <Loader2 className="w-3 h-3 animate-spin" />
                  جاري الكتابة...
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Replies */}
          {faqs.length > 0 && (
            <div className="px-3 pb-2 flex flex-wrap gap-2">
              {faqs.map((faq) => (
                <button
                  key={faq.id}
                  onClick={() => handleQuickReply(faq.question, faq.answer)}
                  className="bg-zinc-800/80 text-sky-400 border border-zinc-700 text-xs px-3 py-1.5 rounded-full hover:bg-zinc-700 transition"
                >
                  {faq.question}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <form
            onSubmit={handleSend}
            className="p-3 bg-zinc-950 border-t border-zinc-800 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="اكتب سؤالك هنا..."
              className="flex-1 min-w-0 bg-zinc-900 text-zinc-50 border border-zinc-700 rounded-xl p-2.5 text-sm focus:outline-none focus:border-sky-400"
            />
            <button
              type="submit"
              disabled={loading}
              className="shrink-0 whitespace-nowrap px-3 rounded-xl font-bold hover:opacity-90 transition disabled:opacity-50 flex items-center justify-center gap-1.5 store-primary-bg"
          style={{ "--store-primary-raw": primaryColor } as any}
              aria-label="إرسال"
            >
              <Send className="w-4 h-4" />
              <span className="text-sm">إرسال</span>
            </button>
          </form>
        </div>
      )}
    </>
  );
}
