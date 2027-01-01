import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

const YEAR = 2027;
const START = "2027-01-01";
const END = "2027-12-31";

const EMPTY_NOTES = {
  adore: "",
  admit: "",
  aspire: "",
  personal_prayer: "",
};

function hongKongToday() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Hong_Kong",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function initialDate() {
  const today = hongKongToday();

  if (today < START) return START;
  if (today > END) return END;

  return today;
}

function changeDate(date, offset) {
  const value = new Date(`${date}T00:00:00Z`);

  value.setUTCDate(value.getUTCDate() + offset);

  return value.toISOString().slice(0, 10);
}

function formatDate(date) {
  return new Intl.DateTimeFormat("zh-HK", {
    timeZone: "UTC",
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "long",
  }).format(new Date(`${date}T00:00:00Z`));
}

function ContentSection({ title, content }) {
  if (!content) return null;

  return (
    <section className="devotion-section">
      <h3>{title}</h3>
      <p style={{ whiteSpace: "pre-wrap" }}>
        {content}
      </p>
    </section>
  );
}

export default function Devotion() {
  const [date, setDate] = useState(initialDate);
  const [devotion, setDevotion] = useState(null);

  const [user, setUser] = useState(null);

  const [notes, setNotes] = useState(EMPTY_NOTES);

  const [completed, setCompleted] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const today = hongKongToday();

  const dayNumber = Math.round(
    (
      Date.parse(`${date}T00:00:00Z`) -
      Date.parse(`${START}T00:00:00Z`)
    ) / 86400000
  ) + 1;

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null);
      }
    );

    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    let active = true;

    async function loadDevotion() {
      setLoading(true);
      setMessage("");
      setDevotion(null);
      setNotes(EMPTY_NOTES);
      setCompleted(false);

      const { data, error } = await supabase
        .from("devotions")
        .select("*")
        .eq("devotion_date", date)
        .eq("status", "published")
        .maybeSingle();

      if (!active) return;

      if (error) {
        setMessage("讀取靈修資料失敗：" + error.message);
        setLoading(false);
        return;
      }

      setDevotion(data);

      if (data && user) {
        const [noteResult, progressResult] =
          await Promise.all([
            supabase
              .from("devotion_notes")
              .select("*")
              .eq("user_id", user.id)
              .eq("devotion_id", data.id)
              .maybeSingle(),

            supabase
              .from("devotion_progress")
              .select("devotion_id")
              .eq("user_id", user.id)
              .eq("devotion_id", data.id)
              .maybeSingle(),
          ]);

        if (!active) return;

        if (noteResult.error || progressResult.error) {
          setMessage("讀取私人記錄時發生錯誤。");
        } else {
          if (noteResult.data) {
            setNotes({
              adore: noteResult.data.adore ?? "",
              admit: noteResult.data.admit ?? "",
              aspire: noteResult.data.aspire ?? "",
              personal_prayer:
                noteResult.data.personal_prayer ?? "",
            });
          }

          setCompleted(Boolean(progressResult.data));
        }
      }

      if (active) setLoading(false);
    }

    loadDevotion();

    return () => {
      active = false;
    };
  }, [date, user?.id]);

  function updateNote(field, value) {
    setNotes((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  async function saveNotes() {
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

    setMessage(
      error
        ? "儲存失敗：" + error.message
        : "你的靈修筆記已成功儲存。"
    );

    setSaving(false);
  }

  async function toggleCompleted() {
    if (!user || !devotion || saving) return;

    setSaving(true);
    setMessage("");

    let error;

    if (completed) {
      const result = await supabase
        .from("devotion_progress")
        .delete()
        .eq("user_id", user.id)
        .eq("devotion_id", devotion.id);

      error = result.error;
    } else {
      const result = await supabase
        .from("devotion_progress")
        .upsert(
          {
            user_id: user.id,
            devotion_id: devotion.id,
          },
          {
            onConflict: "user_id,devotion_id",
          }
        );

      error = result.error;
    }

    if (error) {
      setMessage("更新進度失敗：" + error.message);
    } else {
      setCompleted(!completed);
      setMessage(
        completed
          ? "已取消完成記錄。"
          : "恭喜！今天的靈修已完成。"
      );
    }

    setSaving(false);
  }

  const styles = {
    page: {
      backgroundColor: "#F8F5EF",
      minHeight: "100vh",
      padding: "24px 16px",
      fontFamily: '"Noto Sans TC", sans-serif',
      color: "#24476B",
    },

    container: {
      maxWidth: "800px",
      margin: "0 auto",
    },

    card: {
      backgroundColor: "#FFFFFF",
      borderRadius: "16px",
      padding: "24px",
      marginBottom: "20px",
      boxShadow: "0 3px 12px rgba(0,0,0,0.05)",
    },

    title: {
      fontSize: "28px",
      textAlign: "center",
      marginBottom: "8px",
    },

    subtitle: {
      textAlign: "center",
      color: "#8B795C",
    },

    button: {
      backgroundColor: "#24476B",
      color: "#FFFFFF",
      border: "none",
      padding: "12px 18px",
      borderRadius: "8px",
      cursor: "pointer",
    },

    textarea: {
      width: "100%",
      minHeight: "110px",
      padding: "12px",
      borderRadius: "8px",
      border: "1px solid #DDD",
      marginTop: "8px",
      marginBottom: "20px",
      boxSizing: "border-box",
      fontFamily: "inherit",
      fontSize: "16px",
    },

    navigation: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      flexWrap: "wrap",
      gap: "12px",
      marginBottom: "20px",
    },
  };

  return (
    <main style={styles.page}>
      <div style={styles.container}>

     

        <section style={styles.card}>
         

           <h2>{formatDate(date)}</h2>

          <p>第 {dayNumber} 日 / 365 日</p>

          {date === today && (
            <p>今天的靈修</p>
          )}

          <div style={styles.navigation}>
            <button
              type="button"
              style={styles.button}
              disabled={date <= START}
              onClick={() =>
                setDate(changeDate(date, -1))
              }
            >
              ← 上一日
            </button>

            <input
              type="date"
              min={START}
              max={END}
              value={date}
              aria-label="選擇靈修日期"
              onChange={(event) => {
                const selected = event.target.value;

                if (
                  selected >= START &&
                  selected <= END
                ) {
                  setDate(selected);
                }
              }}
            />

            <button
              type="button"
              style={styles.button}
              disabled={date >= END}
              onClick={() =>
                setDate(changeDate(date, 1))
              }
            >
              下一日 →
            </button>
          </div>
        </section>

        {loading ? (
          <section style={styles.card}>
            <p>正在載入靈修資料……</p>
          </section>
        ) : !devotion ? (
          <section style={styles.card}>
            <h2>靈修內容尚未發佈</h2>
            <p>
              這一天的靈修資料尚未開放，
              請選擇其他日期。
            </p>
          </section>
        ) : (
          <>
            <article style={styles.card}>
              <p
                style={{
                  color: "#C5A46D",
                  fontWeight: "bold",
                }}
              >
                第 {devotion.day_number} 日
              </p>

              <h2>{devotion.title_zh}</h2>

              {devotion.title_en && (
                <p>{devotion.title_en}</p>
              )}

              <h3>
                今日經文：
                {devotion.scripture_reference}
              </h3>

              <ContentSection
                title="📖經文閱讀"
                content={devotion.scripture_zh}
              />

              <ContentSection
                title="Scripture"
                content={devotion.scripture_en}
              />

              

              <ContentSection
                title="📚今日默想"
                content={devotion.meditation_zh}
              />

              <ContentSection
                title="Meditation"
                content={devotion.meditation_en}
              />

              <ContentSection
                title="✨禱告引導"
                content={devotion.prayer_zh}
              />

              <ContentSection
                title="Prayer"
                content={devotion.prayer_en}
              />
            </article>

            <section style={styles.card}>
              <h2>✍️ 我的靈修反思</h2>

              <p>
                閱讀經文、默想和禱告後， 請記錄今天從神話語中的領受。
              </p>

              {!user && (
                <p>
                  請先登入會員帳戶，
                  才能儲存私人靈修筆記。
                </p>
              )}

              <label htmlFor="adore">
                <strong>
                  ① Adore｜讚美與感恩
                </strong>
              </label>

              <p>
                今天的經文讓我認識神哪些屬性？
                我可以為甚麼讚美或感謝祂？
              </p>

              <textarea
                id="adore"
                style={styles.textarea}
                value={notes.adore}
                disabled={!user}
                onChange={(event) =>
                  updateNote(
                    "adore",
                    event.target.value
                  )
                }
              />

              <label htmlFor="admit">
                <strong>
                 ② Admit｜認罪與反省
                </strong>
              </label>

              <p>
                今天的經文讓我看見自己哪些
                軟弱、罪或需要改變的地方？
              </p>

              <textarea
                id="admit"
                style={styles.textarea}
                value={notes.admit}
                disabled={!user}
                onChange={(event) =>
                  updateNote(
                    "admit",
                    event.target.value
                  )
                }
              />

              <label htmlFor="aspire">
                <strong>
                 ③ Aspire｜立志與實踐
                </strong>
              </label>

              <p>
                神今天提醒我如何生活？
                我可以採取甚麼具體行動？
              </p>

              <textarea
                id="aspire"
                style={styles.textarea}
                value={notes.aspire}
                disabled={!user}
                onChange={(event) =>
                  updateNote(
                    "aspire",
                    event.target.value
                  )
                }
              />

              <label htmlFor="personalPrayer">
                <strong>我的禱告🙏</strong>
              </label>

              <textarea
                id="personalPrayer"
                style={styles.textarea}
                value={notes.personal_prayer}
                disabled={!user}
                onChange={(event) =>
                  updateNote(
                    "personal_prayer",
                    event.target.value
                  )
                }
              />

              {user && (
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: "12px",
                  }}
                >
                  <button
                    type="button"
                    style={styles.button}
                    disabled={saving}
                    onClick={saveNotes}
                  >
                    {saving
                      ? "處理中……"
                      : "儲存靈修筆記"}
                  </button>

                  <button
                    type="button"
                    style={{
                      ...styles.button,
                      backgroundColor: completed
                        ? "#C5A46D"
                        : "#477A63",
                    }}
                    disabled={saving}
                    onClick={toggleCompleted}
                  >
                    {completed
                      ? "✓ 已完成（點擊取消）"                      : "✓ 標記完成靈修"}
                  </button>
                </div>
              )}
            </section>
          </>
        )}

        {message && (
          <p role="status" aria-live="polite">
            {message}
          </p>
        )}

        <footer
          style={{
            textAlign: "center",
            padding: "24px",
            color: "#fff991",
          }}
        >
        </footer>

      </div>
    </main>
  );
}