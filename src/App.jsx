import { useState } from 'react'

import Home from './pages/Home'
import Devotion from './pages/Devotion'
import Calendar from './pages/Calendar'
import Guide from './pages/Guide'

import './App.css'

function App() {
  const [page, setPage] = useState('home')
  const [selectedDay, setSelectedDay] = useState(1)

  function navigate(newPage) {
    setPage(newPage)
    window.scrollTo(0, 0)
  }

  function selectDay(dayNumber) {
    setSelectedDay(dayNumber)
    navigate('devotion')
  }

  return (
    <div className="website">
      <header className="header">
        <h1>詩篇365．與主同行</h1>
        <p>2027年每日靈修與生命成長記錄</p>
      </header>

      <nav className="navbar">
        <button onClick={() => navigate('home')}>
          首頁
        </button>

        <button onClick={() => navigate('devotion')}>
          每日靈修
        </button>

        <button onClick={() => navigate('calendar')}>
          靈修日曆
        </button>

        <button onClick={() => navigate('guide')}>
          靈修指南
        </button>
      </nav>

      <main>
        {page === 'home' && (
          <Home onNavigate={navigate} />
        )}

        {page === 'devotion' && (
          <Devotion
            key={selectedDay}
            selectedDay={selectedDay}
          />
        )}

        {page === 'calendar' && (
          <Calendar onSelectDay={selectDay} />
        )}

        {page === 'guide' && (
          <Guide />
        )}
      </main>

      <footer>
        <p>詩篇365．與主同行 © 2027</p>
      </footer>
    </div>
  )
}

export default App