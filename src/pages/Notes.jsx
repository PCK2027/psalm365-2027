import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

const emptyNotes = {
  adore: "",
  admit: "",
  aspire: "",
  personal_prayer: "",
};

export default function Notes({ devotionId = 1 }) {
  const [user, setUser] = useState(null);
  const [devotion, setDevotion] = useState(null);
  const [notes, setNotes] = useState(emptyNotes);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;

    async function loadNotes() {
      setLoading(true);
      setMessage("");
      setNotes(emptyNotes);
      setDevotion(null);

      try {
        const { data: authData, error: authError } =
          await supabase.auth.getUser();

        if (authError) throw authError;

        const currentUser = authData.user;

        if (!currentUser) {
          if (active) setUser(null);
          return;
        }

        if (active) setUser(currentUser);

        const { data: devotionData, error: devotionError } =
          await supabase
            .from("devotions")
            .select(
              "id, devotion_date, day_number, scripture_reference, title_zh"
            )
            .eq("id", devotionId)
            .single();

        if (devotionError) throw devotionError;

        const { data: noteData, error: noteError } =
          await supabase
            .from("devotion_notes")
            .select("adore, admit, aspire, personal_prayer")
            .eq("user_id", currentUser.id)
            .eq("devotion_id", devotionId)
            .maybeSingle();

        if (noteError) throw noteError;

        if (!active) return;

        setDevotion(devotionData);

        if (noteData) {
          setNotes({
            adore: noteData.adore || "",
            admit: noteData.admit || "",
            aspire: noteData.aspire || "",
            personal_prayer: noteData.personal_prayer || "",
          });
        }
      } catch (error) {
        if (active) {
          setMessage("載入失敗：" + error.message);
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadNotes();

    return () => {
      active = false;
    };
  }, [devotionId]);

  function handleChange(event) {
    const { name, value } = event.target;

    setNotes((previous) => ({
      ...previous,
      [name\]: value,
    }));

    setMessage("");
  }

  async function handleSave(event) {
    event.preventDefault();

    if (!user || !devotion || saving) return;

    setSaving(true);
    setMessage("");

    const { error } = await supabase
      .from("devotion_notes")
      .upsert(
        {
          user_id: user.id,
          devotion_id: devotion.id,
          ...notes,
          updated_at: new Date().toISOString(),
        },
        {
          onConflict: "user_id,devotion_id",
        }
      );

    if (error) {
      setMessage("儲存失敗：" + error.message);
    } else {
      setMessage("✓ 靈修筆記已成功儲存");
    }

    setSaving(false);
  }

  const styles = {
    page: {
      minHeight: "100vh",
      backgroundColor: "#F8F5EF",
      padding: "24px 16px",
      fontFamily: '"Noto Sans TC", sans-serif',
      color: "#24476B",
    },
    container: {
      maxWidth: "720px",
      margin: "0 auto",
    },
    card: {
      backgroundColor: "#FFFFFF",
      borderRadius: "16px",
      padding: "24px",
      marginBottom: "20px",
      boxShadow: "0 3px 12px rgba(0,0,0,0.05)",
    },
    textarea: {
      width: "100%",
      minHeight: "110px",
      padding: "12px",
      border: "1px solid #D5D5D5",
      borderRadius: "8px",
      fontSize: "16px",
      lineHeight: "1.7",
      boxSizing: "border-box",
      resize: "vertical",
      fontFamily: "inherit",
    },
    button: {
      backgroundColor: "#24476B",
      color: "white",
      padding: "14px 28px",
      border: "none",
      borderRadius: "8px",
      fontSize: "16px",
      cursor: "pointer",
      width: "100%",
    },
  };

  if (loading) {
    return <div style={styles.page}>正在載入靈修筆記...</div>;
  }

  if (!user) {
    return (
      <div style={styles.page}>
        <div style={styles.container}>
          <h2>我的靈修筆記</h2>
          <p>請先登入會員，才可以記錄私人靈修筆記。</p>
        </div>
      </div>
    );
  }

  if (!devotion) {
    return (
      <div style={styles.page}>
        <p>{message || "找不到這一天的靈修資料。"}</p>
      </div>
    );
  }

  return (
    <main style={styles.page}>
      <div style={styles.container}>

        <header style={{ textAlign: "center", marginBottom: 30 }}>
          <h1>詩．與主同行</h1>
          <p>2027 每日靈修筆記</p>
        </header>

        <section style={styles.card}>
          <p>第 {devotion.day_number} 日</p>

          <h2>{devotion.title_zh}</h2>

          <p>
            📖 {devotion.scripture_reference}
          </p>

          <p>📅 {devotion.devotion_date}</p>
        </section>

        <form onSubmit={handleSave}>

          <section style={styles.card}>
            <h2>❤️ Adore｜讚美</h2>

            <p>
              今天的經文讓我認識神哪些屬性、
              作為或恩典，值得我讚美和感謝？
            </p>

            <textarea
              name="adore"
              value={notes.adore}
              onChange={handleChange}
              placeholder="寫下你對神的認識與讚美..."
            />
          </section>

          <section style={styles.card}>
            <h2>🙏 Admit｜認罪</h2>

            <p>
              今天的經文讓我看見自己有哪些
              軟弱、罪或需要改變的地方？
            </p>

            <textarea
              name="admit"
              value={notes.admit}
              onChange={handleChange}
              placeholder="寫下你的反省與認罪..."
            />
          </section>

          <section style={styles.card}>
            <h2>🌱 Aspire｜立志</h2>

            <p>
              今天神的話語提醒我，
              在思想、態度或行動上
              可以作出甚麼改變？
            </p>

            <textarea
              name="aspire"
              value={notes.aspire}
              onChange={handleChange}
              placeholder="寫下你希望實踐的行動..."
            />
          </section>

          <section style={styles.card}>
            <h2>✍️ 我的禱告</h2>

            <p>
              將今天的讚美、認罪及立志，
              化成你向神的個人禱告。
            </p>

            <textarea
              name="personal_prayer"
              value={notes.personal_prayer}
              onChange={handleChange}
              placeholder="親愛的天父..."
            />
          </section>

          <button
            type="submit"
            style={{
              ...styles.button,
              opacity: saving ? 0.6 : 1,
            }}
            disabled={saving}
          >
            {saving ? "正在儲存..." : "💾 儲存我的靈修筆記"}
          </button>

          <p role="status" aria-live="polite">
            {message}
          </p>

        </form>

      </div>
    </main>
  );
}