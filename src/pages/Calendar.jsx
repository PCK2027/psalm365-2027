import { useState } from 'react'

function Calendar({ onSelectDay }) {
  const [month, setMonth] = useState(0)

  const year = 2027

  const firstDay = new Date(year, month, 1).getDay()

  const daysInMonth =
    new Date(year, month + 1, 0).getDate()

  const weekDays = [
    '日', '一', '二', '三', '四', '五', '六'
  ]

  function selectDate(date) {
    const selected = new Date(year, month, date)

    const start = new Date(year, 0, 1)

    const dayNumber =
      Math.round(
        (selected - start) / 86400000
      ) + 1

    onSelectDay(dayNumber)
  }

  return (
    <section className="card">
      <h2>2027年全年靈修日曆</h2>

      <div className="calendar-header">
        <button
          disabled={month === 0}
          onClick={() => setMonth(month - 1)}
        >
          上個月
        </button>

        <h3>{year}年{month + 1}月</h3>

        <button
          disabled={month === 11}
          onClick={() => setMonth(month + 1)}
        >
          下個月
        </button>
      </div>

      <div className="calendar-grid">
        {weekDays.map(day => (
          <div className="weekday" key={day}>
            {day}
          </div>
        ))}

        {Array.from({ length: firstDay }).map((_, i) => (
          <div key={`empty-${i}`} />
        ))}

        {Array.from(
          { length: daysInMonth },
          (_, i) => (
            <button
              className="calendar-day"
              key={i + 1}
              onClick={() => selectDate(i + 1)}
            >
              {i + 1}
            </button>
          )
        )}
      </div>

      <p className="date">
        點擊日期，即可查看當日靈修。
      </p>

      <p>
        完成狀態將於連接會員資料庫後顯示。
      </p>
    </section>
  )
}

export default Calendar