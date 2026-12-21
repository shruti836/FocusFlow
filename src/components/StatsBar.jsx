export default function StatsBar({ sessionsToday, focusMinutesToday, streakDays, onLogDemoSession }) {
  const hours = Math.floor(focusMinutesToday / 60);
  const remMins = focusMinutesToday % 60;
  const formattedTime = hours > 0 ? `${hours}h ${remMins}m` : `${remMins}m`;

  return (
    <section className="stats-grid" aria-label="Today's study progress">
      <div className="stat-box">
        <span className="stat-kicker">TODAY'S SESSIONS</span>
        <strong className="stat-value">{sessionsToday}</strong>
        <span className="stat-sub">Pomodoros completed</span>
      </div>

      <div className="stat-box">
        <span className="stat-kicker">TOTAL FOCUS TIME</span>
        <strong className="stat-value">{formattedTime}</strong>
        <span className="stat-sub">Logged today</span>
      </div>

      <div className="stat-box streak-box">
        <span className="stat-kicker">DAILY STREAK</span>
        <strong className="stat-value">🔥 {streakDays} {streakDays === 1 ? "day" : "days"}</strong>
        <button type="button" className="quick-test-link" onClick={onLogDemoSession}>
          + Simulate session
        </button>
      </div>
    </section>
  );
}