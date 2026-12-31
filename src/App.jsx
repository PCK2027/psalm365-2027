// src/App.jsx

import { useState } from "react";

import Home from "./pages/Home";
import Devotion from "./pages/Devotion";
import Calendar from "./pages/Calendar";
import Guide from "./pages/Guide";

import "./App.css";

export default function App() {
  const [page, setPage] = useState("home");

  const [selectedDate, setSelectedDate] =
    useState("2027-01-01");

  const [isPreview, setIsPreview] = useState(false);

  // 開啟指定日期的靈修
  const openDevotion = (date, preview = false) => {
    setSelectedDate(date);
    setIsPreview(preview);
    setPage("devotion");
  };

  // 首頁預覽按鈕
  const handlePreview = () => {
    openDevotion("2027-01-01", true);
  };

  // 切換頁面
  const changePage = (nextPage) => {
    setPage(nextPage);

    if (nextPage !== "devotion") {
      setIsPreview(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#F8F5EF",
        color: "#24476B",
        fontFamily: '"Noto Sans TC", sans-serif',
      }}
    >
      {/* 網站標題 */}

      <header
        style={{
          backgroundColor: "#24476B",
          color: "#FFFFFF",
          padding: "20px 16px",
          textAlign: "center",
        }}
      >
        <h1 style={{ margin: 0 }}>
          詩篇365．與主同行
        </h1>

        <p style={{ marginBottom: 0 }}>
          2027年每日靈修與生命成長記錄
        </p>
      </header>

      {/* 網站選單 */}

      <nav
        aria-label="主要導覽"
        style={{
          display: "flex",
          justifyContent: "center",
          flexWrap: "wrap",
          gap: "10px",
          padding: "16px",
          backgroundColor: "#FFFFFF",
        }}
      >
        {[
          ["home", "首頁"],
          ["devotion", "每日靈修"],
          ["calendar", "全年日曆"],
          ["guide", "靈修指南"],
        ].map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => changePage(key)}
            aria-current={page === key ? "page" : undefined}
            style={{
              padding: "10px 16px",
              borderRadius: "8px",
              border: "1px solid #24476B",
              backgroundColor:
                page === key ? "#24476B" : "#FFFFFF",
              color:
                page === key ? "#FFFFFF" : "#24476B",
              cursor: "pointer",
              fontSize: "15px",
            }}
          >
            {label}
          </button>
        ))}
      </nav>

      {/* 頁面內容 */}

      <main
        style={{
          maxWidth: "1000px",
          margin: "0 auto",
          padding: "20px 16px",
        }}
      >
        {page === "home" && (
          <Home onPreview={handlePreview} />
        )}

        {page === "devotion" && (
          <>
            {isPreview && (
              <div
                role="status"
                style={{
                  backgroundColor: "#FFF3CD",
                  color: "#664D03",
                  padding: "14px",
                  borderRadius: "10px",
                  marginBottom: "20px",
                }}
              >
                🔎 預覽模式：2027年1月1日

                <p style={{ marginBottom: 0 }}>
                  此頁面供測試使用。
                  預覽模式不應計入正式完成進度。
                </p>
              </div>
            )}

            <Devotion
              selectedDate={selectedDate}
              devotionDate={selectedDate}
              isPreview={isPreview}
            />
          </>
        )}

        {page === "calendar" && (
          <Calendar
            onSelectDate={(date) =>
              openDevotion(date, false)
            }
          />
        )}

        {page === "guide" && <Guide />}
      </main>

      {/* 頁尾 */}

      <footer
        style={{
          textAlign: "center",
          padding: "24px",
          color: "#666666",
          fontSize: "14px",
        }}
      >
        © 2027 詩篇365．與主同行
      </footer>
    </div>
  );
}