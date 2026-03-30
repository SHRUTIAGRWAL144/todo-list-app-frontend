import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/home.css";
import {
  createTask,
  getUserTasks,
  markTaskDone,
  deleteTask,
  autoMoveOverdueTasks,
} from "../services/taskService";

function Home() {
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [taskName, setTaskName] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [taskError, setTaskError] = useState("");
  const [loading, setLoading] = useState(false);

  const today = new Date().toISOString().split("T")[0];

  const fetchTasks = async () => {
  try {
    const data = await getUserTasks();

    const fetchedTasks = Array.isArray(data.data) ? data.data : [];

    setTasks(fetchedTasks);
  } catch (error) {
    console.log("Fetch tasks error:", error);
  }
};

  useEffect(() => {
    const loadTasks = async () => {
      try {
        await autoMoveOverdueTasks();
      } catch (error) {
        console.log("Auto move overdue error:", error);
      }

      await fetchTasks();
    };

    loadTasks();
  }, []);

  const handleAddTask = async (e) => {
    e.preventDefault();
    setTaskError("");

    const trimmedTaskName = taskName.trim();

    if (!trimmedTaskName) {
      setTaskError("Task name is required");
      return;
    }

    if (!dueDate) {
      setTaskError("Due date is required");
      return;
    }

    if (dueDate < today) {
      setTaskError("Past due dates are not allowed");
      return;
    }

    try {
      setLoading(true);

      await createTask(trimmedTaskName, dueDate);

      setTaskName("");
      setDueDate("");

      await fetchTasks();
    } catch (error) {
      console.log("Create task error:", error);
      setTaskError(error.response?.data?.message || "Failed to create task");
    } finally {
      setLoading(false);
    }
  };

  const handleMarkDone = async (taskId, currentStatus) => {
    if (currentStatus === "DONE") return;

    try {
      await markTaskDone(taskId);
      await fetchTasks();
    } catch (error) {
      console.log("Mark done error:", error);
    }
  };

  const handleDeleteTask = async (taskId) => {
    try {
      await deleteTask(taskId);
      //setTasks((prevTasks) => prevTasks.filter((task) => task._id !== taskId));
      setTasks((prevTasks) => prevTasks.filter((task) => task.taskId !== taskId));
    } catch (error) {
      console.log("Delete task error:", error);
    }
  };

  const handleLogout = () => {
  localStorage.removeItem("token");
  sessionStorage.removeItem("token");
  navigate("/");
  };

  
  return (
    <div className="home-container">
      <div className="logout-container">
        <button className="logout-btn" onClick={handleLogout}>
          Logout
        </button>
      </div>

      <form className="task-form" onSubmit={handleAddTask}>
        <input
          type="text"
          placeholder="Enter task name"
          value={taskName}
          onChange={(e) => setTaskName(e.target.value)}
          required
        />

        <input
          type="date"
          value={dueDate}
          min={today}
          onChange={(e) => setDueDate(e.target.value)}
          required
        />

        <button type="submit" disabled={!taskName.trim() || !dueDate || loading}>
          {loading ? "Adding..." : "Add"}
        </button>
      </form>

      {taskError && <p className="task-error-message">{taskError}</p>}

      {tasks.length === 0 && (
        <div className="empty-state">
          <p>No tasks yet. Add one above!</p>
        </div>
      )}

      <div className="task-list">
        {tasks.map((task) => {
          const taskId = task.taskId || task._id || task.id;
          const taskStatus = task.status || "PENDING";
          const taskDisplayName = task.taskName || task.name;
          const taskDisplayDate = task.dueDate;

          return (
            <div
              className={`task-item ${taskStatus === "DONE" ? "task-completed" : ""}`}
              key={taskId}
            >
              <input
                type="checkbox"
                checked={taskStatus === "DONE"}
                onChange={() => handleMarkDone(taskId, taskStatus)}
                disabled={taskStatus === "DONE"}
              />

              <div className="task-details">
                <p className={`task-name ${taskStatus === "DONE" ? "completed" : ""}`}>
                  {taskDisplayName}
                </p>

                <span
                  className={`status-badge ${
                    taskStatus === "DONE"
                      ? "status-done"
                      : taskStatus === "BACKLOG"
                      ? "status-backlog"
                      : "status-pending"
                  }`}
                >
                  {taskStatus === "DONE"
                    ? "Done"
                    : taskStatus === "BACKLOG"
                    ? "Backlog"
                    : "Pending"}
                </span>

                <span
                  className={`task-date ${
                    taskStatus === "BACKLOG" ? "overdue-date" : ""
                  }`}
                >
                  {taskDisplayDate}
                  {taskStatus === "BACKLOG" && (
                    <span className="overdue-label"> (Overdue)</span>
                  )}
                </span>
              </div>

              <button
                type="button"
                className="delete-btn"
                onClick={() => handleDeleteTask(taskId)}
              >
                🗑️
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default Home;