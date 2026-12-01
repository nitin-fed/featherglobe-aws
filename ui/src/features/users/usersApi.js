import { apiClient } from '../../api/axiosClient'

export const fetchUsers = async () => {
  const response = await apiClient.get('/users')
  return response.data
}
