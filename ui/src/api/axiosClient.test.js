import { apiClient } from './axiosClient'

describe('apiClient', () => {
  it('uses VITE_API_BASE_URL as the base URL', () => {
    expect(apiClient.defaults.baseURL).toBe('http://api.test')
  })

  it('sets a 10 second timeout', () => {
    expect(apiClient.defaults.timeout).toBe(10000)
  })

  it('sends JSON by default', () => {
    expect(apiClient.defaults.headers['Content-Type']).toBe('application/json')
  })
})
