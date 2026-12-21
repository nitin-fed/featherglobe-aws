import { fireEvent, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createUserApi } from '../features/users/usersApi'
import { apiError, renderWithStore } from '../test/renderWithStore'
import CreateUserForm from './CreateUserForm'

jest.mock('../features/users/usersApi', () => ({
  fetchUsers: jest.fn(),
  createUserApi: jest.fn(),
}))

const EXISTING = [{ id: 1, name: 'Alice', email: 'alice@example.com' }]

function renderForm(items = EXISTING) {
  return renderWithStore(<CreateUserForm />, {
    preloadedState: {
      users: { items, status: 'succeeded', error: null },
      chat: { isOpen: false, activeUser: null, messages: [], status: 'idle', error: null },
    },
  })
}

const field = (pattern) => screen.getByLabelText(pattern)
const submit = () => userEvent.click(screen.getByRole('button', { name: 'Create employee' }))

describe('CreateUserForm', () => {
  beforeEach(() => jest.clearAllMocks())

  it('shows required-field errors and does not call the API when submitted empty', async () => {
    renderForm()

    await submit()

    expect(screen.getByText('Name is required')).toBeInTheDocument()
    expect(screen.getByText('Email is required')).toBeInTheDocument()
    expect(createUserApi).not.toHaveBeenCalled()
  })

  it('rejects an invalid email address', async () => {
    renderForm()
    await userEvent.type(field(/^Name/), 'Ada')
    await userEvent.type(field(/^Email/), 'not-an-email')

    await submit()

    expect(screen.getByText('Enter a valid email address')).toBeInTheDocument()
    expect(createUserApi).not.toHaveBeenCalled()
  })

  it('rejects an email that already belongs to an employee, ignoring case', async () => {
    renderForm()
    await userEvent.type(field(/^Name/), 'Ada')
    await userEvent.type(field(/^Email/), 'ALICE@example.com')

    await submit()

    expect(screen.getByText('An employee with this email already exists')).toBeInTheDocument()
    expect(createUserApi).not.toHaveBeenCalled()
  })

  it('rejects a name longer than 100 characters', async () => {
    renderForm()
    fireEvent.change(field(/^Name/), { target: { value: 'x'.repeat(101) } })
    await userEvent.type(field(/^Email/), 'ada@example.com')

    await submit()

    expect(screen.getByText('Max 100 characters')).toBeInTheDocument()
    expect(createUserApi).not.toHaveBeenCalled()
  })

  it('rejects an email longer than 100 characters', async () => {
    renderForm()
    await userEvent.type(field(/^Name/), 'Ada')
    fireEvent.change(field(/^Email/), { target: { value: `${'a'.repeat(95)}@x.io` } })

    await submit()

    expect(screen.getByText('Max 100 characters')).toBeInTheDocument()
    expect(createUserApi).not.toHaveBeenCalled()
  })

  it('rejects an age outside 0–150', async () => {
    renderForm()
    await userEvent.type(field(/^Name/), 'Ada')
    await userEvent.type(field(/^Email/), 'ada@example.com')
    await userEvent.type(field(/^Age/), '200')

    await submit()

    expect(screen.getByText('Whole number between 0 and 150')).toBeInTheDocument()
    expect(createUserApi).not.toHaveBeenCalled()
  })

  it('rejects a credit card number longer than 32 characters', async () => {
    renderForm()
    await userEvent.type(field(/^Name/), 'Ada')
    await userEvent.type(field(/^Email/), 'ada@example.com')
    fireEvent.change(field(/^Credit card number/), { target: { value: '1'.repeat(33) } })

    await submit()

    expect(screen.getByText('Max 32 characters')).toBeInTheDocument()
    expect(createUserApi).not.toHaveBeenCalled()
  })

  it('submits all fields, trimmed, and shows a success message', async () => {
    createUserApi.mockResolvedValue({ id: 3, name: 'Ada Lovelace' })
    renderForm()

    await userEvent.type(field(/^Name/), '  Ada Lovelace  ')
    await userEvent.type(field(/^Email/), ' ada@example.com ')
    await userEvent.type(field(/^Age/), '36')
    fireEvent.change(field(/^Date of joining/), { target: { value: '2024-01-02' } })
    await userEvent.type(field(/^Credit card number/), ' 4111 ')

    await submit()

    expect(createUserApi).toHaveBeenCalledWith({
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      age: 36,
      date_of_joining: '2024-01-02',
      credit_card_number: '4111',
    })
    expect(await screen.findByText('Employee Ada Lovelace created (ID 3)')).toBeInTheDocument()
    // The form resets after a successful create.
    expect(field(/^Name/)).toHaveValue('')
    expect(field(/^Email/)).toHaveValue('')
  })

  it('sends null for the optional fields when they are left blank', async () => {
    createUserApi.mockResolvedValue({ id: 4, name: 'Grace' })
    renderForm()

    await userEvent.type(field(/^Name/), 'Grace')
    await userEvent.type(field(/^Email/), 'grace@example.com')
    await submit()

    expect(createUserApi).toHaveBeenCalledWith({
      name: 'Grace',
      email: 'grace@example.com',
      age: null,
      date_of_joining: null,
      credit_card_number: null,
    })
  })

  it('shows the server error when the create request fails', async () => {
    createUserApi.mockRejectedValue(apiError({ detail: 'Database is locked' }))
    renderForm()
    await userEvent.type(field(/^Name/), 'Ada')
    await userEvent.type(field(/^Email/), 'ada@example.com')

    await submit()

    expect(await screen.findByText('Error: Database is locked')).toBeInTheDocument()
    expect(screen.queryByText(/created/)).not.toBeInTheDocument()
  })

  it('clears a field error as soon as the field changes', async () => {
    renderForm()
    await submit()
    expect(screen.getByText('Name is required')).toBeInTheDocument()

    await userEvent.type(field(/^Name/), 'A')

    expect(screen.queryByText('Name is required')).not.toBeInTheDocument()
  })

  it('shows "Creating..." and disables the button while the request is in flight', async () => {
    createUserApi.mockReturnValue(new Promise(() => {}))
    renderForm()
    await userEvent.type(field(/^Name/), 'Ada')
    await userEvent.type(field(/^Email/), 'ada@example.com')

    await submit()

    const button = await screen.findByRole('button', { name: 'Creating...' })
    expect(button).toBeDisabled()
  })

  it('clears the success message when the user edits a field', async () => {
    createUserApi.mockResolvedValue({ id: 5, name: 'Ada' })
    renderForm()
    await userEvent.type(field(/^Name/), 'Ada')
    await userEvent.type(field(/^Email/), 'ada2@example.com')
    await submit()
    expect(await screen.findByText('Employee Ada created (ID 5)')).toBeInTheDocument()

    await userEvent.type(field(/^Name/), 'x')

    await waitFor(() =>
      expect(screen.queryByText('Employee Ada created (ID 5)')).not.toBeInTheDocument(),
    )
  })
})
