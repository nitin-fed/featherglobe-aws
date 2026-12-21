import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { createUserApi, deleteUserApi, fetchUsers, updateUserApi } from './usersApi'

// FastAPI returns `detail` as a string for app errors (e.g. 409) and as a list
// of { msg } objects for validation errors (422). Normalise both to one string.
const errorMessage = (error) => {
  const detail = error.response?.data?.detail
  if (Array.isArray(detail)) return detail.map((d) => d.msg).join('; ')
  return detail || error.message
}

export const getUsers = createAsyncThunk('users/getUsers', async (_, { rejectWithValue }) => {
  try {
    return await fetchUsers()
  } catch (error) {
    return rejectWithValue(errorMessage(error))
  }
})

export const createUser = createAsyncThunk('users/createUser', async (payload, { rejectWithValue }) => {
  try {
    return await createUserApi(payload)
  } catch (error) {
    return rejectWithValue(errorMessage(error))
  }
})

export const deleteUser = createAsyncThunk('users/deleteUser', async (id, { rejectWithValue }) => {
  try {
    return await deleteUserApi(id)
  } catch (error) {
    return rejectWithValue(errorMessage(error))
  }
})

export const updateUser = createAsyncThunk('users/updateUser', async ({ id, payload }, { rejectWithValue }) => {
  try {
    return await updateUserApi(id, payload)
  } catch (error) {
    return rejectWithValue(errorMessage(error))
  }
})

const usersSlice = createSlice({
  name: 'users',
  initialState: {
    items: [],
    status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getUsers.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(getUsers.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.items = action.payload
      })
      .addCase(getUsers.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload
      })
      .addCase(createUser.fulfilled, (state, action) => {
        state.items.push(action.payload)
      })
      .addCase(updateUser.fulfilled, (state, action) => {
        const index = state.items.findIndex((u) => u.id === action.payload.id)
        if (index !== -1) state.items[index] = action.payload
      })
      .addCase(deleteUser.fulfilled, (state, action) => {
        state.items = state.items.filter((u) => u.id !== action.payload)
      })
  },
})

export default usersSlice.reducer
