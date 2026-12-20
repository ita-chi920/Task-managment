// TODO: Implement this module.

import { useEffect, useState } from "react";

const TaskForm = ({ onSubmit, editingTask, onCancel }) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (editingTask) {
      setTitle(editingTask.title);
      setDescription(editingTask.description || "");
      setDueDate(
        new Date(editingTask.dueDate)
          .toISOString()
          .slice(0, 10)
      );
    } else {
      setTitle("");
      setDescription("");
      setDueDate("");
    }
  }, [editingTask]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title.trim() || !dueDate) return;

    setSubmitting(true);

    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim(),
        dueDate,
      });

      if (!editingTask) {
        setTitle("");
        setDescription("");
        setDueDate("");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="task-form" onSubmit={handleSubmit}>
      <h3 id="task-form-title">
        {editingTask ? "Edit Task" : "Create New Task"}
      </h3>

      <label htmlFor="task-title">Task title</label>
      <input
        id="task-title"
        type="text"
        placeholder="Enter task title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        required
        maxLength={120}
      />

      <label htmlFor="task-description">Description</label>
      <textarea
        id="task-description"
        placeholder="Enter task description"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        rows="3"
      />

      <label htmlFor="task-due-date">Due date</label>
      <input
        id="task-due-date"
        type="date"
        value={dueDate}
        onChange={(e) => setDueDate(e.target.value)}
        min={new Date().toLocaleDateString("en-CA")}
        required
      />

      <div className="form-buttons">
        <button type="submit" disabled={submitting}>
          {submitting
            ? "Saving..."
            : editingTask
              ? "Update Task"
              : "Add Task"}
        </button>

        {editingTask && (
          <button
            type="button"
            className="cancel-btn"
            onClick={onCancel}
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
};

export default TaskForm;
