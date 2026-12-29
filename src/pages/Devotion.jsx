import { useState } from 'react'

// =====================================
// 1. 2027年日期計算
// =====================================

function getDevotionDate(dayNumber) {
  const date = new Date(
    Date.UTC(2027, 0, dayNumber)
  )

  const year = date.getUTCFullYear()
  const month = date.getUTCMonth() + 1
  const day = date.getUTCDate()

  return `${year}年${month}月${day}日`
}


// =====================================
// 2. 首三日示範靈修資料
// =====================================

const sampleDevotions = [
  {
    date: '2027年1月1日',
    title: '滋養生命的話語',
    scripture: '詩篇第1篇',
  },
  {
    date: '2027年1月2日',
    title: '不被恐懼轄制',
    scripture: '詩篇2:1-4',
  },
  {
    date: '2027年1月3日',
    title: '投靠神',
    scripture: '詩篇2:5-12',
  },
]


// =====================================
// 3. 每日靈修頁面
// =====================================

function Devotion({ selectedDay = 1 }) {

  // 確保日期介乎1至365日
  const parsedDay = Number(selectedDay)

  const initialDay = Number.isFinite(parsedDay)
    ? Math.min(365, Math.max(1, Math.trunc(parsedDay)))
    : 1

  // 當前靈修日數
  const [day, setDay] = useState(initialDay)

  // 中英文切換
  const [language, setLanguage] = useState('zh')

  // 字體大小
  const [fontSize, setFontSize] = useState(18)


  // =====================================
  // 4. 取得當日靈修資料
  // =====================================

  const devotion = sampleDevotions[day - 1] || {
    date: getDevotionDate(day),
    title: '靈修內容準備中',
    scripture: '閱讀安排尚未匯入',
  }


  // =====================================
  // 5. 日期切換
  // =====================================

  function previousDay() {
    setDay(currentDay =>
      Math.max(1, currentDay - 1)
    )
  }

  function nextDay() {
    setDay(currentDay =>
      Math.min(365, currentDay + 1)
    )
  }


  // =====================================
  // 6. 字體大小
  // =====================================

  function decreaseFontSize() {
    setFontSize(size =>
      Math.max(14, size - 2)
    )
  }

  function increaseFontSize() {
    setFontSize(size =>
      Math.min(30, size + 2)
    )
  }


  // =====================================
  // 7. 網站畫面
  // =====================================

  return (
    <>

      {/* 日期與靈修主題 */}
      <section className="card">

        <p className="date">
          {devotion.date}｜第{day}日
        </p>

        <h2>{devotion.title}</h2>

        <p>
          閱讀經文：{devotion.scripture}
        </p>

      </section>


      {/* 今日經文 */}
      <section className="card">

        <h2>今日經文</h2>

        <div className="controls">

          <button
            type="button"
            onClick={() => setLanguage('zh')}
          >
            中文
          </button>

          <button
            type="button"
            onClick={() => setLanguage('en')}
          >
            English
          </button>

          <button
            type="button"
            onClick={decreaseFontSize}
          >
            A-
          </button>

          <button
            type="button"
            onClick={increaseFontSize}
          >
            A+
          </button>

        </div>

        <p
          style={{
            fontSize: `${fontSize}px`,
            lineHeight: 1.9,
          }}
        >
          {language === 'zh'
            ? `請閱讀${devotion.scripture}。`
            : `Please read ${devotion.scripture}.`}
        </p>

        <p className="date">
          經文全文將於取得適當授權後加入。
        </p>

      </section>


      {/* 今日默想 */}
      <section className="card">

        <h2>今日默想</h2>

        <p>
          請安靜閱讀今天的經文，
          思考神透過這段經文向你說甚麼。
        </p>

        <p>
          今天我可以如何更深認識神？
        </p>

      </section>


      {/* 今日禱告 */}
      <section className="card">

        <h2>今日禱告</h2>

        <p>
          親愛的天父，求祢幫助我明白祢的話語，
          並在今天的生活中實踐。
          奉主耶穌基督的名祈求，阿們。
        </p>

      </section>


      {/* 我的靈修反思 */}
      <section className="card">

        <h2>我的靈修反思</h2>

        <label htmlFor="adore">
          ① 認識神 Adore
        </label>

        <textarea
          key={`adore-${day}`}
          id="adore"
          placeholder="今天的經文讓我對神有甚麼新的認識？我可以為甚麼讚美祂？"
        />


        <label htmlFor="admit">
          ② 省察自己 Admit
        </label>

        <textarea
          key={`admit-${day}`}
          id="admit"
          placeholder="今天的經文指出我生命中哪些地方需要悔改、調整或成長？"
        />


        <label htmlFor="aspire">
          ③ 回應實踐 Aspire
        </label>

        <textarea
          key={`aspire-${day}`}
          id="aspire"
          placeholder="今天我可以如何將神的話語實踐在生活中？"
        />


        <p className="date">
          個人筆記儲存功能將於連接 Supabase 後啟用。
          目前輸入的內容不會永久保存。
        </p>

      </section>


      {/* 上一日、下一日 */}
      <section className="card">

        <div className="controls">

          <button
            type="button"
            disabled={day <= 1}
            onClick={previousDay}
          >
            ← 上一日
          </button>

          <button
            type="button"
            disabled={day >= 365}
            onClick={nextDay}
          >
            下一日 →
          </button>

        </div>

      </section>

    </>
  )
}

export default Devotion