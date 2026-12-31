// src/pages/Devotion.jsx

import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

// =====================================
// 2027年1月1日原創示範資料
// =====================================

const firstDayDemo = {
  devotion_date: "2027-01-01",
  day_number: 1,
  scripture_reference: "詩篇1:1-6",
  title_zh: "滋養生命的話語",
  title_en: "The Nourishing Word",

  // 原創經文摘要，並非聖經譯本全文
  scripture_zh: `
詩篇第1篇：經文內容摘要

第1至2節：
蒙福的人不跟隨惡人的道路，
反而喜愛神的律法，
並且晝夜思想祂的話語。

第3節：
這樣的人好像栽在溪水旁的樹，
能夠按時結果子，
生命得到持續的滋養。

第4至5節：
惡人的生命卻像糠秕，
缺乏穩固的根基，
最終不能在審判中站立。

第6節：
神看顧義人的道路，
但惡人的道路最終走向滅亡。
`,

  meditation_zh: `
詩篇第一篇為整卷詩篇揭開序幕，
提醒我們人生有兩條截然不同的道路。

第一條道路，是讓神的話語成為生命的根基。

詩人形容喜愛神話語的人，
好像栽在溪水旁的樹。

樹木能夠成長，
不只是因為外在環境良好，
更因為根部能夠持續吸收水分。

同樣，基督徒屬靈生命的成長，
不單依靠偶爾參加聚會，
更需要每天閱讀、思想和實踐神的話語。

第二條道路，是隨從世界的價值觀，
讓自己逐漸遠離神。

詩篇提醒我們，
真正蒙福的人生，
並不等於沒有困難或挫折。

即使面對挑戰，
一個扎根於神話語的人，
仍然可以在信仰中成長。

2027年的第一天，
讓我們重新思想：

神的話語在我生命中，
究竟佔有甚麼位置？

我是否願意讓神的話語，
成為新一年生活、思想和決定的根基？
`,

  prayer_zh: `
親愛的天父：

感謝祢賜下寶貴的話語，
成為我生命的引導和力量。

在新的一年，
求祢幫助我不單閱讀聖經，
更願意喜愛、思想和遵行祢的教導。

當我面對人生的選擇，
求祢賜我智慧，
讓我懂得分辨甚麼是祢所喜悅的。

願我的生命像栽在溪水旁的樹，
深深扎根於祢的恩典和真理之中。

求祢帶領我在2027年的每一天，
更加認識祢、親近祢，
並活出合祢心意的生命。

奉主耶穌基督的名祈求，
阿們。
`,

  status: "published",
};

// =====================================
// 四個靈修反思欄位
// =====================================

const reflectionFields = [
  {
    key: "adore",
    title: "① Adore｜讚美與感恩",
    question: "今天我從經文認識神甚麼？",
    placeholder: "寫下今天值得讚美和感謝神的事情……",
  },
  {
    key: "admit",
    title: "② Admit｜認罪與反省",
    question: "今天神的話提醒我甚麼需要改變？",
    placeholder: "寫下需要向神承認或悔改的事情……",
  },
  {
    key: "aspire",
    title: "③ Aspire｜立志與實踐",
    question: "今天我願意如何回應神？",
    placeholder: "寫下今天願意實踐的信仰行動……",
  },
  {
    key: "personal_prayer",
    title: "④ Personal Prayer｜我的禱告",
    question: "今天我想向神說甚麼？",
    placeholder: "寫下今天個人的禱告……",
  },
];

const emptyReflection = {
  adore: "",
  admit: "",
  aspire: "",
  personal_prayer: "",
};

// =====================================
// 共用樣式
// =====================================

const cardStyle = {
  backgroundColor: "#FFFFFF",
  borderRadius: "16px",
  padding: "24px",
  marginBottom: "24px",
  boxShadow: "0 3px 12px rgba(0,0,0,0.05)",
};

const headingStyle = {
  color: "#24476B",
  marginTop: 0,
  marginBottom: "16px",
};

const textStyle = {
  color: "#444444",
  lineHeight: 2,
  whiteSpace: "pre-line",
  fontSize: "17px",
};

// =====================================
// 主頁面
// =====================================

export default function Devotion({
  selectedDate,
  devotionDate,
  isPreview = false,
}) {

  const date =
    selectedDate || devotionDate || "2027-01-01";

  const [devotion, setDevotion] = useState(null);

  const [loading, setLoading] = useState(true);

  const [errorMessage, setErrorMessage] = useState("");

  const [isDemo, setIsDemo] = useState(false);

  const [reflection, setReflection] =
    useState({ ...emptyReflection });

  const [saveMessage, setSaveMessage] = useState("");

  // =====================================
  // 讀取 Supabase 每日靈修資料
  // =====================================

  useEffect(() => {

    let cancelled = false;

    async function loadDevotion() {

      setLoading(true);
      setErrorMessage("");
      setDevotion(null);
      setIsDemo(false);

      try {

        if (!supabase) {
          throw new Error("尚未設定 Supabase 連線");
        }

        const { data, error } = await supabase
          .from("devotions")
          .select("*")
          .eq("devotion_date", date)
          .eq("status", "published")
          .maybeSingle();

        if (error) {
          throw error;
        }

        if (cancelled) return;

        if (data) {

          // 如果首日資料已發佈，
          // 但文章欄位尚未填寫，
          // 預覽時使用原創示範內容補足。

          if (
            date === "2027-01-01" &&
            isPreview
          ) {

            const hasMissingContent =
              !data.scripture_zh?.trim() ||
              !data.meditation_zh?.trim() ||
              !data.prayer_zh?.trim();

            setDevotion({
              ...data,

              scripture_zh:
                data.scripture_zh?.trim() ||
                firstDayDemo.scripture_zh,

              meditation_zh:
                data.meditation_zh?.trim() ||
                firstDayDemo.meditation_zh,

              prayer_zh:
                data.prayer_zh?.trim() ||
                firstDayDemo.prayer_zh,

              title_en:
                data.title_en ||
                firstDayDemo.title_en,
            });

            setIsDemo(hasMissingContent);

          } else {

            setDevotion(data);

          }

        } else if (
          date === "2027-01-01" &&
          isPreview
        ) {

          setDevotion(firstDayDemo);
          setIsDemo(true);

        } else {

          setErrorMessage(
            "此日期尚未有已發佈的靈修資料。"
          );

        }

      } catch (error) {

        if (cancelled) return;

        if (
          date === "2027-01-01" &&
          isPreview
        ) {

          setDevotion(firstDayDemo);
          setIsDemo(true);

          setErrorMessage(
            "目前未能讀取 Supabase，正在顯示原創示範內容。"
          );

        } else {

          setErrorMessage(
            error.message || "讀取資料失敗"
          );

        }

      } finally {

        if (!cancelled) {
          setLoading(false);
        }

      }
    }

    loadDevotion();

    return () => {
      cancelled = true;
    };

  }, [date, isPreview]);

  // =====================================
  // 切換日期時清空測試反思
  // =====================================

  useEffect(() => {

    setReflection({ ...emptyReflection });
    setSaveMessage("");

  }, [date, isPreview]);

  // =====================================
  // 更新反思內容
  // =====================================

  const updateReflection = (field, value) => {

    setReflection((previous) => ({
      ...previous,
      [field]: value,
    }));

    setSaveMessage("");

  };

  // =====================================
  // 測試反思功能
  // =====================================

  const saveReflection = () => {

    // 目前只測試 React 表單狀態
    // 不寫入 Supabase
    // 不寫入 localStorage
    // 不更新正式靈修完成進度

    setSaveMessage(
      "✅ 反思填寫測試成功！文字目前只保留在頁面中，尚未儲存至 Supabase。"
    );

  };

  // =====================================
  // 頁面顯示
  // =====================================

  return (

    <div
      style={{
        maxWidth: "850px",
        margin: "0 auto",
        padding: "16px",
        fontFamily: '"Noto Sans TC", sans-serif',
      }}
    >

      {/* 日期標題 */}

      <header
        style={{
          textAlign: "center",
          marginBottom: "28px",
        }}
      >

        <h1 style={{ color: "#24476B" }}>
          📖 每日靈修
        </h1>

        <p style={{ color: "#666666" }}>
          {date}
        </p>

        {isPreview && (

          <div
            role="status"
            style={{
              backgroundColor: "#FFF3CD",
              color: "#664D03",
              padding: "12px",
              borderRadius: "10px",
              marginTop: "16px",
            }}
          >

            🔎 預覽模式

            <p style={{ marginBottom: 0 }}>
              正在預覽2027年1月1日的靈修。
              測試反思不會計入正式完成進度。
            </p>

          </div>

        )}

      </header>

      {/* 載入狀態 */}

      {loading && (

        <div role="status" style={cardStyle}>
          正在載入靈修資料……
        </div>

      )}

      {/* 資料提示 */}

      {!loading && errorMessage && (

        <div
          role="status"
          style={{
            ...cardStyle,
            backgroundColor: "#FFF3CD",
            color: "#664D03",
          }}
        >

          ⚠️ {errorMessage}

        </div>

      )}

      {/* 靈修內容 */}

      {!loading && devotion && (

        <>

          {/* 主題 */}

          <section style={cardStyle}>

            <p
              style={{
                color: "#9A773D",
                fontWeight: "bold",
              }}
            >
              Day {devotion.day_number} / 365
            </p>

            <h2 style={headingStyle}>
              {devotion.title_zh}
            </h2>

            {devotion.title_en && (

              <p
                style={{
                  color: "#777777",
                  fontStyle: "italic",
                }}
              >
                {devotion.title_en}
              </p>

            )}

          </section>

          {/* 1. 今日經文 */}

          <section style={cardStyle}>

            <h2 style={headingStyle}>
              📖 今日經文
            </h2>

            <h3 style={{ color: "#9A773D" }}>
              {devotion.scripture_reference}
            </h3>

            <p style={textStyle}>

              {devotion.scripture_zh?.trim() ||
                "完整經文尚未匯入，請先按上述經文出處閱讀聖經。"}

            </p>

            {isDemo && (

              <p
                style={{
                  fontSize: "13px",
                  color: "#777777",
                }}
              >
                示範經文為內容摘要，
                並非聖經譯本全文。
              </p>

            )}

          </section>

          {/* 2. 今日默想 */}

          <section style={cardStyle}>

            <h2 style={headingStyle}>
              📚 今日默想
            </h2>

            <p style={textStyle}>

              {devotion.meditation_zh?.trim() ||
                "今日默想文章尚未發佈。"}

            </p>

          </section>

          {/* 3. 今日禱告 */}

          <section style={cardStyle}>

            <h2 style={headingStyle}>
              🙏 今日禱告
            </h2>

            <p style={textStyle}>

              {devotion.prayer_zh?.trim() ||
                "今日禱告引導尚未發佈。"}

            </p>

          </section>

          {/* 4. 我的靈修反思 */}

          <section style={cardStyle}>

            <h2 style={headingStyle}>
              ✍️ 我的靈修反思
            </h2>

            <p
              style={{
                color: "#666666",
                lineHeight: 1.8,
              }}
            >
              閱讀經文、默想和禱告後，
              請記錄今天從神話語中的領受。
            </p>

            <div
              style={{
                backgroundColor: "#F8F5EF",
                padding: "14px",
                borderRadius: "10px",
                marginBottom: "24px",
                color: "#66512B",
                lineHeight: 1.8,
              }}
            >
              🔒 目前為反思表單測試版本。
              輸入內容只保留在當前頁面，
              尚未連接會員私人筆記資料庫。
              請勿輸入需要長期保存的私人資料。
            </div>

            {reflectionFields.map((field) => (

              <div
                key={field.key}
                style={{ marginBottom: "28px" }}
              >

                <label
                  htmlFor={field.key}
                  style={{
                    display: "block",
                    color: "#24476B",
                    fontSize: "18px",
                    fontWeight: "bold",
                    marginBottom: "10px",
                  }}
                >
                  {field.title}
                </label>

                <p
                  style={{
                    color: "#555555",
                    lineHeight: 1.7,
                  }}
                >
                  {field.question}
                </p>

                <textarea
                  id={field.key}
                  value={reflection[field.key]}
                  onChange={(event) =>
                    updateReflection(
                      field.key,
                      event.target.value
                    )
                  }
                  placeholder={field.placeholder}
                  rows={5}
                  style={{
                    width: "100%",
                    boxSizing: "border-box",
                    padding: "14px",
                    border: "1px solid #CCCCCC",
                    borderRadius: "10px",
                    fontSize: "16px",
                    lineHeight: 1.8,
                    fontFamily: "inherit",
                    resize: "vertical",
                    backgroundColor: "#FFFFFF",
                    color: "#333333",
                  }}
                />

              </div>

            ))}

            {/* 測試按鈕 */}

            <button
              type="button"
              onClick={saveReflection}
              style={{
                width: "100%",
                backgroundColor: "#24476B",
                color: "#FFFFFF",
                padding: "16px",
                border: "none",
                borderRadius: "10px",
                fontSize: "17px",
                fontWeight: "bold",
                cursor: "pointer",
              }}
            >
              📝 測試反思填寫
            </button>

            {saveMessage && (

              <p
                role="status"
                style={{
                  marginTop: "16px",
                  color: "#276749",
                  lineHeight: 1.8,
                }}
              >
                {saveMessage}
              </p>

            )}

          </section>

        </>

      )}

    </div>

  );

}