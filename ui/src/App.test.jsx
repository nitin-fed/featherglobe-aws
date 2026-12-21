import { fireEvent, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'
import { fetchUsers } from './features/users/usersApi'
import { renderWithStore } from './test/renderWithStore'

jest.mock('./features/users/usersApi', () => ({
  fetchUsers: jest.fn(),
  createUserApi: jest.fn(),
}))

describe('App', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    fetchUsers.mockResolvedValue([])
  })

  it('renders the page heading and loads employees', async () => {
    renderWithStore(<App />)

    expect(screen.getByRole('heading', { name: 'Users' })).toBeInTheDocument()
    await waitFor(() => expect(fetchUsers).toHaveBeenCalledTimes(1))
  })

  it('does not show the create dialog until "Add user" is clicked', () => {
    renderWithStore(<App />)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('opens the create dialog from "Add user"', async () => {
    renderWithStore(<App />)

    await userEvent.click(screen.getByRole('button', { name: 'Add user' }))

    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Create employee' })).toBeInTheDocument()
  })

  it('closes the dialog from the × button', async () => {
    renderWithStore(<App />)
    await userEvent.click(screen.getByRole('button', { name: 'Add user' }))

    await userEvent.click(screen.getByRole('button', { name: 'Close' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('closes the dialog when the backdrop is clicked', async () => {
    const { container } = renderWithStore(<App />)
    await userEvent.click(screen.getByRole('button', { name: 'Add user' }))

    fireEvent.click(container.querySelector('.modal-backdrop'))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('keeps the dialog open when clicking inside it', async () => {
    renderWithStore(<App />)
    await userEvent.click(screen.getByRole('button', { name: 'Add user' }))

    await userEvent.click(screen.getByRole('dialog'))

    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('closes the dialog on Escape', async () => {
    renderWithStore(<App />)
    await userEvent.click(screen.getByRole('button', { name: 'Add user' }))

    fireEvent.keyDown(window, { key: 'Escape' })

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('ignores other keys while the dialog is open', async () => {
    renderWithStore(<App />)
    await userEvent.click(screen.getByRole('button', { name: 'Add user' }))

    fireEvent.keyDown(window, { key: 'Enter' })

    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })
})
