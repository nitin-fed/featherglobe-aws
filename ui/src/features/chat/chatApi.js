import { apiClient } from '../../api/axiosClient'

export const sendChat = async ({ messages, userId }) => {
  const response = await apiClient.post('/chat', {
    messages,
    user_id: userId ?? null,
  })
  return response.data.reply
}
