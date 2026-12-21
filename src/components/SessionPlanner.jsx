import { useState } from "react";

export default function SessionPlanner({
  tasks,
  activeTaskId,
  onAddTask,
  onToggleTask,
  onPinTask,
  onDeleteTask,
  onClearDone,
}) {
  const [text, setText] = useState("");
  const [blocks, setBlocks] = useState(2);

  const handleAdd = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    onAddTask(text.trim(), blocks);
    setText("");
    setBlocks(2);
  };

  const doneCount = tasks.filter((t) => t.done).length;

  return (
    <aside className="panel-card">
      <div className="panel-header">
        <h2>Session Planner</h2>
        <span className="planner-count">
          {doneCount}/{tasks.length} done
        </span>
      </div>

      <form className="planner-form" onSubmit={handleAdd}>
        <input
          type="text"
          placeholder="What are you studying? (e.g. DSA Graphs)"
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={60}
        />
        <div className="planner-form-row">
          <label className="pomo-target-label">
            <span>Blocks:</span>
            <input
              type="number"
              min="1"
              max="12"
              value={blocks}
              onChange={(e) => setBlocks(Math.max(1, Math.min(12, Number(e.target.value) || 1)))}
            />
          </label>
          <button type="submit" className="btn-add-task">
            + Add Task
          </button>
        </div>
      </form>

      {tasks.length === 0 ? (
        <p className="planner-empty">
          No tasks queued yet. Add a topic above and click it to pin to your active timer.
        </p>
      ) : (
        <ul className="task-list">
          {tasks.map((task) => {
            const pinned = task.id === activeTaskId;
            return (
              <li
                key={task.id}
                className={`task-item ${task.done ? "is-done" : ""} ${pinned ? "is-active" : ""}`}
              >
                <button
                  type="button"
                  className="task-check"
                  onClick={() => onToggleTask(task.id)}
                >
                  {task.done ? "✓" : ""}
                </button>

                <div
                  className="task-body"
                  onClick={() => !task.done && onPinTask(pinned ? null : task.id)}
                >
                  <span className="task-title">{task.title}</span>
                  <span className="task-meta">
                    🍅 {task.completed}/{task.target} blocks {pinned && !task.done ? "• Pinned" : ""}
                  </span>
                </div>

                <button
                  type="button"
                  className="task-del"
                  onClick={() => onDeleteTask(task.id)}
                >
                  ×
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {doneCount > 0 && (
        <button type="button" className="clear-done-btn" onClick={onClearDone}>
          Clear completed ({doneCount})
        </button>
      )}
    </aside>
  );
}