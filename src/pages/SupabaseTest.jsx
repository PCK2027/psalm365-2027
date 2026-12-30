import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

export default function SupabaseTest() {
  const [message, setMessage] =
    useState("正在測試 Supabase 連線...");

  useEffect(() => {
    async function testConnection() {
      const { data, error } = await supabase
        .from("devotions")
        .select("day_number, devotion_date, title_zh")
        .eq("status", "published")
        .order("day_number")
        .limit(3);

      if (error) {
        setMessage("❌ 連線失敗：" + error.message);
      } else {
        setMessage(
          `✅ Supabase 連線成功！讀取到 ${data.length} 筆已發佈資料。`
        );
      }
    }

    testConnection();
  }, []);

  return (
    <main style={{ padding: 30 }}>
      <h1>詩篇365．Supabase 連線測試</h1>
      <p>{message}</p>
    </main>
  );
}