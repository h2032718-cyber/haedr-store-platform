"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Star, Send, Trash2, Loader2 } from "lucide-react";
import { useUI } from "@/components/UIProvider";

type Review = {
  id: string;
  store_id: string;
  visitor_id: string;
  reviewer_name: string;
  rating: number;
  comment: string;
  created_at: string;
};

export default function ReviewsSection({
  storeId,
  initialReviews,
}: {
  storeId: string;
  initialReviews: Review[];
}) {
  const ui = useUI();
  const [visitorId, setVisitorId] = useState("");
  const [reviews, setReviews] = useState<Review[]>(initialReviews || []);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [name, setName] = useState("");
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const myReview = visitorId
    ? reviews.find((r) => r.visitor_id === visitorId)
    : undefined;

  const average = reviews.length
    ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length
    : 0;

  useEffect(() => {
    let vId = localStorage.getItem("haedr_visitor_id");
    if (!vId) {
      vId = "visitor_" + Math.random().toString(36).slice(2, 9);
      localStorage.setItem("haedr_visitor_id", vId);
    }
    setVisitorId(vId);
  }, []);

  useEffect(() => {
    if (myReview) {
      setRating(myReview.rating);
      setName(myReview.reviewer_name === "زائر" ? "" : myReview.reviewer_name);
      setComment(myReview.comment);
    }
  }, [myReview?.id]);

  const reloadReviews = async () => {
    const { data } = await supabase
      .from("reviews")
      .select("*")
      .eq("store_id", storeId)
      .order("created_at", { ascending: false });
    if (data) setReviews(data as Review[]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (rating < 1 || rating > 5) {
      setError("اختر عدد النجوم أولاً (1-5)");
      return;
    }
    if (!comment.trim()) {
      setError("اكتب تعليقك أولاً");
      return;
    }
    if (!visitorId) return;
    setBusy(true);
    try {
      const { data, error: rpcError } = await supabase.rpc("submit_review", {
        p_store_id: storeId,
        p_visitor_id: visitorId,
        p_reviewer_name: name.trim() || "زائر",
        p_rating: rating,
        p_comment: comment.trim(),
      });
      if (rpcError) {
        setError(rpcError.message);
        return;
      }
      if (data?.error) {
        const map: Record<string, string> = {
          rating_out_of_range: "التقييم يجب أن يكون بين 1 و 5",
          comment_required: "اكتب تعليقاً",
          comment_too_long: "التعليق طويل جداً (1000 حرف كحد أقصى)",
          invalid_visitor: "خطأ في تعريف الزائر، أعد تحميل الصفحة",
          store_not_found: "المتجر غير موجود",
        };
        setError(map[data.error] || String(data.error));
        return;
      }
      await reloadReviews();
      ui.success(myReview ? "تم تحديث تقييمك" : "تم نشر تقييمك");
    } catch (err: any) {
      setError(err?.message || "حدث خطأ");
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    if (!myReview) return;
    const ok = await ui.confirm({
      title: "حذف تقييمك",
      message: "هل أنت متأكد من حذف تقييمك؟ لا يمكن التراجع.",
      confirmText: "حذف",
      cancelText: "إلغاء",
      danger: true,
    });
    if (!ok) return;
    setBusy(true);
    try {
      const { data, error: rpcError } = await supabase.rpc("delete_my_review", {
        p_review_id: myReview.id,
        p_visitor_id: visitorId,
      });
      if (rpcError) {
        setError(rpcError.message);
        return;
      }
      if (data?.error) {
        setError("فشل الحذف — قد يكون التقييم محذوفاً بالفعل");
        return;
      }
      setRating(0);
      setName("");
      setComment("");
      await reloadReviews();
      ui.success("تم حذف تقييمك");
    } catch (err: any) {
      setError(err?.message || "حدث خطأ");
    } finally {
      setBusy(false);
    }
  };

  const displayRating = hoverRating || rating;

  return (
    <section className="mt-12 max-w-6xl mx-auto px-4" dir="rtl">
      <div className="flex items-center gap-3 mb-6">
        <Star className="w-6 h-6 fill-amber-400 text-amber-400" />
        <h2 className="text-2xl font-bold border-r-4 pr-3 border-amber-400">
          تقييمات المتجر
        </h2>
        {reviews.length > 0 && (
          <span className="text-sm text-zinc-400 font-mono">
            ⭐ {average.toFixed(1)} ({reviews.length})
          </span>
        )}
      </div>

      {/* Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-5 mb-6 space-y-4"
      >
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold text-zinc-300">
            {myReview ? "عدّل تقييمك" : "قيّم المتجر"}
          </p>
          {myReview && (
            <button
              type="button"
              onClick={handleDelete}
              disabled={busy}
              className="text-xs text-rose-400 hover:text-rose-300 flex items-center gap-1 disabled:opacity-50"
            >
              <Trash2 className="w-3.5 h-3.5" />
              حذف تقييمي
            </button>
          )}
        </div>

        <div className="flex items-center gap-1 justify-end" dir="ltr">
          {[5, 4, 3, 2, 1].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setRating(n)}
              onMouseEnter={() => setHoverRating(n)}
              onMouseLeave={() => setHoverRating(0)}
              className="p-1 transition-transform hover:scale-110"
              aria-label={`${n} نجوم`}
            >
              <Star
                className={`w-8 h-8 transition ${
                  n <= displayRating
                    ? "fill-amber-400 text-amber-400"
                    : "text-zinc-600"
                }`}
              />
            </button>
          ))}
        </div>

        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="اسمك (اختياري)"
          maxLength={50}
          className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-zinc-600"
        />

        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="اكتب تعليقك عن المتجر..."
          rows={3}
          maxLength={1000}
          className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-zinc-600 resize-none"
        />

        {error && (
          <div className="p-3 rounded-lg bg-rose-950/40 border border-rose-900/50 text-rose-400 text-sm">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={busy}
          className="w-full flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-sm store-primary-bg transition hover:opacity-90 disabled:opacity-50"
        >
          {busy ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              جارٍ الإرسال...
            </>
          ) : (
            <>
              <Send className="w-4 h-4" />
              {myReview ? "تحديث التقييم" : "نشر التقييم"}
            </>
          )}
        </button>
      </form>

      {/* Reviews list */}
      {reviews.length === 0 ? (
        <div className="text-center py-12 bg-zinc-900/40 border border-zinc-800 rounded-2xl">
          <Star className="w-12 h-12 text-zinc-700 mx-auto mb-3" />
          <p className="text-zinc-400 text-sm">
            لا توجد تقييمات بعد — كن أول من يقيّم هذا المتجر!
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {reviews.map((r) => {
            const isMine = r.visitor_id === visitorId;
            return (
              <div
                key={r.id}
                className={`p-4 rounded-2xl border transition ${
                  isMine
                    ? "bg-amber-950/20 border-amber-800/40"
                    : "bg-zinc-900/40 border-zinc-800"
                }`}
              >
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-9 h-9 rounded-full bg-zinc-800 flex items-center justify-center text-sm font-bold text-zinc-300 shrink-0">
                      {(r.reviewer_name || "ز").charAt(0)}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm text-zinc-100 truncate">
                          {r.reviewer_name || "زائر"}
                        </span>
                        {isMine && (
                          <span className="text-[10px] bg-amber-500/20 text-amber-400 border border-amber-500/30 rounded-full px-2 py-0.5">
                            تقييمك
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-zinc-500 font-mono" dir="ltr">
                        {new Date(r.created_at).toLocaleDateString("en-GB")}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-0.5 shrink-0" dir="ltr">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star
                        key={n}
                        className={`w-4 h-4 ${
                          n <= r.rating
                            ? "fill-amber-400 text-amber-400"
                            : "text-zinc-700"
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <p className="text-sm text-zinc-300 leading-relaxed whitespace-pre-wrap break-words">
                  {r.comment}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
