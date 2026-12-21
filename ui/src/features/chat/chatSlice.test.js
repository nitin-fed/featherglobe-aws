import { apiError, makeStore } from '../../test/renderWithStore'
import { sendChat } from './chatApi'
import { closeChat, openChat, sendChatMessage } from './chatSlice'

jest.mock('./chatApi', () => ({
  sendChat: jest.fn(),
}))

const ALICE = { id: 1, name: 'Alice Johnson' }

describe('chatSlice', () => {
  let store

  beforeEach(() => {
    jest.clearAllMocks()
    store = makeStore()
  })

  it('starts closed and idle', () => {
    expect(store.getState().chat).toEqual({
      isOpen: false,
      activeUser: null,
      messages: [],
      status: 'idle',
      error: null,
    })
  })

  describe('openChat / closeChat', () => {
    it('opens the chat for an employee and resets the conversation', () => {
      store.dispatch(openChat(ALICE))
      const chat = store.getState().chat
      expect(chat.isOpen).toBe(true)
      expect(chat.activeUser).toEqual(ALICE)
      expect(chat.messages).toEqual([])
    })

    it('clears earlier messages and errors when a new chat opens', async () => {
      sendChat.mockRejectedValue(apiError({ detail: 'boom' }))
      store.dispatch(openChat(ALICE))
      await store.dispatch(sendChatMessage('first'))

      store.dispatch(openChat({ id: 2, name: 'Brian Smith' }))

      const chat = store.getState().chat
      expect(chat.activeUser.id).toBe(2)
      expect(chat.messages).toEqual([])
      expect(chat.status).toBe('idle')
      expect(chat.error).toBeNull()
    })

    it('closes the chat without clearing the active user', () => {
      store.dispatch(openChat(ALICE))
      store.dispatch(closeChat())
      expect(store.getState().chat.isOpen).toBe(false)
      expect(store.getState().chat.activeUser).toEqual(ALICE)
    })
  })

  describe('sendChatMessage', () => {
    it('adds the user message, then the assistant reply', async () => {
      sendChat.mockResolvedValue('Hi Alice')
      store.dispatch(openChat(ALICE))

      const pending = store.dispatch(sendChatMessage('hello'))
      expect(store.getState().chat.status).toBe('sending')
      expect(store.getState().chat.messages).toEqual([{ role: 'user', content: 'hello' }])

      await pending

      const chat = store.getState().chat
      expect(chat.status).toBe('idle')
      expect(chat.messages).toEqual([
        { role: 'user', content: 'hello' },
        { role: 'assistant', content: 'Hi Alice' },
      ])
    })

    it('sends the full history and the active user id', async () => {
      sendChat.mockResolvedValueOnce('one').mockResolvedValueOnce('two')
      store.dispatch(openChat(ALICE))

      await store.dispatch(sendChatMessage('first'))
      await store.dispatch(sendChatMessage('second'))

      expect(sendChat).toHaveBeenLastCalledWith({
        messages: [
          { role: 'user', content: 'first' },
          { role: 'assistant', content: 'one' },
          { role: 'user', content: 'second' },
        ],
        userId: 1,
      })
    })

    it('sends a null user id when no employee is selected', async () => {
      sendChat.mockResolvedValue('ok')

      await store.dispatch(sendChatMessage('hi'))

      expect(sendChat).toHaveBeenCalledWith({
        messages: [{ role: 'user', content: 'hi' }],
        userId: undefined,
      })
    })

    it('records the API detail as the error when the request fails', async () => {
      sendChat.mockRejectedValue(apiError({ detail: 'AI provider error' }))

      await store.dispatch(sendChatMessage('hi'))

      const chat = store.getState().chat
      expect(chat.status).toBe('failed')
      expect(chat.error).toBe('AI provider error')
    })

    it('falls back to the error message when the response has no detail', async () => {
      sendChat.mockRejectedValue(new Error('Network Error'))

      await store.dispatch(sendChatMessage('hi'))

      expect(store.getState().chat.error).toBe('Network Error')
    })
  })
})
