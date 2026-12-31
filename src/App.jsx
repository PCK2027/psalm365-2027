// src/App.jsx

import { useState } from "react";

import Home from "./pages/Home";
import Devotion from "./pages/Devotion";
import Calendar from "./pages/Calendar";
import Guide from "./pages/Guide";
import Login from "./pages/Login";

import "./App.css";

export default function App() {

  // =====================================
  // 網站頁面狀態
  // =====================================

  const [page, setPage] = useState("home");

  // =====================================
  // 目前選擇的靈修日期
  // =====================================

  const [selectedDate, setSelectedDate] =
    useState("2027-01-01");

  // =====================================
  // 開啟指定日期的靈修
  // =====================================

  const openDevotion = (date) => {
    setSelectedDate(date);
    setPage("devotion");
  };

  // =====================================
  // 切換頁面
  // =====================================

  const changePage = (nextPage) => {
    setPage(nextPage);
  };

  // =====================================
  // 會員登入成功後
  // 自動進入每日靈修
  // =====================================

  const handleLoginSuccess = () => {

    // 預設顯示2027年1月1日
    setSelectedDate("2027-01-01");

    // 自動切換到每日靈修
    setPage("devotion");

  };

  // =====================================
  // 網站選單
  // =====================================

  const navigationItems = [
    ["home", "首頁"],
    ["devotion", "每日靈修"],
    ["calendar", "全年日曆"],
    ["guide", "靈修指南"],
    ["login", "🔐 會員登入"],
  ];

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#F8F5EF",
        color: "#24476B",
        fontFamily: '"Noto Sans TC", sans-serif',
      }}
    >

      {/* =====================================
          網站標題
      ===================================== */}

      <header
        style={{
          backgroundColor: "#16d410",
          color: "#190e0e96",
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

      {/* =====================================
          網站選單
      ===================================== */}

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
        {navigationItems.map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => changePage(key)}
            aria-current={
              page === key ? "page" : undefined
            }
            style={{
              padding: "10px 16px",
              borderRadius: "8px",
              border: "1px solid #24476B",
              backgroundColor:
                page === key
                  ? "#24476B"
                  : "#FFFFFF",
              color:
                page === key
                  ? "#FFFFFF"
                  : "#24476B",
              cursor: "pointer",
              fontSize: "15px",
            }}
          >
            {label}
          </button>
        ))}
      </nav>

      {/* =====================================
          頁面內容
      ===================================== */}

      <main
        style={{
          maxWidth: "1000px",
          margin: "0 auto",
          padding: "20px 16px",
        }}
      >

        {/* =====================================
            首頁
        ===================================== */}

        {page === "home" && (
          <Home />
        )}

        {/* =====================================
            每日靈修
        ===================================== */}

        {page === "devotion" && (
          <Devotion
            selectedDate={selectedDate}
            devotionDate={selectedDate}
            isPreview={false}
          />
        )}

        {/* =====================================
            全年日曆
        ===================================== */}

        {page === "calendar" && (
          <Calendar
            onSelectDate={(date) =>
              openDevotion(date)
            }
          />
        )}

        {/* =====================================
            靈修指南
        ===================================== */}

        {page === "guide" && (
          <Guide />
        )}

        {/* =====================================
            會員登入
            Supabase Auth
        ===================================== */}

        {page === "login" && (
          <Login
            onLoginSuccess={handleLoginSuccess}
            onBackHome={() => changePage("home")}
          />
        )}

      </main>

      {/* =====================================
          頁尾
      ===================================== */}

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