import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { sendChat } from './chatApi'

export const sendChatMessage = createAsyncThunk(
  'chat/sendMessage',
  async (text, { getState, rejectWithValue }) => {
    const { chat } = getState()
    const messages = [...chat.messages, { role: 'user', content: text }]
    try {
      const reply = await sendChat({ messages, userId: chat.activeUser?.id })
      return reply
    } catch (error) {
      return rejectWithValue(error.response?.data?.detail || error.message)
    }
  },
)

const chatSlice = createSlice({
  name: 'chat',
  initialState: {
    isOpen: false,
    activeUser: null, // the profile the chat is about
    messages: [],     // { role: 'user' | 'assistant', content }
    status: 'idle',   // 'idle' | 'sending' | 'failed'
    error: null,
  },
  reducers: {
    openChat(state, action) {
      state.isOpen = true
      state.activeUser = action.payload
      state.messages = []
      state.status = 'idle'
      state.error = null
    },
    closeChat(state) {
      state.isOpen = false
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(sendChatMessage.pending, (state, action) => {
        state.status = 'sending'
        state.error = null
        state.messages.push({ role: 'user', content: action.meta.arg })
      })
      .addCase(sendChatMessage.fulfilled, (state, action) => {
        state.status = 'idle'
        state.messages.push({ role: 'assistant', content: action.payload })
      })
      .addCase(sendChatMessage.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload
      })
  },
})

export const { openChat, closeChat } = chatSlice.actions
export default chatSlice.reducer
