import { store } from './store'

describe('store', () => {
  it('combines the users and chat slices', () => {
    const state = store.getState()
    expect(Object.keys(state).sort()).toEqual(['chat', 'users'])
    expect(state.users.items).toEqual([])
    expect(state.chat.isOpen).toBe(false)
  })
})
