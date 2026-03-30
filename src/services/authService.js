import axios from "axios";

//const API_URL = "http://localhost:3000/api/auth";
const API_URL = `${import.meta.env.VITE_API_BASE_URL}/api/auth`;

export const loginUser = async (email, password) => {
  const response = await axios.post(`${API_URL}/login`, {
    email: email.trim(),
    password: password.trim(),
  });

  console.log("Login API response:", response.data);
  return response.data;
};

export const signupUser = async (name, email, password) => {
  const response = await axios.post(`${API_URL}/signup`, {
    name: name.trim(),
    email: email.trim(),
    password: password.trim(),
  });

  console.log("Signup API response:", response.data);
  return response.data;
};