import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { closeChat, sendChatMessage } from '../features/chat/chatSlice'

function ChatWindow() {
  const dispatch = useDispatch()
  const { isOpen, activeUser, messages, status, error } = useSelector((state) => state.chat)
  const [input, setInput] = useState('')

  if (!isOpen) return null

  const sending = status === 'sending'

  const handleSubmit = (event) => {
    event.preventDefault()
    const text = input.trim()
    if (!text || sending) return
    setInput('')
    dispatch(sendChatMessage(text))
  }

  return (
    <aside className="chat-window">
      <header className="chat-header">
        <span>
          AI chat{activeUser ? ` · ${activeUser.first_name} ${activeUser.last_name}` : ''}
        </span>
        <button type="button" onClick={() => dispatch(closeChat())} aria-label="Close chat">
          ×
        </button>
      </header>

      <div className="chat-messages">
        {messages.length === 0 && <p className="chat-empty">Ask the AI anything about this user.</p>}
        {messages.map((m, i) => (
          <div key={i} className={`chat-bubble chat-${m.role}`}>
            {m.content}
          </div>
        ))}
        {sending && <div className="chat-bubble chat-assistant">Thinking...</div>}
        {error && <p className="error">Error: {error}</p>}
      </div>

      <form className="chat-input" onSubmit={handleSubmit}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type a message..."
          disabled={sending}
        />
        <button type="submit" disabled={sending || !input.trim()}>
          Send
        </button>
      </form>
    </aside>
  )
}

export default ChatWindow
