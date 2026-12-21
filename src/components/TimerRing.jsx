import { useState } from "react";

const BREAK_IDEAS = [
  { icon: "🚶‍♀️", title: "10-Min Walk", text: "Step away from your desk and walk around your room or balcony." },
  { icon: "🧘‍♀️", title: "Shoulder & Neck Stretch", text: "10 slow neck rolls, 15 shoulder shrugs, and stretch your arms behind your back." },
  { icon: "👀", title: "20-20-20 Eye Break", text: "Look at something 20+ feet away out a window for 2 minutes and drink water." },
  { icon: "🙆‍♀️", title: "Posture Reset", text: "Do 20 calf raises, 10 torso twists, and touch your toes for 30 seconds." },
  { icon: "🌬️", title: "Box Breathing", text: "Inhale 4s, hold 4s, exhale 4s, hold 4s for a couple minutes to reset." },
  { icon: "⚡", title: "Quick Desk Movement", text: "15 bodyweight squats and 60 seconds of light marching in place." },
];

export default function TimerRing({
  mode,
  secondsLeft,
  totalSeconds,
  isRunning,
  onToggleRun,
  onReset,
  onSwitchMode,
}) {
  const [ideaIndex, setIdeaIndex] = useState(0);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");

  // SVG circle math
  const radius = 112;
  const circumference = 2 * Math.PI * radius;
  const ratio = totalSeconds > 0 ? secondsLeft / totalSeconds : 0;
  const dashOffset = circumference * (1 - ratio);

  const isFocus = mode === "focus";
  const idea = BREAK_IDEAS[ideaIndex];

  return (
    <section className={`timer-card ${isFocus ? "mode-focus" : "mode-break"}`}>
      <div className="mode-pills">
        <button
          type="button"
          className={`mode-tab ${isFocus ? "active" : ""}`}
          onClick={() => onSwitchMode("focus")}
        >
          Deep Focus
        </button>
        <button
          type="button"
          className={`mode-tab ${!isFocus ? "active" : ""}`}
          onClick={() => onSwitchMode("break")}
        >
          Recharge Break
        </button>
      </div>

      <div className="ring-wrapper">
        <svg className="progress-ring" width="260" height="260" viewBox="0 0 260 260">
          <circle className="ring-track" cx="130" cy="130" r={radius} />
          <circle
            className="ring-fill"
            cx="130"
            cy="130"
            r={radius}
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
          />
        </svg>
        <div className="ring-center">
          <span className="session-label">
            {isFocus ? "STAY LOCKED IN" : "MOVE & REFRESH"}
          </span>
          <div className="time-readout">
            {mins}:{secs}
          </div>
          <span className="status-dot">
            {isRunning ? "● Running" : "❚❚ Paused"}
          </span>
        </div>
      </div>

      {!isFocus && (
        <div className="break-coach-card">
          <div className="break-coach-top">
            <span className="break-badge">
              {idea.icon} {idea.title}
            </span>
            <button
              type="button"
              className="shuffle-btn"
              onClick={() => setIdeaIndex((i) => (i + 1) % BREAK_IDEAS.length)}
            >
              ↻ Next
            </button>
          </div>
          <p className="break-coach-desc">{idea.text}</p>
        </div>
      )}

      <div className="control-row">
        <button type="button" className="btn-primary" onClick={onToggleRun}>
          {isRunning ? "Pause" : isFocus ? "Start Focus" : "Start Break"}
        </button>
        <button type="button" className="btn-secondary" onClick={onReset}>
          Reset
        </button>
      </div>
    </section>
  );
}