const formatDueDate = (value) => {
  const [year, month, day] = String(value).slice(0, 10).split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
};

const TaskCard = ({ task, onEdit, onDelete, onToggle }) => {
  const completed = task.isCompleted;

  return (
    <article className={`task-card ${completed ? "completed" : ""}`}>
      <div className="task-card-top">
        <span className={`task-status ${completed ? "status-done" : "status-open"}`}>
          <span className="status-dot" />
          {completed ? "Completed" : "To do"}
        </span>
        <button
          className="task-menu-button"
          type="button"
          onClick={() => onEdit(task)}
          aria-label={`Edit ${task.title}`}
          title="Edit task"
        >
          ···
        </button>
      </div>

      <h3>{task.title}</h3>
      <p className="task-description">
        {task.description || "No description added yet."}
      </p>

      <div className="task-card-footer">
        <span className="due-date">
          <span aria-hidden="true">◷</span>
          {formatDueDate(task.dueDate)}
        </span>
        <div className="task-actions">
          <button
            className="task-action-button"
            type="button"
            onClick={() => onToggle(task)}
            aria-label={completed ? "Mark as in progress" : "Mark as completed"}
          >
            {completed ? "Undo" : "Complete"}
          </button>
          <button
            className="task-delete-button"
            type="button"
            onClick={() => onDelete(task._id)}
            aria-label={`Delete ${task.title}`}
          >
            ×
          </button>
        </div>
      </div>
    </article>
  );
};

export default TaskCard;
