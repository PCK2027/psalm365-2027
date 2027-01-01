// src/pages/Home.jsx

export default function Home() {
  const previewDate = "2027-01-01";

  const handlePreview = () => {
    const url = new URL(window.location.href);

    // 設定預覽日期
    url.searchParams.set("date", previewDate);
    url.searchParams.set("preview", "1");

    // 開啟每日靈修頁面
    window.location.href = `/devotion/${previewDate}?preview=1`;
  };

  return (
    <main
      style={{
        maxWidth: "900px",
        margin: "0 auto",
        padding: "24px 16px",
        fontFamily: '"Noto Sans TC", sans-serif',
      }}
    >
      {/* 網站歡迎區 */}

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
          為甚麼每天閱讀詩篇？

        </h1>

        <p
          style={{
            color: "#555555",
            fontSize: "18px",
            lineHeight: 1.8,
          }}
        >
          當我們不知道如何禱告時，詩篇提供了合適的言語。 當我們感到喜樂時，詩篇教導我們讚美。 當我們經歷痛苦時，詩篇容許我們哀哭。 當我們犯罪時，詩篇引導我們悔改。 當我們迷惘時，詩篇幫助我們重新信靠神。 因此，詩篇本身就是上帝賜給我們的靈修書。
        </p>

      </section>

      {/* 2027年1月1日預覽區 */}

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
        <p
          style={{
            color: "#555555",
            lineHeight: 1.9,
            marginTop: "20px",
          }}
        >
          《詩篇》原本是古代以色列人在敬拜中使用的詩歌集。上帝的子民透過歌唱、誦讀和禱告，讓上帝的話深深進入思想和心靈。早期基督徒同樣使用詩篇敬拜和禱告。歷代教會亦十分重視詩篇在信徒屬靈生命中的地位。

馬丁路德曾稱詩篇為一本「袖珍聖經」，因為詩篇包含了創造、救恩歷史、神的屬性、人的本性、罪與救贖等重要的信仰真理。然而，詩篇的價值並不只在於提供神學知識。詩篇與其他聖經書卷一樣，是上帝所默示的話語；但它有一個特別之處：詩篇不只是讓我們認識神，更教導我們如何向上帝說話。
        </p>

      </section>

      {/* 靈修方法介紹 */}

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
         閱讀《詩篇》更像一條引導進入禱告的道路，讓禱告引導我們反思：
        </h2>

        <p style={{ lineHeight: 1.9 }}>
          今天正在面對的困難；
內心真實的感受；
對上帝的感謝；
需要承認的過犯；
希望上帝幫助的事情；
對家人、朋友及其他人的代求。
最後奉主耶穌基督的名禱告（約14:13）。
不要讓文中的禱告取代自己的禱告，而要讓它幫助你向上帝說出自己的心聲。
        </p>

      </section>
    </main>
  );
}