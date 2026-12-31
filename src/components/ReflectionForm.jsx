import { useEffect, useRef, useState } from "react";
import { supabase } from "../lib/supabase";

// =====================================
// 1. 空白反思資料
// =====================================

const EMPTY_NOTE = {
  adore: "",
  admit: "",
  aspire: "",
  personal_prayer: "",
};

// =====================================
// 2. 四方面靈修反思
// =====================================

const FIELDS = [
  {
    key: "adore",
    title: "① Adore｜讚美與感恩",
    question:
      "今天的經文讓我認識神甚麼屬性？我可以為甚麼讚美和感恩？",
    placeholder: "寫下你對神的讚美與感恩……",
  },
  {
    key: "admit",
    title: "② Admit｜認罪與反省",
    question:
      "今天的經文讓我看見自己甚麼軟弱、罪或需要改變的地方？",
    placeholder: "寫下你的反省與認罪……",
  },
  {
    key: "aspire",
    title: "③ Aspire｜立志與實踐",
    question:
      "今天我可以如何回應神的話語？有甚麼具體行動？",
    placeholder: "寫下你的立志與實踐……",
  },
  {
    key: "personal_prayer",
    title: "④ Personal Prayer｜個人禱告",
    question:
      "如何將今天的領受、反省和立志化為向神的禱告？",
    placeholder: "親愛的天父……",
  },
];

// =====================================
// 3. 日期驗證
// =====================================

function validDate(value) {
  if (
    typeof value !== "string" ||
    !/^2027-\d{2}-\d{2}$/.test(value)
  ) {
    return false;
  }

  const date = new Date(`${value}T00:00:00Z`);

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
}

// =====================================
// 4. 反思內容比較
// =====================================

function sameNote(first, second) {
  return FIELDS.every(
    (field) =>
      first[field.key] === second[field.key]
  );
}

// =====================================
// 5. ReflectionForm 主組件
// =====================================

export default function ReflectionForm({
  devotionDate,
}) {
  const [user, setUser] = useState(null);
  const [devotionId, setDevotionId] = useState(null);

  const [note, setNote] = useState({
    ...EMPTY_NOTE,
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [dirty, setDirty] = useState(false);
  const [hasSavedNote, setHasSavedNote] =
    useState(false);

  const [authVersion, setAuthVersion] =
    useState(0);

  const [reloadVersion, setReloadVersion] =
    useState(0);

  // =====================================
  // 6. Refs
  // =====================================

  const requestId = useRef(0);

  const noteRef = useRef({
    ...EMPTY_NOTE,
  });

  const savedNoteRef = useRef({
    ...EMPTY_NOTE,
  });

  const dirtyRef = useRef(false);
  const savingRef = useRef(false);

  const contextRef = useRef({
    date: devotionDate,
    userId: null,
  });

  // =====================================
  // 7. 監聽會員登入及登出
  // =====================================

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(
      (event) => {
        if (
          event === "SIGNED_IN" ||
          event === "SIGNED_OUT" ||
          event === "USER_UPDATED"
        ) {
          setAuthVersion((value) => value + 1);
        }
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // =====================================
  // 8. 離開網頁前提醒
  // =====================================

  useEffect(() => {
    function beforeUnload(event) {
      if (
        dirtyRef.current ||
        savingRef.current
      ) {
        event.preventDefault();
        event.returnValue = "";
      }
    }

    window.addEventListener(
      "beforeunload",
      beforeUnload
    );

    return () => {
      window.removeEventListener(
        "beforeunload",
        beforeUnload
      );
    };
  }, []);

  // =====================================
  // 9. 讀取會員及每日筆記
  // =====================================

  useEffect(() => {
    let cancelled = false;

    const currentRequest = ++requestId.current;

    async function loadNote() {
      setLoading(true);
      setError("");
      setMessage("");

      setUser(null);
      setDevotionId(null);
      setHasSavedNote(false);

      const empty = { ...EMPTY_NOTE };

      setNote(empty);
      noteRef.current = empty;
      savedNoteRef.current = empty;

      setDirty(false);
      dirtyRef.current = false;

      contextRef.current = {
        date: devotionDate,
        userId: null,
      };

      function isCurrent() {
        return (
          !cancelled &&
          currentRequest === requestId.current
        );
      }

      try {
        if (!validDate(devotionDate)) {
          throw new Error(
            "靈修日期不正確，請重新選擇日期。"
          );
        }

        // 取得目前登入會員
        const {
          data: { user: currentUser },
          error: authError,
        } = await supabase.auth.getUser();

        if (!isCurrent()) return;

        if (authError) {
          throw authError;
        }

        setUser(currentUser);

        contextRef.current = {
          date: devotionDate,
          userId: currentUser?.id ?? null,
        };

        if (!currentUser) {
          return;
        }

        // 查詢當日已發佈靈修
        const {
          data: devotion,
          error: devotionError,
        } = await supabase
          .from("devotions")
          .select("id")
          .eq("devotion_date", devotionDate)
          .eq("status", "published")
          .maybeSingle();

        if (!isCurrent()) return;

        if (devotionError) {
          throw devotionError;
        }

        if (!devotion) {
          throw new Error(
            "此日期尚未有已發佈的靈修資料。"
          );
        }

        setDevotionId(devotion.id);

        // 讀取會員自己的反思
        const {
          data: existingNote,
          error: noteError,
        } = await supabase
          .from("devotion_notes")
          .select(
            "adore, admit, aspire, personal_prayer"
          )
          .eq("user_id", currentUser.id)
          .eq("devotion_id", devotion.id)
          .maybeSingle();

        if (!isCurrent()) return;

        if (noteError) {
          throw noteError;
        }

        if (existingNote) {
          const loaded = {
            adore: existingNote.adore ?? "",
            admit: existingNote.admit ?? "",
            aspire: existingNote.aspire ?? "",
            personal_prayer:
              existingNote.personal_prayer ?? "",
          };

          setNote(loaded);
          noteRef.current = loaded;
          savedNoteRef.current = { ...loaded };

          setHasSavedNote(true);
        }
      } catch (err) {
        if (!isCurrent()) return;

        console.error(
          "讀取靈修反思失敗：",
          err
        );

        setError(
          err.message ||
            "無法讀取靈修反思，請稍後再試。"
        );
      } finally {
        if (isCurrent()) {
          setLoading(false);
        }
      }
    }

    loadNote();

    return () => {
      cancelled = true;
      requestId.current += 1;
    };
  }, [
    devotionDate,
    authVersion,
    reloadVersion,
  ]);

  // =====================================
  // 10. 更新反思內容
  // =====================================

  function handleChange(event) {
    const { name, value } = event.target;

    if (
      !FIELDS.some(
        (field) => field.key === name
      )
    ) {
      return;
    }

    const updated = {
      ...noteRef.current,
      [name]: value,
    };

    noteRef.current = updated;
    setNote(updated);

    const changed = !sameNote(
      updated,
      savedNoteRef.current
    );

    dirtyRef.current = changed;
    setDirty(changed);

    setMessage("");
  }

  // =====================================
  // 11. 儲存會員反思
  // =====================================

  async function handleSave(event) {
    event.preventDefault();

    if (
      savingRef.current ||
      loading ||
      error ||
      !user ||
      !devotionId
    ) {
      return;
    }

    const hasContent = FIELDS.some(
      (field) =>
        noteRef.current[field.key]
          .trim() !== ""
    );

    if (!hasContent) {
      setMessage(
        "請至少填寫一項靈修反思。"
      );
      return;
    }

    savingRef.current = true;
    setSaving(true);
    setMessage("");

    const currentRequest = requestId.current;

    const savingContext = {
      date: devotionDate,
      userId: user.id,
      devotionId,
    };

    const noteToSave = {
      ...noteRef.current,
    };

    function isSameContext() {
      return (
        currentRequest === requestId.current &&
        contextRef.current.date ===
          savingContext.date &&
        contextRef.current.userId ===
          savingContext.userId
      );
    }

    try {
      // 儲存前確認會員身份
      const {
        data: { user: currentUser },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) {
        throw authError;
      }

      if (
        !currentUser ||
        currentUser.id !== savingContext.userId
      ) {
        throw new Error(
          "會員登入狀態已改變，請重新登入。"
        );
      }

      if (!isSameContext()) {
        throw new Error(
          "靈修日期或會員狀態已改變，請重新確認。"
        );
      }

      const payload = {
        user_id: currentUser.id,
        devotion_id:
          savingContext.devotionId,
        ...noteToSave,
        updated_at: new Date().toISOString(),
      };

      // 新增或更新同一天筆記
      const { error: saveError } =
        await supabase
          .from("devotion_notes")
          .upsert(payload, {
            onConflict:
              "user_id,devotion_id",
          });

      if (saveError) {
        throw saveError;
      }

      if (!isSameContext()) {
        return;
      }

      savedNoteRef.current = noteToSave;

      setHasSavedNote(true);

      const unchanged = sameNote(
        noteRef.current,
        noteToSave
      );

      dirtyRef.current = !unchanged;
      setDirty(!unchanged);

      if (unchanged) {
        setMessage(
          "✅ 你的靈修反思已成功儲存！"
        );
      } else {
        setMessage(
          "✅ 已儲存提交時的內容，但仍有新的修改尚未儲存。"
        );
      }
    } catch (err) {
      console.error(
        "儲存靈修反思失敗：",
        err
      );

      if (isSameContext()) {
        setMessage(
          `❌ 儲存失敗：${
            err.message || "請稍後再試。"
          }`
        );
      }
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }

  // =====================================
  // 12. 重新讀取
  // =====================================

  function handleReload() {
    if (
      savingRef.current ||
      loading
    ) {
      return;
    }

    if (
      dirtyRef.current &&
      !window.confirm(
        "重新讀取會捨棄尚未儲存的修改，確定繼續嗎？"
      )
    ) {
      return;
    }

    setReloadVersion(
      (value) => value + 1
    );
  }

  // =====================================
  // 13. 共用標題
  // =====================================

  const heading = (
    <h2 style={styles.heading}>
      📝 我的靈修反思
    </h2>
  );

  // =====================================
  // 14. 正在讀取
  // =====================================

  if (loading) {
    return (
      <section style={styles.container}>
        {heading}

        <p role="status">
          正在讀取反思資料……
        </p>
      </section>
    );
  }

  // ====================================
  // 15. 讀取失敗
  // =====================================

  if (error) {
    return (
      <section style={styles.container}>
        {heading}

        <p
          role="alert"
          style={styles.error}
        >
          ⚠️ {error}
        </p>

        <button
          type="button"
          onClick={handleReload}
          style={styles.secondaryButton}
        >
          重新讀取
        </button>
      </section>
    );
  }

  // =====================================
  // 16. 未登入會員
  // =====================================

  if (!user) {
    return (
      <section style={styles.container}>
        {heading}

        <p style={styles.description}>
          請先登入會員，便可以記錄及保存
          你的私人靈修反思。
        </p>

        <p style={styles.privacy}>
          🔒 你的私人筆記只供你的會員帳戶存取。
        </p>
      </section>
    );
  }

  // =====================================
  // 17. 正式反思表單
  // =====================================

  return (
    <section style={styles.container}>
      {heading}

      <p style={styles.description}>
        安靜在神面前，透過讚美、反省、
        立志及禱告，回應今天的經文。
      </p>

      <p style={styles.date}>
        靈修日期：{devotionDate}
      </p>

      <p style={styles.privacy}>
        🔒 這是你的私人靈修記錄。
        其他一般會員不能查看。
      </p>

      {hasSavedNote && !dirty && (
        <p style={styles.saved}>
          ✓ 已載入儲存記錄
        </p>
      )}

      {dirty && (
        <p style={styles.unsaved}>
          ● 你有尚未儲存的修改
        </p>
      )}

      <form onSubmit={handleSave}>
        {FIELDS.map((field) => (
          <div
            key={field.key}
            style={styles.field}
          >
            <label
              htmlFor={`reflection-${field.key}`}
              style={styles.label}
            >
              {field.title}
            </label>

            <p style={styles.question}>
              {field.question}
            </p>

            <textarea
              id={`reflection-${field.key}`}
              name={field.key}
              value={note[field.key]}
              onChange={handleChange}
              placeholder={field.placeholder}
              rows={5}
              disabled={saving}
              style={styles.textarea}
            />
          </div>
        ))}

        <button
          type="submit"
          disabled={
            saving ||
            !devotionId ||
            !dirty
          }
          style={{
            ...styles.button,
            opacity:
              saving ||
              !devotionId ||
              !dirty
                ? 0.6
                : 1,
          }}
        >
          {saving
            ? "正在儲存……"
            : "💾 儲存我的反思"}
        </button>

        {message && (
          <p
            role="status"
            aria-live="polite"
            style={styles.message}
          >
            {message}
          </p>
        )}
      </form>

      <button
        type="button"
        onClick={handleReload}
        disabled={saving}
        style={styles.secondaryButton}
      >
        ↻ 重新讀取已儲存反思
      </button>
    </section>
  );
}

// =====================================
// 18. 網站樣式
// =====================================

const styles = {
  container: {
    maxWidth: "760px",
    margin: "32px auto",
    padding: "24px",
    backgroundColor: "#F8F5EF",
    border: "1px solid #E5DCCB",
    borderRadius: "16px",
    boxSizing: "border-box",
  },

  heading: {
    color: "#24476B",
    fontSize: "1.5rem",
    marginBottom: "12px",
  },

  description: {
    color: "#555",
    lineHeight: 1.8,
  },

  date: {
    color: "#24476B",
    fontWeight: "bold",
  },

  privacy: {
    backgroundColor: "#EAF1F5",
    color: "#24476B",
    padding: "12px",
    borderRadius: "8px",
    lineHeight: 1.7,
  },

  saved: {
    color: "#287A45",
    fontWeight: "bold",
  },

  unsaved: {
    color: "#9A5B00",
    fontWeight: "bold",
  },

  error: {
    color: "#A12622",
    lineHeight: 1.7,
  },

  field: {
    marginTop: "28px",
  },

  label: {
    display: "block",
    color: "#24476B",
    fontSize: "1.1rem",
    fontWeight: "bold",
    marginBottom: "8px",
  },

  question: {
    color: "#555",
    lineHeight: 1.7,
    marginBottom: "10px",
  },

  textarea: {
    width: "100%",
    boxSizing: "border-box",
    padding: "14px",
    borderRadius: "10px",
    border: "1px solid #C5A46D",
    backgroundColor: "#FFFFFF",
    color: "#222",
    fontSize: "1rem",
    lineHeight: 1.7,
    resize: "vertical",
    fontFamily: "inherit",
  },

  button: {
    display: "block",
    width: "100%",
    marginTop: "30px",
    padding: "15px",
    backgroundColor: "#24476B",
    color: "#FFFFFF",
    border: "none",
    borderRadius: "10px",
    fontSize: "1rem",
    fontWeight: "bold",
    cursor: "pointer",
  },

  secondaryButton: {
    display: "block",
    width: "100%",
    marginTop: "16px",
    padding: "12px",
    backgroundColor: "#FFFFFF",
    color: "#24476B",
    border: "1px solid #C5A46D",
    borderRadius: "10px",
    fontSize: "1rem",
    cursor: "pointer",
  },

  message: {
    marginTop: "16px",
    lineHeight: 1.7,
    overflowWrap: "anywhere",
  },
};