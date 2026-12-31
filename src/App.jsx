import Login from './pages/Login'

import { useState } from 'react'

import Home from './pages/Home'
import Devotion from './pages/Devotion'
import Calendar from './pages/Calendar'
import Guide from './pages/Guide'

import './App.css'

function App() {

  // 目前顯示的頁面
  const [page, setPage] = useState('home')

  // 目前選擇的靈修日數
  const [selectedDay, setSelectedDay] = useState(1)

  // 切換頁面
  function navigate(newPage) {
    setPage(newPage)
    window.scrollTo(0, 0)
  }

  // 從日曆選擇靈修日期
  function selectDay(dayNumber) {
    setSelectedDay(dayNumber)
    navigate('devotion')
  }

  return (
    <div className="website">

      {/* 網站標題 */}
      <header className="header">

        <h1>
          詩篇365．與主同行
        </h1>

        <p>
          2027年每日靈修與生命成長記錄
        </p>

      </header>


      {/* 網站導覽列 */}
      <nav className="navbar" aria-label="網站主選單">

        <button
          type="button"
          onClick={() => navigate('home')}
        >
          首頁
        </button>

        <button
          type="button"
          onClick={() => navigate('devotion')}
        >
          每日靈修
        </button>

        <button
          type="button"
          onClick={() => navigate('calendar')}
        >
          靈修日曆
        </button>

        <button
          type="button"
          onClick={() => navigate('guide')}
        >
          靈修指南
        </button>

        {/* 新增會員登入按鈕 */}
        <button
          type="button"
          onClick={() => navigate('login')}
        >
          會員登入
        </button>

      </nav>


      {/* 網站主要內容 */}
      <main>

        {/* 首頁 */}
        {page === 'home' && (
          <Home onNavigate={navigate} />
        )}


        {/* 每日靈修 */}
        {page === 'devotion' && (
          <Devotion
            key={selectedDay}
            selectedDay={selectedDay}
          />
        )}


        {/* 靈修日曆 */}
        {page === 'calendar' && (
          <Calendar
            onSelectDay={selectDay}
          />
        )}


        {/* 靈修指南 */}
        {page === 'guide' && (
          <Guide />
        )}


        {/* 會員登入 */}
        {page === 'login' && (
          <Login />
        )}

      </main>


      {/* 網站頁尾 */}
      <footer>

        <p>
          詩篇365．與主同行 © 2027
        </p>

      </footer>

    </div>
  )
}

export default App