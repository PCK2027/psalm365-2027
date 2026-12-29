function Home({ onNavigate }) {
  return (
    <>
      <section className="welcome">
        <h2>每天與主同行</h2>

        <p>願神的話語成為你每天的力量。</p>

        <p>
          透過每日閱讀詩篇、默想、禱告及個人反思，
          在2027年建立持續親近神的靈修生活。
        </p>

        <button onClick={() => onNavigate("devotion")}>
          開始今日靈修
        </button>
      </section>

      <section className="card">
        <h2>今日靈修</h2>

        <p className="date">
          2027年1月1日｜第1日
        </p>

        <h3>滋養生命的話語</h3>

        <p>閱讀經文：詩篇第1篇</p>

        <button onClick={() => onNavigate("devotion")}>
          閱讀靈修內容
        </button>
      </section>

      <section className="card">
        <h2>全年靈修日曆</h2>

        <p>365日閱讀詩篇，每天一步，與主同行。</p>

        <button onClick={() => onNavigate("calendar")}>
          查看全年日曆
        </button>
      </section>

      <section className="card">
        <h2>靈修方法</h2>

        <p>
          透過認識神、省察自己及回應實踐，
          讓神的話語進入每天的生活。
        </p>

        <button onClick={() => onNavigate("guide")}>
          查看靈修指南
        </button>
      </section>
    </>
  )
}

export default Home