import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { fetchUsers } from '../features/users/usersApi'
import { apiError, renderWithStore } from '../test/renderWithStore'
import UserList from './UserList'

jest.mock('../features/users/usersApi', () => ({
  fetchUsers: jest.fn(),
  createUserApi: jest.fn(),
}))

const ROWS = [
  { id: 1, name: 'Alice Johnson', email: 'alice@example.com', age: 29, date_of_joining: '2019-03-15', credit_card_number: '1234' },
  { id: 2, name: 'Brian Smith', email: 'brian@example.com', age: null, date_of_joining: null, credit_card_number: '5678' },
]

describe('UserList', () => {
  beforeEach(() => jest.clearAllMocks())

  it('loads employees on mount and shows a loading message meanwhile', () => {
    fetchUsers.mockReturnValue(new Promise(() => {}))
    renderWithStore(<UserList />)

    expect(fetchUsers).toHaveBeenCalledTimes(1)
    expect(screen.getByText('Loading employees...')).toBeInTheDocument()
  })

  it('renders one row per employee with formatted optional fields', async () => {
    fetchUsers.mockResolvedValue(ROWS)
    renderWithStore(<UserList />)

    const rows = await screen.findAllByRole('row')
    // rows[0] is the header row
    expect(rows).toHaveLength(3)

    const first = within(rows[1])
    expect(first.getByText('1')).toBeInTheDocument()
    expect(first.getByRole('button', { name: 'Alice Johnson' })).toBeInTheDocument()
    expect(first.getByText('alice@example.com')).toBeInTheDocument()
    expect(first.getByText('29')).toBeInTheDocument()
    expect(first.getByText('2019-03-15')).toBeInTheDocument()

    const second = within(rows[2])
    expect(second.getByRole('button', { name: 'Brian Smith' })).toBeInTheDocument()
    // null age and joining date show as "-"
    expect(second.getAllByText('-')).toHaveLength(2)
  })

  it('does not show credit card numbers', async () => {
    fetchUsers.mockResolvedValue(ROWS)
    renderWithStore(<UserList />)

    await screen.findByText('alice@example.com')
    expect(screen.queryByText('1234')).not.toBeInTheDocument()
    expect(screen.queryByText('5678')).not.toBeInTheDocument()
  })

  it('shows an error message when loading fails', async () => {
    fetchUsers.mockRejectedValue(apiError({ detail: 'Employee table missing' }))
    renderWithStore(<UserList />)

    expect(await screen.findByText('Error: Employee table missing')).toBeInTheDocument()
  })

  it('opens the AI chat for the clicked employee', async () => {
    fetchUsers.mockResolvedValue(ROWS)
    const { store } = renderWithStore(<UserList />)

    await userEvent.click(await screen.findByRole('button', { name: 'Brian Smith' }))

    await waitFor(() => expect(store.getState().chat.isOpen).toBe(true))
    expect(store.getState().chat.activeUser).toEqual(ROWS[1])
  })

  it('renders an empty table when there are no employees', async () => {
    fetchUsers.mockResolvedValue([])
    renderWithStore(<UserList />)

    await waitFor(() => expect(fetchUsers).toHaveBeenCalled())
    expect(await screen.findByText('Click on a name to start AI Chat.')).toBeInTheDocument()
    expect(screen.getAllByRole('row')).toHaveLength(1)
  })
})
