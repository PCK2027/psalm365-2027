// src/pages/Login.jsx

import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

export default function Login({
  onLoginSuccess,
  onBackHome,
}) {

  // =====================================
  // 表單狀態
  // =====================================

  const [mode, setMode] = useState("login");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] =
    useState("");

  const [showPassword, setShowPassword] =
    useState(false);

  const [loading, setLoading] = useState(false);

  const [checkingSession, setCheckingSession] =
    useState(true);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [user, setUser] = useState(null);

  // =====================================
  // 檢查會員登入狀態
  // =====================================

  useEffect(() => {

    let active = true;

    async function checkSession() {

      try {

        const { data, error } =
          await supabase.auth.getUser();

        if (!active) return;

        if (error) {
          setUser(null);
        } else {
          setUser(data.user);
        }

      } catch {

        if (active) {
          setUser(null);
        }

      } finally {

        if (active) {
          setCheckingSession(false);
        }

      }
    }

    checkSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(
      (_event, session) => {

        if (!active) return;

        setUser(session?.user ?? null);

      }
    );

    return () => {
      active = false;
      subscription.unsubscribe();
    };

  }, []);

  // =====================================
  // 密碼重設回調
  // =====================================

  useEffect(() => {

    let active = true;

    const params = new URLSearchParams(
      window.location.search
    );

    const hashParams = new URLSearchParams(
      window.location.hash.slice(1)
    );

    const isRecoveryLink =
      params.get("type") === "recovery" ||
      hashParams.get("type") === "recovery";

    if (isRecoveryLink) {
      setMessage("正在驗證密碼重設連結……");
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(
      (event) => {

        if (!active) return;

        if (event === "PASSWORD_RECOVERY") {

          setMode("reset");
          setError("");
          setMessage("請設定你的新密碼。");

        }

      }
    );

    return () => {
      active = false;
      subscription.unsubscribe();
    };

  }, []);

  // =====================================
  // 切換表單模式
  // =====================================

  function changeMode(newMode) {

    setMode(newMode);

    setError("");
    setMessage("");

    setPassword("");
    setConfirmPassword("");

    setShowPassword(false);

  }

  // =====================================
  // Supabase 錯誤訊息
  // =====================================

  function getErrorMessage(err) {

    switch (err?.code) {

      case "invalid_credentials":
        return "電郵或密碼不正確。";

      case "email_not_confirmed":
        return "請先到電郵信箱確認你的帳戶。";

      case "user_already_exists":
      case "email_exists":
        return "此電郵可能已經註冊，請嘗試登入。";

      case "weak_password":
        return "密碼強度不足，請設定更安全的密碼。";

      case "over_email_send_rate_limit":
      case "over_request_rate_limit":
        return "操作過於頻繁，請稍後再試。";

      default:
        return err?.message ||
          "發生錯誤，請稍後再試。";

    }

  }

  // =====================================
  // 登入成功回調
  // =====================================

  function handleSuccess() {

    setError("");
    setMessage("");

    setPassword("");
    setConfirmPassword("");

    // 通知 App.jsx
    // 自動切換至每日靈修

    if (typeof onLoginSuccess === "function") {

      onLoginSuccess();

    } else {

      setMessage("登入成功！歡迎開始靈修。");

    }

  }

  // =====================================
  // 登入及註冊
  // =====================================

  async function handleSubmit(e) {

    e.preventDefault();

    if (loading) return;

    setError("");
    setMessage("");

    const cleanEmail =
      email.trim().toLowerCase();

    if (!cleanEmail || !password) {

      setError("請輸入電郵地址及密碼。");
      return;

    }

    if (mode === "register") {

      if (password.length < 8) {

        setError("密碼最少需要8個字元。");
        return;

      }

      if (password !== confirmPassword) {

        setError("兩次輸入的密碼不一致。");
        return;

      }

    }

    setLoading(true);

    try {

      // =====================================
      // 會員登入
      // =====================================

      if (mode === "login") {

        const { data, error } =
          await supabase.auth.signInWithPassword({
            email: cleanEmail,
            password,
          });

        if (error) throw error;

        if (!data.session) {

          throw new Error(
            "未能建立登入狀態，請重試。"
          );

        }

        // 登入成功
        handleSuccess();

        return;

      }

      // =====================================
      // 新會員註冊
      // =====================================

      if (mode === "register") {

        const { data, error } =
          await supabase.auth.signUp({

            email: cleanEmail,
            password,

            options: {

              emailRedirectTo:
                window.location.origin + "/",

            },

          });

        if (error) throw error;

        // 如果註冊後已建立 Session

        if (data.session) {

          handleSuccess();

        } else {

          setMessage(
            "註冊申請已提交。如收到確認電郵，請點擊連結啟用帳戶。"
          );

          setPassword("");
          setConfirmPassword("");

        }

      }

    } catch (err) {

      setError(getErrorMessage(err));

    } finally {

      setLoading(false);

    }

  }

  // =====================================
  // 忘記密碼
  // =====================================

  async function handleForgotPassword(e) {

    e.preventDefault();

    if (loading) return;

    setError("");
    setMessage("");

    const cleanEmail =
      email.trim().toLowerCase();

    if (!cleanEmail) {

      setError("請輸入你的註冊電郵地址。");
      return;

    }

    setLoading(true);

    try {

      const { error } =
        await supabase.auth.resetPasswordForEmail(
          cleanEmail,
          {
            redirectTo:
              window.location.origin + "/",
          }
        );

      if (error) throw error;

      setMessage(
        "如果此電郵已註冊，你將收到重設密碼的電郵。"
      );

    } catch (err) {

      setError(getErrorMessage(err));

    } finally {

      setLoading(false);

    }

  }

  // =====================================
  // 設定新密碼
  // =====================================

  async function handleResetPassword(e) {

    e.preventDefault();

    if (loading) return;

    setError("");
    setMessage("");

    if (password.length < 8) {

      setError("新密碼最少需要8個字元。");
      return;

    }

    if (password !== confirmPassword) {

      setError("兩次輸入的密碼不一致。");
      return;

    }

    setLoading(true);

    try {

      const { error } =
        await supabase.auth.updateUser({
          password,
        });

      if (error) throw error;

      setPassword("");
      setConfirmPassword("");

      await supabase.auth.signOut();

      setUser(null);

      setMode("login");

      setMessage(
        "密碼已成功更新，請使用新密碼登入。"
      );

      window.history.replaceState(
        {},
        "",
        window.location.pathname
      );

    } catch (err) {

      setError(getErrorMessage(err));

    } finally {

      setLoading(false);

    }

  }

  // =====================================
  // 會員登出
  // =====================================

  async function handleLogout() {

    if (loading) return;

    setLoading(true);

    setError("");
    setMessage("");

    try {

      const { error } =
        await supabase.auth.signOut();

      if (error) throw error;

      setUser(null);

      setPassword("");
      setConfirmPassword("");

      setMode("login");

      setMessage("你已成功登出。");

    } catch (err) {

      setError(getErrorMessage(err));

    } finally {

      setLoading(false);

    }

  }

  // =====================================
  // 返回網站首頁
  // =====================================

  function handleBackHome() {

    if (typeof onBackHome === "function") {

      onBackHome();

    }

  }

  // =====================================
  // 輸入框樣式
  // =====================================

  const inputStyle = {

    width: "100%",
    padding: "12px 14px",

    border: "1px solid #CBD5E1",
    borderRadius: "8px",

    fontSize: "16px",

    boxSizing: "border-box",

    backgroundColor: "#FFFFFF",
    color: "#1F2937",

  };

  // =====================================
  // 主要按鈕樣式
  // =====================================

  const buttonStyle = {

    width: "100%",

    padding: "13px",

    backgroundColor: "#24476B",
    color: "#FFFFFF",

    border: "none",
    borderRadius: "8px",

    fontSize: "16px",
    fontWeight: "600",

    cursor: loading
      ? "not-allowed"
      : "pointer",

    opacity: loading ? 0.65 : 1,

  };

  // =====================================
  // 文字連結樣式
  // =====================================

  const linkStyle = {

    border: "none",
    background: "none",

    color: "#24476B",

    cursor: "pointer",

    fontSize: "14px",

    textDecoration: "underline",

  };

  // =====================================
  // 檢查登入狀態畫面
  // =====================================

  if (checkingSession) {

    return (

      <div
        role="status"
        style={{
          minHeight: "300px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >

        <p>正在檢查登入狀態……</p>

      </div>

    );

  }

  // =====================================
  // 登入頁面
  // =====================================

  return (

    <div
      style={{

        minHeight: "70vh",

        backgroundColor: "#F8F5EF",

        display: "flex",
        alignItems: "center",
        justifyContent: "center",

        padding: "24px 16px",

        fontFamily:
          '"Noto Sans TC", "Microsoft JhengHei", sans-serif',

      }}
    >

      <section
        style={{

          width: "100%",
          maxWidth: "420px",

          backgroundColor: "#FFFFFF",

          padding: "32px 24px",

          borderRadius: "16px",

          boxShadow:
            "0 8px 30px rgba(0,0,0,0.08)",

          boxSizing: "border-box",

        }}
      >

        {/* =====================================
            登入頁面標題
        ===================================== */}

        <div
          style={{
            textAlign: "center",
            marginBottom: "28px",
          }}
        >

          <div
            style={{
              fontSize: "34px",
              color: "#C5A46D",
              marginBottom: "10px",
            }}
          >
            ✦
          </div>

          <h2
            style={{
              color: "#24476B",
              fontSize: "26px",
              margin: "0 0 8px",
            }}
          >
            詩篇365．與主同行
          </h2>

          <p
            style={{
              color: "#64748B",
              fontSize: "14px",
              margin: 0,
            }}
          >
            2027年每日靈修與生命成長記錄
          </p>

        </div>

        {/* =====================================
            錯誤訊息
        ===================================== */}

        {error && (

          <div
            role="alert"
            style={{

              backgroundColor: "#FEF2F2",
              color: "#B91C1C",

              padding: "12px",

              borderRadius: "8px",

              marginBottom: "16px",

              fontSize: "14px",

            }}
          >

            {error}

          </div>

        )}

        {/* =====================================
            成功訊息
        ===================================== */}

        {message && (

          <div
            role="status"
            style={{

              backgroundColor: "#F0FDF4",
              color: "#166534",

              padding: "12px",

              borderRadius: "8px",

              marginBottom: "16px",

              fontSize: "14px",

            }}
          >

            {message}

          </div>

        )}

        {/* =====================================
            已登入會員
        ===================================== */}

        {user && mode !== "reset" ? (

          <div
            style={{
              textAlign: "center",
            }}
          >

            <h2
              style={{
                color: "#24476B",
              }}
            >
              歡迎回來！
            </h2>

            <p
              style={{
                color: "#475569",
              }}
            >
              你已登入：
            </p>

            <p
              style={{
                fontWeight: "600",
                overflowWrap: "anywhere",
              }}
            >
              {user.email}
            </p>

            {/* 開始靈修 */}

            <button
              type="button"
              style={buttonStyle}
              onClick={handleSuccess}
            >
              📖 開始今日靈修
            </button>

            {/* 登出 */}

            <button
              type="button"
              disabled={loading}
              onClick={handleLogout}
              style={{

                ...buttonStyle,

                marginTop: "12px",

                backgroundColor: "#64748B",

              }}
            >

              {loading
                ? "處理中……"
                : "🚪 登出"}

            </button>

          </div>

        ) : (

          <>

            {/* =====================================
                表單標題
            ===================================== */}

            <h2
              style={{

                textAlign: "center",

                color: "#24476B",

                fontSize: "20px",

                marginBottom: "24px",

              }}
            >

              {mode === "login" &&
                "會員登入"}

              {mode === "register" &&
                "建立會員帳戶"}

              {mode === "forgot" &&
                "忘記密碼"}

              {mode === "reset" &&
                "設定新密碼"}

            </h2>

            {/* =====================================
                表單
            ===================================== */}

            <form
              onSubmit={

                mode === "forgot"
                  ? handleForgotPassword

                  : mode === "reset"
                  ? handleResetPassword

                  : handleSubmit

              }
            >

              {/* 電郵地址 */}

              {mode !== "reset" && (

                <div
                  style={{
                    marginBottom: "18px",
                  }}
                >

                  <label
                    htmlFor="email"
                    style={{

                      display: "block",

                      marginBottom: "8px",

                      fontWeight: "600",

                      color: "#334155",

                    }}
                  >
                    電郵地址
                  </label>

                  <input
                    id="email"
                    type="email"

                    autoComplete="email"

                    required

                    value={email}

                    onChange={(e) =>
                      setEmail(e.target.value)
                    }

                    placeholder="name@example.com"

                    style={inputStyle}
                  />

                </div>

              )}

              {/* 密碼 */}

              {mode !== "forgot" && (

                <div
                  style={{
                    marginBottom: "18px",
                  }}
                >

                  <label
                    htmlFor="password"
                    style={{

                      display: "block",

                      marginBottom: "8px",

                      fontWeight: "600",

                      color: "#334155",

                    }}
                  >

                    {mode === "reset"
                      ? "新密碼"
                      : "密碼"}

                  </label>

                  <div
                    style={{
                      position: "relative",
                    }}
                  >

                    <input
                      id="password"

                      type={
                        showPassword
                          ? "text"
                          : "password"
                      }

                      autoComplete={
                        mode === "login"
                          ? "current-password"
                          : "new-password"
                      }

                      required

                      minLength={
                        mode === "login"
                          ? undefined
                          : 8
                      }

                      value={password}

                      onChange={(e) =>
                        setPassword(e.target.value)
                      }

                      placeholder="請輸入密碼"

                      style={{
                        ...inputStyle,
                        paddingRight: "70px",
                      }}
                    />

                    <button
                      type="button"

                      onClick={() =>
                        setShowPassword(
                          !showPassword
                        )
                      }

                      style={{

                        position: "absolute",

                        right: "10px",
                        top: "50%",

                        transform:
                          "translateY(-50%)",

                        border: "none",

                        background:
                          "transparent",

                        color: "#24476B",

                        cursor: "pointer",

                      }}
                    >

                      {showPassword
                        ? "隱藏"
                        : "顯示"}

                    </button>

                  </div>

                </div>

              )}

              {/* 確認密碼 */}

              {(mode === "register" ||
                mode === "reset") && (

                <div
                  style={{
                    marginBottom: "20px",
                  }}
                >

                  <label
                    htmlFor="confirmPassword"
                    style={{

                      display: "block",

                      marginBottom: "8px",

                      fontWeight: "600",

                      color: "#334155",

                    }}
                  >
                    確認密碼
                  </label>

                  <input
                    id="confirmPassword"

                    type={
                      showPassword
                        ? "text"
                        : "password"
                    }

                    autoComplete="new-password"

                    required

                    minLength={8}

                    value={confirmPassword}

                    onChange={(e) =>
                      setConfirmPassword(
                        e.target.value
                      )
                    }

                    placeholder="再次輸入密碼"

                    style={inputStyle}
                  />

                </div>

              )}

              {/* 提交按鈕 */}

              <button
                type="submit"
                disabled={loading}
                style={buttonStyle}
              >

                {loading
                  ? "處理中……"

                  : mode === "login"
                  ? "登入"

                  : mode === "register"
                  ? "註冊"

                  : mode === "forgot"
                  ? "發送重設密碼電郵"

                  : "更新密碼"}

              </button>

            </form>

            {/* =====================================
                其他操作
            ===================================== */}

            <div
              style={{

                textAlign: "center",

                marginTop: "24px",

                display: "flex",

                flexDirection: "column",

                gap: "14px",

                alignItems: "center",

              }}
            >

              {/* 登入模式 */}

              {mode === "login" && (

                <>

                  <button
                    type="button"
                    style={linkStyle}

                    onClick={() =>
                      changeMode("forgot")
                    }
                  >
                    忘記密碼？
                  </button>

                  <div>

                    尚未成為會員？{" "}

                    <button
                      type="button"
                      style={linkStyle}

                      onClick={() =>
                        changeMode("register")
                      }
                    >
                      立即註冊
                    </button>

                  </div>

                </>

              )}

              {/* 註冊模式 */}

              {mode === "register" && (

                <div>

                  已有帳戶？{" "}

                  <button
                    type="button"
                    style={linkStyle}

                    onClick={() =>
                      changeMode("login")
                    }
                  >
                    返回登入
                  </button>

                </div>

              )}

              {/* 忘記密碼及重設密碼 */}

              {mode === "forgot" && (

                <button
                  type="button"
                  style={linkStyle}

                  onClick={() =>
                    changeMode("login")
                  }
                >
                  返回登入
                </button>

              )}

              {/* 返回首頁 */}

              <button
                type="button"

                style={{
                  ...linkStyle,
                  marginTop: "8px",
                }}

                onClick={handleBackHome}
              >
                ← 返回網站首頁
              </button>

            </div>

          </>

        )}

        {/* =====================================
            登入頁面頁尾
        ===================================== */}

        <div
          style={{

            textAlign: "center",

            marginTop: "32px",

            paddingTop: "18px",

            borderTop:
              "1px solid #E2E8F0",

            color: "#94A3B8",

            fontSize: "12px",

          }}
        >

          © 2027 詩篇365．與主同行

          <br />

          每一天，在神的話語中成長

        </div>

      </section>

    </div>

  );

}