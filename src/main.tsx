import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";

type Exercise = {
  id: string;
  name: string;
  detail: string;
  sets: number;
  done?: number;
  icon: string;
  accent: string;
};

type WorkoutLog = {
  date: string;
  minutes: number;
  completed: number;
  total: number;
};

const defaultExercises: Exercise[] = [
  { id: "1", name: "Goblet squats", detail: "3 × 12 reps", sets: 3, done: 2, icon: "squat", accent: "#dd6b45" },
  { id: "2", name: "Push-ups", detail: "3 × 10 reps", sets: 3, done: 3, icon: "push", accent: "#5a7d75" },
  { id: "3", name: "Bent-over rows", detail: "3 × 12 reps", sets: 3, done: 1, icon: "row", accent: "#d8a85b" },
  { id: "4", name: "Romanian deadlifts", detail: "3 × 10 reps", sets: 3, done: 0, icon: "deadlift", accent: "#7c88a8" },
];

const Icon = ({ name, size = 20 }: { name: string; size?: number }) => {
  const common = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  if (name === "home") return <svg {...common}><path d="M3.5 10.5 12 3l8.5 7.5"/><path d="M5.5 9.5V21h13V9.5M9.5 21v-6h5v6"/></svg>;
  if (name === "calendar") return <svg {...common}><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M16 3v4M8 3v4M3 10h18"/></svg>;
  if (name === "chart") return <svg {...common}><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>;
  if (name === "settings") return <svg {...common}><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-1.8 1.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6v.2h-2.6V20a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1L7.6 17l.1-.1a1.7 1.7 0 0 0 .3-1.9A1.7 1.7 0 0 0 6.4 14H6.2v-2.6h.2a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9L7.6 8.4l1.8-1.8.1.1a1.7 1.7 0 0 0 1.9.3 1.7 1.7 0 0 0 1-1.6V5.2H15v.2a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1 1.8 1.8-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.6 1h.2V15H19.4z"/></svg>;
  if (name === "plus") return <svg {...common}><path d="M12 5v14M5 12h14"/></svg>;
  if (name === "clock") return <svg {...common}><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>;
  if (name === "flame") return <svg {...common}><path d="M13.5 2.5c.8 3.8-2.2 5.1-1 8.2 1-1.1 2-2.4 2.2-4.2 2.7 2.1 4.8 5 4.8 8.2A7.5 7.5 0 0 1 4.5 15c0-4 2.4-7.2 5.2-9.5-.1 3 1.1 4 1.8 4.7"/><path d="M9.5 17.5c0 1.4 1.1 2.5 2.5 2.5s2.5-1.1 2.5-2.5c0-1.2-.8-2.2-1.8-3-.1 1.2-.7 2-1.3 2.5-.5-.9-.7-1.8-.4-2.8-1.1.8-1.5 2-1.5 3.3z"/></svg>;
  if (name === "check") return <svg {...common}><path d="m5 12 4 4L19 7"/></svg>;
  if (name === "download") return <svg {...common}><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg>;
  return <svg {...common}><circle cx="12" cy="12" r="9"/></svg>;
};

function formatDate(date: Date) {
  return date.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
}

function App() {
  const [active, setActive] = useState("Today");
  const [exercises, setExercises] = useState<Exercise[]>(() => {
    const saved = localStorage.getItem("movewell-exercises");
    return saved ? JSON.parse(saved) : defaultExercises;
  });
  const [logs, setLogs] = useState<WorkoutLog[]>(() => {
    const saved = localStorage.getItem("movewell-logs");
    return saved ? JSON.parse(saved) : [];
  });
  const [showLog, setShowLog] = useState(false);
  const [minutes, setMinutes] = useState("35");
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => localStorage.setItem("movewell-exercises", JSON.stringify(exercises)), [exercises]);
  useEffect(() => localStorage.setItem("movewell-logs", JSON.stringify(logs)), [logs]);

  const completedSets = exercises.reduce((sum, item) => sum + (item.done ?? 0), 0);
  const totalSets = exercises.reduce((sum, item) => sum + item.sets, 0);
  const progress = totalSets ? Math.round((completedSets / totalSets) * 100) : 0;

  const week = useMemo(() => {
    const start = new Date();
    start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
    return Array.from({ length: 7 }, (_, i) => {
      const date = new Date(start);
      date.setDate(start.getDate() + i);
      return date;
    });
  }, []);

  function cycleExercise(id: string) {
    setExercises(current => current.map(item => item.id === id ? { ...item, done: ((item.done ?? 0) + 1) % (item.sets + 1) } : item));
  }

  function saveWorkout() {
    const today = new Date().toISOString().slice(0, 10);
    const completed = completedSets === totalSets;
    setLogs(current => [
      ...current.filter(log => log.date !== today),
      { date: today, minutes: Number(minutes) || 0, completed: completedSets, total: totalSets },
    ]);
    setShowLog(false);
  }

  function downloadBackup() {
    const blob = new Blob([JSON.stringify({ exercises, logs }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "movewell-backup.json";
    link.click();
    URL.revokeObjectURL(url);
  }

  function uploadBackup(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const backup = JSON.parse(String(reader.result));
        if (backup.exercises) setExercises(backup.exercises);
        if (backup.logs) setLogs(backup.logs);
      } catch {
        alert("This backup could not be read.");
      }
    };
    reader.readAsText(file);
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <button className="brand" onClick={() => setActive("Today")} aria-label="MoveWell home">
          <span className="brand-mark"><span /></span>
          <span>MoveWell</span>
        </button>
        <nav className="side-nav" aria-label="Main navigation">
          {[
            ["Today", "home"],
            ["Workout", "calendar"],
            ["Progress", "chart"],
          ].map(([label, icon]) => (
            <button key={label} className={active === label ? "active" : ""} onClick={() => setActive(label)}>
              <Icon name={icon} /><span>{label}</span>
            </button>
          ))}
        </nav>
        <button className="side-settings" onClick={() => setSettingsOpen(true)}>
          <Icon name="settings" /><span>Settings</span>
        </button>
      </aside>

      <main>
        {active === "Today" && (
          <>
            <header className="topbar">
              <div>
                <p className="eyebrow">Monday mindset</p>
                <h1>Good morning, Alex</h1>
              </div>
              <button className="avatar" aria-label="Open profile">A</button>
            </header>

            <div className="content-grid">
              <section className="main-column">
                <div className="section-heading">
                  <div>
                    <p className="eyebrow">{formatDate(new Date())}</p>
                    <h2>Today’s workout</h2>
                  </div>
                  <button className="text-button" onClick={() => setActive("Workout")}>View plan <span>→</span></button>
                </div>

                <article className="workout-card">
                  <div className="workout-card-top">
                    <div>
                      <span className="workout-type">Strength</span>
                      <h3>Full body foundation</h3>
                      <p><Icon name="clock" size={16} /> 35 min <span>•</span> 4 exercises</p>
                    </div>
                    <div className="progress-ring" style={{ "--progress": `${progress * 3.6}deg` } as React.CSSProperties}>
                      <div><strong>{progress}%</strong><span>done</span></div>
                    </div>
                  </div>
                  <div className="exercise-list">
                    {exercises.map((exercise, index) => (
                      <button className="exercise-row" key={exercise.id} onClick={() => cycleExercise(exercise.id)}>
                        <span className="exercise-index">{String(index + 1).padStart(2, "0")}</span>
                        <span className="exercise-art" style={{ "--accent": exercise.accent } as React.CSSProperties}>
                          <span className={`figure ${exercise.icon}`}><i /><b /><em /></span>
                        </span>
                        <span className="exercise-info"><strong>{exercise.name}</strong><small>{exercise.detail}</small></span>
                        <span className={`set-status ${(exercise.done ?? 0) === exercise.sets ? "complete" : ""}`}>
                          {(exercise.done ?? 0) === exercise.sets ? <Icon name="check" size={16} /> : `${exercise.done ?? 0}/${exercise.sets}`}
                        </span>
                      </button>
                    ))}
                  </div>
                  <button className="primary-action" onClick={() => setShowLog(true)}>
                    <Icon name="plus" size={18} /> Log workout
                  </button>
                </article>
              </section>

              <aside className="right-column">
                <section className="week-card">
                  <div className="card-heading">
                    <h3>This week</h3>
                    <span>3 / 5</span>
                  </div>
                  <div className="week-grid">
                    {week.map((date, index) => {
                      const isToday = date.toDateString() === new Date().toDateString();
                      const complete = index < 3;
                      return (
                        <div className={isToday ? "today" : ""} key={date.toISOString()}>
                          <small>{date.toLocaleDateString("en-US", { weekday: "narrow" })}</small>
                          <span className={complete ? "complete" : ""}>{complete ? <Icon name="check" size={15} /> : date.getDate()}</span>
                        </div>
                      );
                    })}
                  </div>
                </section>

                <section className="streak-card">
                  <div className="flame"><Icon name="flame" size={28} /></div>
                  <div><strong>7 day streak</strong><p>Your longest streak this month</p></div>
                </section>

                <section className="metric-card">
                  <div className="card-heading"><h3>Monthly activity</h3><span>December</span></div>
                  <div className="metric-row">
                    <div><strong>12</strong><small>workouts</small></div>
                    <div><strong>7h 20m</strong><small>active time</small></div>
                  </div>
                  <div className="mini-bars">
                    {[34, 52, 43, 68, 48, 78, 56, 88, 64, 72, 92, 82].map((height, i) => <span key={i} style={{ height: `${height}%` }} />)}
                  </div>
                </section>
              </aside>
            </div>
          </>
        )}

        {active === "Workout" && (
          <div className="alternate-page">
            <header className="topbar"><div><p className="eyebrow">Your plan</p><h1>Workout</h1></div></header>
            <div className="plan-grid">
              {["Foundation", "Mobility", "Strength", "Recovery"].map((name, i) => (
                <article className="plan-card" key={name}>
                  <span>{String(i + 1).padStart(2, "0")}</span>
                  <h3>{name}</h3>
                  <p>{i === 3 ? "Easy movement" : i === 1 ? "20 minute flow" : "Full body · 35 min"}</p>
                  <button onClick={() => setActive("Today")}>Open</button>
                </article>
              ))}
            </div>
          </div>
        )}

        {active === "Progress" && (
          <div className="alternate-page">
            <header className="topbar"><div><p className="eyebrow">Last 30 days</p><h1>Progress</h1></div></header>
            <div className="progress-grid">
              <article><span>Workouts</span><strong>{12 + logs.length}</strong><small>+3 this month</small></article>
              <article><span>Active time</span><strong>7h 20m</strong><small>+48m this month</small></article>
              <article><span>Current streak</span><strong>7 days</strong><small>Personal best: 11</small></article>
            </div>
          </div>
        )}
      </main>

      {showLog && (
        <div className="modal-backdrop" onMouseDown={() => setShowLog(false)}>
          <section className="log-modal" onMouseDown={event => event.stopPropagation()}>
            <button className="modal-close" onClick={() => setShowLog(false)}>×</button>
            <span className="modal-icon"><Icon name="check" size={24} /></span>
            <h2>Great work!</h2>
            <p>How long did today’s workout take?</p>
            <label>
              <input value={minutes} onChange={event => setMinutes(event.target.value)} inputMode="numeric" />
              <span>minutes</span>
            </label>
            <button className="primary-action" onClick={saveWorkout}>Save workout</button>
          </section>
        </div>
      )}

      {settingsOpen && (
        <div className="modal-backdrop" onMouseDown={() => setSettingsOpen(false)}>
          <section className="settings-modal" onMouseDown={event => event.stopPropagation()}>
            <button className="modal-close" onClick={() => setSettingsOpen(false)}>×</button>
            <p className="eyebrow">MoveWell</p>
            <h2>Settings</h2>
            <button className="settings-action" onClick={downloadBackup}><Icon name="download" /> Download backup</button>
            <label className="settings-action upload-action"><Icon name="download" /> Restore backup<input type="file" accept="application/json" onChange={uploadBackup} /></label>
            <p className="privacy-note">Workout logs and preferences stay in this browser.</p>
          </section>
        </div>
      )}

      <nav className="mobile-nav" aria-label="Mobile navigation">
        {[
          ["Today", "home"],
          ["Workout", "calendar"],
          ["Progress", "chart"],
        ].map(([label, icon]) => (
          <button key={label} className={active === label ? "active" : ""} onClick={() => setActive(label)}>
            <Icon name={icon} size={21} /><span>{label}</span>
          </button>
        ))}
        <button onClick={() => setSettingsOpen(true)}><Icon name="settings" size={21} /><span>Settings</span></button>
      </nav>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
