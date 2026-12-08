import { redirect } from "next/navigation";

export default function Home() {
  // تحويل الزائر تلقائياً إلى متجر haedr كتجربة
  redirect("/store/haedr");
}
