import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";

import api from "../services/api";
import Navbar from "../components/Navbar";
import TaskCard from "../components/TaskCard";
import TaskForm from "../components/TaskForm";
import Loading from "../components/Loading";

const getDateKey = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const getTaskDateKey = (task) => String(task.dueDate).slice(0, 10);

const formatTaskDate = (value) => {
  const [year, month, day] = String(value).slice(0, 10).split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
};

const CalendarPanel = ({ tasks }) => {
  const [visibleMonth, setVisibleMonth] = useState(() => new Date());
  const year = visibleMonth.getFullYear();
  const month = visibleMonth.getMonth();
  const offset = (new Date(year, month, 1).getDay() + 6) % 7;
  const dayCount = new Date(year, month + 1, 0).getDate();
  const cellCount = Math.ceil((offset + dayCount) / 7) * 7;
  const todayKey = getDateKey(new Date());
  const dueDates = new Set(tasks.map(getTaskDateKey));
  const days = Array.from({ length: cellCount }, (_, index) => {
    const day = index - offset + 1;
    if (day < 1 || day > dayCount) return null;
    const key = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    return { day, key };
  });

  const changeMonth = (amount) => {
    setVisibleMonth((current) =>
      new Date(current.getFullYear(), current.getMonth() + amount, 1)
    );
  };

  return (
    <section className="calendar-panel" id="calendar">
      <div className="calendar-heading">
        <div>
          <span className="eyebrow">YOUR SCHEDULE</span>
          <h2>Calendar</h2>
        </div>
        <div className="calendar-controls">
          <button type="button" onClick={() => changeMonth(-1)} aria-label="Previous month">‹</button>
          <button type="button" onClick={() => changeMonth(1)} aria-label="Next month">›</button>
        </div>
      </div>

      <p className="calendar-month">
        {visibleMonth.toLocaleDateString(undefined, { month: "long", year: "numeric" })}
      </p>
      <div className="calendar-grid" aria-label="Task due date calendar">
        {["M", "T", "W", "T", "F", "S", "S"].map((weekday, index) => (
          <span className="calendar-weekday" key={`${weekday}-${index}`}>{weekday}</span>
        ))}
        {days.map((date, index) => date ? (
          <span
            className={[
              "calendar-day",
              date.key === todayKey ? "today" : "",
              dueDates.has(date.key) ? "has-task" : "",
            ].filter(Boolean).join(" ")}
            key={date.key}
          >
            {date.day}
            {dueDates.has(date.key) && <i />}
          </span>
        ) : (
          <span className="calendar-day empty" key={`empty-${index}`} />
        ))}
      </div>

      <div className="calendar-legend">
        <span className="legend-dot" />
        <span>Task due date</span>
      </div>

      <div className="calendar-upcoming">
        <div className="upcoming-heading">
          <strong>Coming up</strong>
          <span>{tasks.length}</span>
        </div>
        {tasks.length ? tasks.slice(0, 3).map((task) => (
          <div className="upcoming-item" key={task._id}>
            <span className="upcoming-marker" />
            <span className="upcoming-title">{task.title}</span>
            <time>{formatTaskDate(task.dueDate)}</time>
          </div>
        )) : (
          <p className="calendar-empty">No tasks scheduled yet.</p>
        )}
      </div>
    </section>
  );
};

const Dashboard = () => {
  const { pathname } = useLocation();
  const currentView = pathname === "/tasks"
    ? "tasks"
    : pathname === "/calendar" ? "calendar" : "dashboard";
  const [tasks, setTasks] = useState([]);
  const [editingTask, setEditingTask] = useState(null);
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const response = await api.get("/tasks");
      setTasks(response.data.tasks);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load tasks."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const handleSaveTask = async (taskData) => {
    try {
      if (editingTask) {
        const response = await api.put(
          `/tasks/${editingTask._id}`,
          taskData
        );
        setTasks((prev) =>
          prev.map((task) =>
            task._id === editingTask._id ? response.data.task : task
          )
        );
        setMessage("Task updated successfully.");
      } else {
        const response = await api.post("/tasks", taskData);
        setTasks((prev) => [response.data.task, ...prev]);
        setMessage("Task created successfully.");
      }

      setEditingTask(null);
      setShowTaskForm(false);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to save task."
      );
      throw err;
    }
  };

  const handleDeleteTask = async (id) => {
    if (!window.confirm("Are you sure you want to delete this task?")) return;

    try {
      await api.delete(`/tasks/${id}`);
      setTasks((prev) => prev.filter((task) => task._id !== id));
      setMessage("Task deleted successfully.");
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to delete task."
      );
    }
  };

  const handleToggleTask = async (task) => {
    try {
      const response = await api.patch(
        `/tasks/${task._id}`,
        { isCompleted: !task.isCompleted }
      );
      setTasks((prev) =>
        prev.map((item) =>
          item._id === task._id ? response.data.task : item
        )
      );
      setMessage("Task status updated.");
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update task status."
      );
    }
  };

  const openTasks = tasks.filter((task) => !task.isCompleted);
  const completedTasks = tasks.filter((task) => task.isCompleted);
  const todayKey = getDateKey(new Date());
  const dueToday = openTasks.filter((task) => getTaskDateKey(task) === todayKey);
  const overdueTasks = openTasks.filter((task) => getTaskDateKey(task) < todayKey);

  const stats = [
    { label: "Active tasks", value: openTasks.length, tone: "lavender", icon: "↗" },
    { label: "Due today", value: dueToday.length, tone: "peach", icon: "◷" },
    { label: "Completed", value: completedTasks.length, tone: "mint", icon: "✓" },
    { label: "Overdue", value: overdueTasks.length, tone: "rose", icon: "!" },
  ];
  const pageContent = {
    dashboard: {
      title: "Task board",
      description: "A little progress each day adds up to a lot.",
      breadcrumb: "Dashboard",
    },
    tasks: {
      title: "My tasks",
      description: "Keep track of your open and completed tasks.",
      breadcrumb: "My tasks",
    },
    calendar: {
      title: "Calendar",
      description: "See when your tasks are due.",
      breadcrumb: "Calendar",
    },
  }[currentView];
  const panelLayoutClass = currentView === "tasks"
    ? "tasks-only"
    : currentView === "calendar" ? "calendar-only" : "";

  return (
    <div className="app-shell">
      <Navbar />

      <main className="workspace-main">
        <header className="topbar">
          <div className="breadcrumbs"><span>Workspace</span><i>/</i><strong>{pageContent.breadcrumb}</strong></div>
          <div className="topbar-date">
            <span className="topbar-date-icon">◷</span>
            {new Intl.DateTimeFormat(undefined, {
              weekday: "long",
              month: "long",
              day: "numeric",
            }).format(new Date())}
          </div>
        </header>

        <div className="dashboard-content">
          <section className="dashboard-heading">
            <div>
              <span className="eyebrow">YOUR PERSONAL WORKSPACE</span>
              <h1>{pageContent.title}</h1>
              <p>{pageContent.description}</p>
            </div>
            {currentView !== "calendar" && (
              <button
                className="primary-button new-task-button"
                type="button"
                onClick={() => {
                  setEditingTask(null);
                  setShowTaskForm(true);
                }}
              >
                <span aria-hidden="true">＋</span> New task
              </button>
            )}
          </section>

          {error && (
            <div className="error-message dashboard-message" role="alert">
              {error}
              <button type="button" onClick={() => setError("")} aria-label="Dismiss error">×</button>
            </div>
          )}

          {message && (
            <div className="success-message dashboard-message" role="status">
              {message}
              <button type="button" onClick={() => setMessage("")} aria-label="Dismiss message">×</button>
            </div>
          )}

          {currentView === "dashboard" && (
            <section className="stats-grid" aria-label="Task summary">
              {stats.map((stat) => (
                <article className="stat-card" key={stat.label}>
                  <span className={`stat-icon ${stat.tone}`}>{stat.icon}</span>
                  <div className="stat-copy">
                    <span>{stat.label}</span>
                    <strong>{loading ? "—" : stat.value}</strong>
                  </div>
                  <span className={`stat-indicator ${stat.tone}`} />
                </article>
              ))}
            </section>
          )}

          <div className={`dashboard-panels ${panelLayoutClass}`}>
            {currentView !== "calendar" && (
              <section className="task-board-panel" id="task-board">
                <div className="panel-heading">
                  <div>
                    <span className="eyebrow">KEEP YOUR MOMENTUM</span>
                    <h2 id="my-tasks">
                      {currentView === "dashboard" ? "My tasks" : "Task activities"}
                      <span className="task-count">{tasks.length}</span>
                    </h2>
                  </div>
                  <span className="board-updated">All your tasks in one place</span>
                </div>

                {loading ? (
                  <Loading />
                ) : (
                  <div className="task-columns">
                    <section className="task-column">
                      <div className="column-heading">
                        <span className="column-title"><i className="column-dot open-dot" />To do</span>
                        <span className="column-count">{openTasks.length}</span>
                      </div>
                      <div className="column-cards">
                        {openTasks.length ? openTasks.map((task) => (
                          <TaskCard
                            key={task._id}
                            task={task}
                            onEdit={(item) => {
                              setEditingTask(item);
                              setShowTaskForm(true);
                            }}
                            onDelete={handleDeleteTask}
                            onToggle={handleToggleTask}
                          />
                        )) : (
                          <div className="column-empty">
                            <span className="empty-check">✓</span>
                            <strong>All caught up</strong>
                            <span>Your open tasks will show here.</span>
                          </div>
                        )}
                      </div>
                    </section>

                    <section className="task-column">
                      <div className="column-heading">
                        <span className="column-title"><i className="column-dot done-dot" />Completed</span>
                        <span className="column-count">{completedTasks.length}</span>
                      </div>
                      <div className="column-cards">
                        {completedTasks.length ? completedTasks.map((task) => (
                          <TaskCard
                            key={task._id}
                            task={task}
                            onEdit={(item) => {
                              setEditingTask(item);
                              setShowTaskForm(true);
                            }}
                            onDelete={handleDeleteTask}
                            onToggle={handleToggleTask}
                          />
                        )) : (
                          <div className="column-empty">
                            <span className="empty-check">✦</span>
                            <strong>Room to celebrate</strong>
                            <span>Completed tasks will appear here.</span>
                          </div>
                        )}
                      </div>
                    </section>
                  </div>
                )}
              </section>
            )}

            {currentView !== "tasks" && (
              <CalendarPanel tasks={tasks} />
            )}
          </div>
        </div>
      </main>

      {(showTaskForm || editingTask) && (
        <div className="modal-backdrop">
          <section className="task-modal" role="dialog" aria-modal="true" aria-labelledby="task-form-title">
            <button
              className="modal-close"
              type="button"
              onClick={() => {
                setEditingTask(null);
                setShowTaskForm(false);
              }}
              aria-label="Close task form"
            >
              ×
            </button>
            <TaskForm
              onSubmit={handleSaveTask}
              editingTask={editingTask}
              onCancel={() => {
                setEditingTask(null);
                setShowTaskForm(false);
              }}
            />
          </section>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
