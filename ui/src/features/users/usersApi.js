import { apiClient } from '../../api/axiosClient'

export const fetchUsers = async () => {
  const response = await apiClient.get('/users')
  return response.data
}

export const createUserApi = async (payload) => {
  const response = await apiClient.post('/users', payload)
  return response.data
}
