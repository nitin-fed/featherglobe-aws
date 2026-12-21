import { apiClient } from '../../api/axiosClient'
import { createUserApi, fetchUsers } from './usersApi'

jest.mock('../../api/axiosClient', () => ({
  apiClient: { get: jest.fn(), post: jest.fn() },
}))

describe('usersApi', () => {
  beforeEach(() => jest.clearAllMocks())

  it('fetchUsers GETs /employees and returns the data', async () => {
    const rows = [{ id: 1, name: 'Alice' }]
    apiClient.get.mockResolvedValue({ data: rows })

    await expect(fetchUsers()).resolves.toEqual(rows)
    expect(apiClient.get).toHaveBeenCalledWith('/employees')
  })

  it('createUserApi POSTs the payload to /employees and returns the created row', async () => {
    const payload = { name: 'Ada', email: 'ada@example.com' }
    apiClient.post.mockResolvedValue({ data: { id: 7, ...payload } })

    await expect(createUserApi(payload)).resolves.toEqual({ id: 7, ...payload })
    expect(apiClient.post).toHaveBeenCalledWith('/employees', payload)
  })

  it('propagates request errors', async () => {
    apiClient.get.mockRejectedValue(new Error('Network Error'))
    await expect(fetchUsers()).rejects.toThrow('Network Error')
  })
})
