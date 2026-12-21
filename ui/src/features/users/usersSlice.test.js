import { apiError, makeStore } from '../../test/renderWithStore'
import { createUserApi, fetchUsers } from './usersApi'
import { createUser, getUsers } from './usersSlice'

jest.mock('./usersApi', () => ({
  fetchUsers: jest.fn(),
  createUserApi: jest.fn(),
}))

describe('usersSlice', () => {
  let store

  beforeEach(() => {
    jest.clearAllMocks()
    store = makeStore()
  })

  it('starts empty and idle', () => {
    expect(store.getState().users).toEqual({ items: [], status: 'idle', error: null })
  })

  describe('getUsers', () => {
    it('marks loading while fetching', () => {
      fetchUsers.mockReturnValue(new Promise(() => {}))
      store.dispatch(getUsers())
      expect(store.getState().users.status).toBe('loading')
    })

    it('stores the employees on success', async () => {
      const rows = [{ id: 1, name: 'Alice' }]
      fetchUsers.mockResolvedValue(rows)

      await store.dispatch(getUsers())

      expect(store.getState().users).toEqual({ items: rows, status: 'succeeded', error: null })
    })

    it('uses a string detail from the API as the error', async () => {
      fetchUsers.mockRejectedValue(apiError({ detail: 'Employee table missing' }))

      await store.dispatch(getUsers())

      expect(store.getState().users.status).toBe('failed')
      expect(store.getState().users.error).toBe('Employee table missing')
    })

    it('joins validation messages from a 422 detail list', async () => {
      fetchUsers.mockRejectedValue(
        apiError({ detail: [{ msg: 'bad age' }, { msg: 'bad email' }] }),
      )

      await store.dispatch(getUsers())

      expect(store.getState().users.error).toBe('bad age; bad email')
    })

    it('falls back to the error message when there is no response body', async () => {
      fetchUsers.mockRejectedValue(new Error('Network Error'))

      await store.dispatch(getUsers())

      expect(store.getState().users.error).toBe('Network Error')
    })

    it('clears a previous error when a new fetch starts', async () => {
      fetchUsers.mockRejectedValueOnce(new Error('first failure'))
      await store.dispatch(getUsers())
      expect(store.getState().users.error).toBe('first failure')

      fetchUsers.mockReturnValue(new Promise(() => {}))
      store.dispatch(getUsers())

      expect(store.getState().users.error).toBeNull()
    })
  })

  describe('createUser', () => {
    it('appends the created employee to the list', async () => {
      createUserApi.mockResolvedValue({ id: 9, name: 'Ada' })

      const action = await store.dispatch(createUser({ name: 'Ada' }))

      expect(createUserApi).toHaveBeenCalledWith({ name: 'Ada' })
      expect(action.payload).toEqual({ id: 9, name: 'Ada' })
      expect(store.getState().users.items).toEqual([{ id: 9, name: 'Ada' }])
    })

    it('returns the API error message and leaves the list unchanged', async () => {
      createUserApi.mockRejectedValue(apiError({ detail: 'Email already exists' }))

      const action = await store.dispatch(createUser({ name: 'Ada' }))

      expect(action.type).toBe(createUser.rejected.type)
      expect(action.payload).toBe('Email already exists')
      expect(store.getState().users.items).toEqual([])
    })
  })
})
