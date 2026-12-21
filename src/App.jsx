import { useState, useEffect } from "react";
import TimerRing from "./components/TimerRing";
import SettingsPanel from "./components/SettingsPanel";
import SessionPlanner from "./components/SessionPlanner";
import StatsBar from "./components/StatsBar";
import { playChime, binauralPlayer } from "./utils/sound";
import "./App.css";

const STATS_KEY = "focusflow_stats";
const TASKS_KEY = "focusflow_tasks";
const THEME_KEY = "focusflow_theme";

function getTodayStr() {
  return new Date().toISOString().slice(0, 10);
}

function getYesterdayStr() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().slice(0, 10);
}

export default function App() {
  const [focusMinutes, setFocusMinutes] = useState(25);
  const [breakMinutes, setBreakMinutes] = useState(5);
  const [mode, setMode] = useState("focus");
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);

  const [soundEnabled, setSoundEnabled] = useState(true);
  const [beatMode, setBeatMode] = useState("beta");
  const [beatVolume, setBeatVolume] = useState(0.08);
  const [notice, setNotice] = useState("");
  const [activeTaskId, setActiveTaskId] = useState(null);

  const [theme, setTheme] = useState(() => localStorage.getItem(THEME_KEY) || "auto");

  const [stats, setStats] = useState(() => {
    const today = getTodayStr();
    const yesterday = getYesterdayStr();
    try {
      const saved = JSON.parse(localStorage.getItem(STATS_KEY));
      if (!saved) return { date: today, sessionsToday: 0, focusMinutesToday: 0, streakDays: 0, lastDate: null };
      if (saved.date === today) return saved;
      return {
        date: today,
        sessionsToday: 0,
        focusMinutesToday: 0,
        streakDays: saved.lastDate === yesterday ? saved.streakDays : 0,
        lastDate: saved.lastDate,
      };
    } catch {
      return { date: today, sessionsToday: 0, focusMinutesToday: 0, streakDays: 0, lastDate: null };
    }
  });

  const [tasks, setTasks] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(TASKS_KEY)) || [];
    } catch {
      return [];
    }
  });

  // Sync light/dark theme with OS preference when set to "auto"
  useEffect(() => {
    localStorage.setItem(THEME_KEY, theme);
    const mq = window.matchMedia("(prefers-color-scheme: dark)");

    const updateTheme = () => {
      const resolved = theme === "auto" ? (mq.matches ? "dark" : "light") : theme;
      document.documentElement.setAttribute("data-theme", resolved);
    };

    updateTheme();
    mq.addEventListener("change", updateTheme);
    return () => mq.removeEventListener("change", updateTheme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem(STATS_KEY, JSON.stringify(stats));
  }, [stats]);

  useEffect(() => {
    localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
  }, [tasks]);

  // Play binaural beats only while focus countdown is active
  useEffect(() => {
    if (isRunning && mode === "focus" && beatMode !== "off") {
      binauralPlayer.play(beatMode, beatVolume);
    } else {
      binauralPlayer.stop();
    }
  }, [isRunning, mode, beatMode, beatVolume]);

  const logFocusSession = (minsDone) => {
    const today = getTodayStr();
    const yesterday = getYesterdayStr();

    setStats((prev) => {
      const sameDay = prev.date === today;
      let streak = prev.streakDays;
      if (prev.lastDate !== today) {
        streak = prev.lastDate === yesterday ? prev.streakDays + 1 : 1;
      }

      return {
        date: today,
        sessionsToday: (sameDay ? prev.sessionsToday : 0) + 1,
        focusMinutesToday: (sameDay ? prev.focusMinutesToday : 0) + minsDone,
        streakDays: streak,
        lastDate: today,
      };
    });

    if (activeTaskId) {
      setTasks((prev) =>
        prev.map((t) => (t.id === activeTaskId ? { ...t, completed: t.completed + 1 } : t))
      );
    }
  };

  // Main countdown loop
  useEffect(() => {
    if (!isRunning) return;

    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev > 1) return prev - 1;

        if (soundEnabled) playChime(mode);

        if (mode === "focus") {
          logFocusSession(focusMinutes);
          setMode("break");
          setNotice(`Session complete! Take a ${breakMinutes}-min recharge break.`);
          return breakMinutes * 60;
        } else {
          setMode("focus");
          setNotice("Break finished! Ready for the next focus block.");
          return focusMinutes * 60;
        }
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isRunning, mode, focusMinutes, breakMinutes, soundEnabled, activeTaskId]);

  // Show live countdown in browser tab
  useEffect(() => {
    const m = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
    const s = String(secondsLeft % 60).padStart(2, "0");
    document.title = `${m}:${s} • ${mode === "focus" ? "Focus" : "Break"} | FocusFlow`;
  }, [secondsLeft, mode]);

  const handleFocusChange = (mins) => {
    setFocusMinutes(mins);
    if (mode === "focus" && !isRunning) setSecondsLeft(mins * 60);
  };

  const handleBreakChange = (mins) => {
    setBreakMinutes(mins);
    if (mode === "break" && !isRunning) setSecondsLeft(mins * 60);
  };

  const applyPreset = (f, b) => {
    setIsRunning(false);
    setFocusMinutes(f);
    setBreakMinutes(b);
    setMode("focus");
    setSecondsLeft(f * 60);
    setNotice("");
  };

  const switchMode = (nextMode) => {
    setIsRunning(false);
    setMode(nextMode);
    setSecondsLeft((nextMode === "focus" ? focusMinutes : breakMinutes) * 60);
    setNotice("");
  };

  const resetTimer = () => {
    setIsRunning(false);
    setSecondsLeft((mode === "focus" ? focusMinutes : breakMinutes) * 60);
    setNotice("");
  };

  const addTask = (title, target) => {
    const item = { id: Date.now().toString(), title, target, completed: 0, done: false };
    setTasks((prev) => [item, ...prev]);
    if (!activeTaskId) setActiveTaskId(item.id);
  };

  const toggleTask = (id) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
    if (activeTaskId === id) setActiveTaskId(null);
  };

  const deleteTask = (id) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
    if (activeTaskId === id) setActiveTaskId(null);
  };

  const pinnedTask = tasks.find((t) => t.id === activeTaskId && !t.done);
  const totalSeconds = (mode === "focus" ? focusMinutes : breakMinutes) * 60;

  return (
    <main className="app-shell">
      <header className="top-bar">
        <div>
          <span className="brand-pill">STUDY &amp; DEEP WORK</span>
          <h1>FocusFlow</h1>
        </div>

        <div className="top-bar-right">
          <p className="subtitle">Pomodoro timer, binaural beats &amp; session planner.</p>
          <div className="theme-switcher">
            {["auto", "light", "dark"].map((opt) => (
              <button
                key={opt}
                type="button"
                className={`theme-btn ${theme === opt ? "active" : ""}`}
                onClick={() => setTheme(opt)}
              >
                {opt === "auto" ? "◐ Auto" : opt === "light" ? "☀️ Light" : "🌙 Dark"}
              </button>
            ))}
          </div>
        </div>
      </header>

      {notice && (
        <div className="toast-banner">
          <span>✨ {notice}</span>
          <button type="button" onClick={() => setNotice("")}>×</button>
        </div>
      )}

      {pinnedTask && (
        <div className="pinned-goal-bar">
          <span>
            🎯 Focusing on: <strong>{pinnedTask.title}</strong> ({pinnedTask.completed}/{pinnedTask.target} blocks)
          </span>
          <button type="button" onClick={() => toggleTask(pinnedTask.id)}>
            Done ✓
          </button>
        </div>
      )}

      <StatsBar
        sessionsToday={stats.sessionsToday}
        focusMinutesToday={stats.focusMinutesToday}
        streakDays={stats.streakDays}
        onLogDemoSession={() => {
          if (soundEnabled) playChime("focus");
          logFocusSession(focusMinutes);
          setNotice(`Logged +1 session (${focusMinutes}m) to today's stats!`);
        }}
      />

      <div className="workspace">
        <TimerRing
          mode={mode}
          secondsLeft={secondsLeft}
          totalSeconds={totalSeconds}
          isRunning={isRunning}
          onToggleRun={() => setIsRunning((r) => !r)}
          onReset={resetTimer}
          onSwitchMode={switchMode}
        />

        <SettingsPanel
          focusMinutes={focusMinutes}
          breakMinutes={breakMinutes}
          soundEnabled={soundEnabled}
          beatMode={beatMode}
          beatVolume={beatVolume}
          onChangeFocus={handleFocusChange}
          onChangeBreak={handleBreakChange}
          onToggleSound={() => setSoundEnabled((s) => !s)}
          onApplyPreset={applyPreset}
          onChangeBeatMode={setBeatMode}
          onChangeBeatVolume={(v) => {
            setBeatVolume(v);
            binauralPlayer.updateVolume(v);
          }}
        />

        <SessionPlanner
          tasks={tasks}
          activeTaskId={activeTaskId}
          onAddTask={addTask}
          onToggleTask={toggleTask}
          onPinTask={setActiveTaskId}
          onDeleteTask={deleteTask}
          onClearDone={() => setTasks((prev) => prev.filter((t) => !t.done))}
        />
      </div>
    </main>
  );
}