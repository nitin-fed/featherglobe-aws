import { apiClient } from '../../api/axiosClient'
import { sendChat } from './chatApi'

jest.mock('../../api/axiosClient', () => ({
  apiClient: { post: jest.fn() },
}))

describe('chatApi.sendChat', () => {
  beforeEach(() => jest.clearAllMocks())

  it('POSTs messages and the user id to /chat and returns the reply', async () => {
    const messages = [{ role: 'user', content: 'hi' }]
    apiClient.post.mockResolvedValue({ data: { reply: 'hello' } })

    await expect(sendChat({ messages, userId: 4 })).resolves.toBe('hello')
    expect(apiClient.post).toHaveBeenCalledWith('/chat', { messages, user_id: 4 })
  })

  it('sends user_id as null when no user is selected', async () => {
    apiClient.post.mockResolvedValue({ data: { reply: 'ok' } })

    await sendChat({ messages: [{ role: 'user', content: 'hi' }] })

    expect(apiClient.post).toHaveBeenCalledWith('/chat', {
      messages: [{ role: 'user', content: 'hi' }],
      user_id: null,
    })
  })
})
