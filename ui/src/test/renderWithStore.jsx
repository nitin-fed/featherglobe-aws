import { configureStore } from '@reduxjs/toolkit'
import { render } from '@testing-library/react'
import { Provider } from 'react-redux'
import chatReducer from '../features/chat/chatSlice'
import usersReducer from '../features/users/usersSlice'

// Builds a real store with the app's reducers, optionally preloaded.
export function makeStore(preloadedState) {
  return configureStore({
    reducer: { users: usersReducer, chat: chatReducer },
    preloadedState,
  })
}

export function renderWithStore(ui, { preloadedState, store = makeStore(preloadedState) } = {}) {
  return {
    store,
    ...render(<Provider store={store}>{ui}</Provider>),
  }
}

// An error shaped like an axios error with a FastAPI response body.
export function apiError(data, message = 'Request failed') {
  return Object.assign(new Error(message), { response: { data } })
}
