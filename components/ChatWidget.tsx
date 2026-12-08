"use client";
import { useState, useEffect, useRef } from "react";
import { supabase } from "@/lib/supabase";

export default function ChatWidget({ whatsapp }: { whatsapp: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{ text: string; sender: "bot" | "user"; waLink?: string }[]>([
    { text: "مرحباً بك! أنا المساعد الذكي للمتجر. يمكنك اختيار أحد الأسئلة الشائعة أدناه، أو كتابة سؤالك.", sender: "bot" }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [faqs, setFaqs] = useState<any[]>([]); // لتخزين الأسئلة
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // جلب الأسئلة من قاعدة البيانات عند فتح الدردشة لأول مرة
  useEffect(() => {
    const fetchFaqs = async () => {
      const { data } = await supabase.from("faqs").select("*").limit(4); // نجلب 4 أسئلة كحد أقصى لتكون مرتبة
      if (data) setFaqs(data);
    };
    fetchFaqs();
  }, []);

  // التمرير التلقائي
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // عند الضغط على زر سؤال سريع
  const handleQuickReply = (question: string, answer: string) => {
    setMessages((prev) => [...prev, { text: question, sender: "user" }]);
    setLoading(true);
    setTimeout(() => {
      setMessages((prev) => [...prev, { text: answer, sender: "bot" }]);
      setLoading(false);
    }, 500);
  };

  // عند كتابة سؤال يدوياً
  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMsg = input.trim();
    setMessages((prev) => [...prev, { text: userMsg, sender: "user" }]);
    setInput("");
    setLoading(true);

    // البحث في قاعدة البيانات
    const { data: allFaqs } = await supabase.from("faqs").select("*");
    let bestMatch = null;
    
    if (allFaqs) {
      const userWords = userMsg.split(" ");
      for (const faq of allFaqs) {
        const faqWords = faq.question.split(" ");
        const matchCount = userWords.filter((w: string) => faqWords.includes(w)).length;
        if (matchCount > 1) {
          bestMatch = faq;
          break;
        }
      }
    }

    setTimeout(() => {
      if (bestMatch) {
        setMessages((prev) => [...prev, { text: bestMatch.answer, sender: "bot" }]);
      } else {
        // إذا لم يجد إجابة، يظهر زر الواتساب
        const waMessage = encodeURIComponent(`مرحباً، لدي استفسار: ${userMsg}`);
        const waLink = `https://wa.me/${whatsapp}?text=${waMessage}`;
        setMessages((prev) => [
          ...prev,
          { 
            text: "عذراً، سؤالك يحتاج لخبرة صاحب المتجر. اضغط الزر أدناه للتحدث معه مباشرة عبر واتساب:", 
            sender: "bot",
            waLink: waLink
          }
        ]);
      }
      setLoading(false);
    }, 800);
  };

  return (
    <>
      {/* زر فتح الدردشة العائم */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 left-6 bg-[#00d2ff] text-black p-4 rounded-full shadow-lg hover:scale-110 transition z-50 flex items-center justify-center"
      >
        {isOpen ? (
          <span className="text-2xl font-bold">&times;</span>
        ) : (
          <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
          </svg>
        )}
      </button>

      {/* نافذة الدردشة */}
      {isOpen && (
        <div className="fixed bottom-24 left-6 w-80 sm:w-96 bg-zinc-900 border border-zinc-700 rounded-2xl shadow-2xl z-50 flex flex-col overflow-hidden" dir="rtl">
          <div className="bg-[#00d2ff] text-black p-4 font-bold text-lg flex justify-between items-center">
            <span>المساعد الذكي</span>
            <span className="text-xs bg-black/20 px-2 py-1 rounded">يعمل الآن</span>
          </div>
          
          <div className="flex-1 h-80 overflow-y-auto p-4 space-y-4">
            {messages.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.sender === "user" ? "justify-start" : "justify-end"}`}>
                <div className={`max-w-[85%] p-3 rounded-xl text-sm ${msg.sender === "user" ? "bg-zinc-800 text-white rounded-tr-none" : "bg-[#00ff88] text-black rounded-tl-none font-medium"}`}>
                  {msg.text}
                  {msg.waLink && (
                    <a href={msg.waLink} target="_blank" rel="noopener noreferrer" className="mt-3 block bg-black text-white text-center py-2 rounded-lg font-bold hover:bg-zinc-800 transition">
                      💬 تحدث مع البائع
                    </a>
                  )}
                </div>
              </div>
            ))}
            {loading && <div className="text-gray-500 text-sm text-center">جاري الكتابة...</div>}
            <div ref={messagesEndRef} />
          </div>

          {/* الأزرار السريعة (الأسئلة الشائعة) */}
          {faqs.length > 0 && (
            <div className="px-3 pb-2 flex flex-wrap gap-2">
              {faqs.map((faq) => (
                <button
                  key={faq.id}
                  onClick={() => handleQuickReply(faq.question, faq.answer)}
                  className="bg-zinc-800 text-[#00d2ff] border border-zinc-700 text-xs px-3 py-1.5 rounded-full hover:bg-zinc-700 transition"
                >
                  {faq.question}
                </button>
              ))}
            </div>
          )}

          {/* حقل الكتابة */}
          <form onSubmit={handleSend} className="p-3 bg-zinc-800 border-t border-zinc-700 flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="أو اكتب سؤالك هنا..."
              className="flex-1 bg-zinc-900 text-white border border-zinc-700 rounded-lg p-2 text-sm focus:outline-none focus:border-[#00d2ff]"
            />
            <button type="submit" disabled={loading} className="bg-[#00d2ff] text-black px-4 rounded-lg font-bold hover:bg-cyan-400 transition">
              إرسال
            </button>
          </form>
        </div>
      )}
    </>
  );
}
