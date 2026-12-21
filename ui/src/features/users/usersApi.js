import { apiClient } from "../../api/axiosClient";

export const fetchUsers = async () => {
  const response = await apiClient.get("/employees");
  return response.data;
};

export const createUserApi = async (payload) => {
  const response = await apiClient.post("/employees", payload);
  return response.data;
};

export const deleteUserApi = async (id) => {
  await apiClient.delete(`/employees/${id}`);
  return id;
};

export const updateUserApi = async (id, payload) => {
  const response = await apiClient.patch(`/employees/${id}`, payload);
  return response.data;
};
