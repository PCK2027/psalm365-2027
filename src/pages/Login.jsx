import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

export default function Login() {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);
  const [user, setUser] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    supabase.auth.getUser().then(({ data, error }) => {
      if (!active) return;

      if (!error) {
        setUser(data.user);
      }

      setChecking(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (active) {
          setUser(session?.user ?? null);
        }
      }
    );

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  function changeMode(nextMode) {
    setMode(nextMode);
    setMessage("");
    setError("");
    setPassword("");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (loading) return;

    setMessage("");
    setError("");

    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail) {
      setError("請輸入電郵地址。");
      return;
    }

    if (mode !== "reset" && !password) {
      setError("請輸入密碼。");
      return;
    }

    if (mode === "register" && password.length < 8) {
      setError("密碼至少需要8個字元。");
      return;
    }

    setLoading(true);

    try {
      if (mode === "register") {
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            emailRedirectTo: window.location.origin + "/",
          },
        });

        if (error) throw error;

        if (data.session) {
          setMessage("註冊成功，你已登入。");
        } else {
          setMessage(
            "註冊要求已送出。請檢查電郵，並按確認連結完成註冊。"
          );
        }

        setPassword("");
      }

      if (mode === "login") {
        const { error } =
          await supabase.auth.signInWithPassword({
            email: cleanEmail,
            password,
          });

        if (error) throw error;

        setMessage("登入成功！");
        setPassword("");
      }

      if (mode === "reset") {
        const { error } =
          await supabase.auth.resetPasswordForEmail(
            cleanEmail,
            {
              redirectTo: window.location.origin + "/",
            }
          );

        if (error) throw error;

        setMessage(
          "如果此電郵已註冊，你將收到重設密碼電郵。"
        );
      }
    } catch (err) {
      setError(err.message || "操作失敗，請稍後再試。");
    } finally {
      setLoading(false);
    }
  }

  async function handleLogout() {
    setLoading(true);
    setError("");
    setMessage("");

    const { error } = await supabase.auth.signOut();

    if (error) {
      setError(error.message);
    } else {
      setUser(null);
      setMessage("你已安全登出。");
    }

    setLoading(false);
  }

  const styles = {
    page: {
      minHeight: "75vh",
      backgroundColor: "#F8F5EF",
      padding: "40px 16px",
      display: "flex",
      justifyContent: "center",
      alignItems: "flex-start",
    },

    card: {
      width: "100%",
      maxWidth: "420px",
      backgroundColor: "#FFFFFF",
      padding: "32px 24px",
      borderRadius: "16px",
      boxShadow: "0 8px 30px rgba(0,0,0,0.08)",
      boxSizing: "border-box",
    },

    title: {
      color: "#24476B",
      textAlign: "center",
      fontSize: "26px",
      marginBottom: "8px",
    },

    subtitle: {
      textAlign: "center",
      color: "#666666",
      marginBottom: "28px",
    },

    label: {
      display: "block",
      marginBottom: "8px",
      color: "#24476B",
      fontWeight: "600",
    },

    input: {
      width: "100%",
      padding: "12px",
      border: "1px solid #CCCCCC",
      borderRadius: "8px",
      fontSize: "16px",
      boxSizing: "border-box",
      marginBottom: "20px",
    },

    button: {
      width: "100%",
      padding: "13px",
      backgroundColor: "#24476B",
      color: "#FFFFFF",
      border: "none",
      borderRadius: "8px",
      fontSize: "16px",
      cursor: "pointer",
    },

    linkButton: {
      background: "none",
      border: "none",
      color: "#24476B",
      cursor: "pointer",
      textDecoration: "underline",
      fontSize: "14px",
      padding: "8px",
    },

    notice: {
      padding: "12px",
      borderRadius: "8px",
      marginBottom: "18px",
      lineHeight: "1.6",
    },
  };

  if (checking) {
    return (
      <main style={styles.page}>
        <p>正在檢查登入狀態……</p>
      </main>
    );
  }

  return (
    <main style={styles.page}>
      <section style={styles.card}>
        <h1 style={styles.title}>
          詩篇365．與主同行
        </h1>

        <p style={styles.subtitle}>
          2027年每日靈修與生命成長記錄
        </p>

        {message && (
          <div
            role="status"
            style={{
              ...styles.notice,
              backgroundColor: "#E8F5E9",
              color: "#256029",
            }}
          >
            {message}
          </div>
        )}

        {error && (
          <div
            role="alert"
            style={{
              ...styles.notice,
              backgroundColor: "#FDECEC",
              color: "#A12424",
            }}
          >
            {error}
          </div>
        )}

        {user ? (
          <div style={{ textAlign: "center" }}>
            <h2 style={{ color: "#24476B" }}>
              歡迎回來！
            </h2>

            <p>你已成功登入會員帳戶。</p>

            <p
              style={{
                overflowWrap: "anywhere",
                color: "#666666",
              }}
            >
              {user.email}
            </p>

            <p>
              願神的話語每天成為你腳前的燈，
              路上的光。
            </p>

            <button
              type="button"
              onClick={handleLogout}
              disabled={loading}
              style={styles.button}
            >
              {loading ? "處理中……" : "登出"}
            </button>
          </div>
        ) : (
          <>
            <h2
              style={{
                textAlign: "center",
                color: "#24476B",
                marginBottom: "24px",
              }}
            >
              {mode === "login" && "會員登入"}
              {mode === "register" && "建立會員帳戶"}
              {mode === "reset" && "忘記密碼"}
            </h2>

            <form onSubmit={handleSubmit}>
              <label
                htmlFor="login-email"
                style={styles.label}
              >
                電郵地址
              </label>

              <input
                id="login-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) =>
                  setEmail(e.target.value)
                }
                placeholder="請輸入電郵地址"
                style={styles.input}
              />

              {mode !== "reset" && (
                <>
                  <label
                    htmlFor="login-password"
                    style={styles.label}
                  >
                    密碼
                  </label>

                  <input
                    id="login-password"
                    type={
                      showPassword ? "text" : "password"
                    }
                    autoComplete={
                      mode === "register"
                        ? "new-password"
                        : "current-password"
                    }
                    required
                    minLength={
                      mode === "register" ? 8 : undefined
                    }
                    value={password}
                    onChange={(e) =>
                      setPassword(e.target.value)
                    }
                    placeholder="請輸入密碼"
                    style={{
                      ...styles.input,
                      marginBottom: "8px",
                    }}
                  />

                  <label
                    style={{
                      display: "flex",
                      gap: "8px",
                      alignItems: "center",
                      marginBottom: "20px",
                      fontSize: "14px",
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={showPassword}
                      onChange={(e) =>
                        setShowPassword(e.target.checked)
                      }
                    />
                    顯示密碼
                  </label>
                </>
              )}

              <button
                type="submit"
                disabled={loading}
                style={{
                  ...styles.button,
                  opacity: loading ? 0.6 : 1,
                }}
              >
                {loading
                  ? "處理中……"
                  : mode === "login"
                  ? "登入"
                  : mode === "register"
                  ? "註冊"
                  : "發送重設密碼電郵"}
              </button>
            </form>

            <div
              style={{
                textAlign: "center",
                marginTop: "24px",
              }}
            >
              {mode === "login" && (
                <>
                  <button
                    type="button"
                    style={styles.linkButton}
                    onClick={() =>
                      changeMode("register")
                    }
                  >
                    還未有帳戶？立即註冊
                  </button>

                  <br />

                  <button
                    type="button"
                    style={styles.linkButton}
                    onClick={() =>
                      changeMode("reset")
                    }
                  >
                    忘記密碼？
                  </button>
                </>
              )}

              {mode !== "login" && (
                <button
                  type="button"
                  style={styles.linkButton}
                  onClick={() =>
                    changeMode("login")
                  }
                >
                  返回會員登入
                </button>
              )}
            </div>
          </>
        )}

        <p
          style={{
            textAlign: "center",
            color: "#C5A46D",
            fontSize: "14px",
            marginTop: "28px",
          }}
        >
          每天親近神，讓生命在祂的話語中成長。
        </p>
      </section>
    </main>
  );
}