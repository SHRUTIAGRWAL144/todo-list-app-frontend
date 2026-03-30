import axios from "axios";

//const TASK_API_URL = "http://localhost:3000/api/task";
//const AUTO_MOVE_API_URL = "http://localhost:3000/api/tasks";
const TASK_API_URL = `${import.meta.env.VITE_API_BASE_URL}/api/task`;
const AUTO_MOVE_API_URL = `${import.meta.env.VITE_API_BASE_URL}/api/tasks`;

const getAuthToken = () => {
  return localStorage.getItem("token") || sessionStorage.getItem("token");
};

const getAuthConfig = () => {
  const token = getAuthToken();

  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

export const createTask = async (taskName, dueDate) => {
  const response = await axios.post(
    `${TASK_API_URL}/create-task`,
    { taskName, dueDate },
    getAuthConfig()
  );

  return response.data;
};

export const getUserTasks = async () => {
  const response = await axios.get(`${TASK_API_URL}/my-tasks`, getAuthConfig());
  return response.data;
};

export const markTaskDone = async (taskId) => {
  const response = await axios.patch(
    `${TASK_API_URL}/mark-done/${taskId}`,
    {},
    getAuthConfig()
  );

  return response.data;
};

export const deleteTask = async (taskId) => {
  const response = await axios.delete(
    `${TASK_API_URL}/delete/${taskId}`,
    getAuthConfig()
  );

  return response.data;
};

export const autoMoveOverdueTasks = async () => {
  const response = await axios.put(
    `${AUTO_MOVE_API_URL}/auto-move-overdue`,
    {},
    getAuthConfig()
  );

  return response.data;
};