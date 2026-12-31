// src/pages/Home.jsx

export default function Home({ onPreview }) {
  // 開啟2027年1月1日預覽
  const handlePreview = () => {
    if (typeof onPreview === "function") {
      onPreview();
    } else {
      console.error("預覽功能尚未連接 App.jsx");
    }
  };

  return (
    <div
      style={{
        maxWidth: "900px",
        margin: "0 auto",
        padding: "24px 16px",
        fontFamily: '"Noto Sans TC", sans-serif',
      }}
    >
      {/* 歡迎區 */}

      <section
        style={{
          textAlign: "center",
          padding: "32px 16px",
        }}
      >
        <h1
          style={{
            color: "#24476B",
            fontSize: "clamp(28px, 5vw, 40px)",
            marginBottom: "16px",
          }}
        >
          詩篇365．與主同行
        </h1>

        <p
          style={{
            color: "#555555",
            fontSize: "18px",
            lineHeight: 1.8,
          }}
        >
          2027年每日靈修與生命成長記錄
        </p>

        <p
          style={{
            color: "#666666",
            lineHeight: 1.9,
            marginTop: "20px",
          }}
        >
          讓我們透過365日的詩篇閱讀，
          每天親近神、默想祂的話語，
          並記錄生命中的領受與成長。
        </p>
      </section>

      {/* 預覽區 */}

      <section
        style={{
          backgroundColor: "#F8F5EF",
          border: "1px solid #C5A46D",
          borderRadius: "18px",
          padding: "28px 20px",
          textAlign: "center",
          marginTop: "24px",
          boxShadow: "0 4px 12px rgba(0,0,0,0.06)",
        }}
      >
        <div
          style={{
            display: "inline-block",
            backgroundColor: "#C5A46D",
            color: "#FFFFFF",
            padding: "6px 16px",
            borderRadius: "20px",
            fontSize: "14px",
            marginBottom: "16px",
          }}
        >
          🔎 預覽模式
        </div>

        <h2
          style={{
            color: "#24476B",
            fontSize: "26px",
            marginBottom: "12px",
          }}
        >
          📖 預覽2027年1月1日
        </h2>

        <p
          style={{
            color: "#24476B",
            fontSize: "18px",
            fontWeight: "bold",
          }}
        >
          Day 1 / 365
        </p>

        <p
          style={{
            color: "#444444",
            fontSize: "18px",
            marginTop: "12px",
          }}
        >
          今日經文：詩篇第1篇
        </p>

        <h3
          style={{
            color: "#24476B",
            fontSize: "22px",
            marginTop: "16px",
          }}
        >
          滋養生命的話語
        </h3>

        <p
          style={{
            color: "#666666",
            fontSize: "16px",
            fontStyle: "italic",
          }}
        >
          The Nourishing Word
        </p>

        <p
          style={{
            color: "#555555",
            lineHeight: 1.9,
            marginTop: "20px",
          }}
        >
          2027年的靈修旅程即將開始！
          現在就預覽第一天的內容，
          預備透過神的話語滋養生命。
        </p>

        {/* 預覽按鈕 */}

        <button
          type="button"
          onClick={handlePreview}
          disabled={typeof onPreview !== "function"}
          style={{
            display: "inline-block",
            width: "100%",
            maxWidth: "340px",
            backgroundColor: "#24476B",
            color: "#FFFFFF",
            padding: "16px 24px",
            border: "none",
            borderRadius: "12px",
            fontSize: "18px",
            fontWeight: "bold",
            cursor:
              typeof onPreview === "function"
                ? "pointer"
                : "not-allowed",
            marginTop: "24px",
          }}
        >
          📖 開始預覽第一天靈修
        </button>

        <p
          style={{
            color: "#777777",
            fontSize: "13px",
            marginTop: "16px",
            lineHeight: 1.7,
          }}
        >
          預覽功能供網站測試使用。
          預覽不應計入正式靈修完成進度。
        </p>
      </section>

      {/* 靈修反思介紹 */}

      <section
        style={{
          marginTop: "40px",
          padding: "24px",
          backgroundColor: "#FFFFFF",
          borderRadius: "16px",
        }}
      >
        <h2
          style={{
            color: "#24476B",
            marginBottom: "20px",
          }}
        >
          📝 我的靈修反思
        </h2>

        <p
          style={{
            color: "#444444",
            lineHeight: 1.9,
          }}
        >
          每天閱讀詩篇後，
          可以從以下四方面記錄自己的靈修領受：
        </p>

        <ol
          style={{
            lineHeight: 2.2,
            paddingLeft: "24px",
            color: "#444444",
          }}
        >
          <li>Adore｜讚美與感恩</li>
          <li>Admit｜認罪與反省</li>
          <li>Aspire｜立志與實踐</li>
          <li>Personal Prayer｜個人禱告</li>
        </ol>

        <p
          style={{
            color: "#777777",
            fontSize: "14px",
            marginTop: "16px",
          }}
        >
          個人反思輸入及儲存功能，
          需要在每日靈修頁面完成。
        </p>
      </section>
    </div>
  );
}