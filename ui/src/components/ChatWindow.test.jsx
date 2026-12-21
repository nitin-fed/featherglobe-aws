import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { sendChat } from '../features/chat/chatApi'
import { apiError, renderWithStore } from '../test/renderWithStore'
import ChatWindow from './ChatWindow'

jest.mock('../features/chat/chatApi', () => ({
  sendChat: jest.fn(),
}))

const ALICE = { id: 1, name: 'Alice Johnson' }

function openState(extra = {}) {
  return {
    chat: {
      isOpen: true,
      activeUser: ALICE,
      messages: [],
      status: 'idle',
      error: null,
      ...extra,
    },
  }
}

describe('ChatWindow', () => {
  beforeEach(() => jest.clearAllMocks())

  it('renders nothing when the chat is closed', () => {
    const { container } = renderWithStore(<ChatWindow />)
    expect(container).toBeEmptyDOMElement()
  })

  it('shows the active employee name in the header', () => {
    renderWithStore(<ChatWindow />, { preloadedState: openState() })
    expect(screen.getByText('AI chat · Alice Johnson')).toBeInTheDocument()
  })

  it('shows a plain header when no employee is selected', () => {
    renderWithStore(<ChatWindow />, { preloadedState: openState({ activeUser: null }) })
    expect(screen.getByText('AI chat')).toBeInTheDocument()
  })

  it('shows the empty-state hint until there are messages', () => {
    renderWithStore(<ChatWindow />, { preloadedState: openState() })
    expect(screen.getByText('Ask the AI anything about this user.')).toBeInTheDocument()
  })

  it('renders the conversation and the thinking indicator', () => {
    renderWithStore(<ChatWindow />, {
      preloadedState: openState({
        status: 'sending',
        messages: [
          { role: 'user', content: 'Who is she?' },
          { role: 'assistant', content: 'An engineer.' },
        ],
      }),
    })

    expect(screen.getByText('Who is she?')).toHaveClass('chat-user')
    expect(screen.getByText('An engineer.')).toHaveClass('chat-assistant')
    expect(screen.getByText('Thinking...')).toBeInTheDocument()
    expect(screen.queryByText('Ask the AI anything about this user.')).not.toBeInTheDocument()
  })

  it('shows an error from the chat state', () => {
    renderWithStore(<ChatWindow />, { preloadedState: openState({ status: 'failed', error: 'AI provider error' }) })
    expect(screen.getByText('Error: AI provider error')).toBeInTheDocument()
  })

  it('disables Send until something is typed', async () => {
    renderWithStore(<ChatWindow />, { preloadedState: openState() })
    const send = screen.getByRole('button', { name: 'Send' })
    expect(send).toBeDisabled()

    await userEvent.type(screen.getByPlaceholderText('Type a message...'), 'hi')
    expect(send).toBeEnabled()
  })

  it('sends the typed message and clears the input', async () => {
    sendChat.mockResolvedValue('Hello!')
    renderWithStore(<ChatWindow />, { preloadedState: openState() })

    const input = screen.getByPlaceholderText('Type a message...')
    await userEvent.type(input, '  hi there  ')
    await userEvent.click(screen.getByRole('button', { name: 'Send' }))

    expect(sendChat).toHaveBeenCalledWith({
      messages: [{ role: 'user', content: 'hi there' }],
      userId: 1,
    })
    expect(input).toHaveValue('')
    expect(await screen.findByText('Hello!')).toBeInTheDocument()
  })

  it('does not send a whitespace-only message', async () => {
    renderWithStore(<ChatWindow />, { preloadedState: openState() })

    await userEvent.type(screen.getByPlaceholderText('Type a message...'), '   {enter}')

    expect(sendChat).not.toHaveBeenCalled()
  })

  it('shows the API error when the message fails to send', async () => {
    sendChat.mockRejectedValue(apiError({ detail: 'Groq is down' }))
    renderWithStore(<ChatWindow />, { preloadedState: openState() })

    await userEvent.type(screen.getByPlaceholderText('Type a message...'), 'hi{enter}')

    expect(await screen.findByText('Error: Groq is down')).toBeInTheDocument()
  })

  it('closes the chat from the × button', async () => {
    const { store } = renderWithStore(<ChatWindow />, { preloadedState: openState() })

    await userEvent.click(screen.getByRole('button', { name: 'Close chat' }))

    await waitFor(() => expect(store.getState().chat.isOpen).toBe(false))
  })
})
