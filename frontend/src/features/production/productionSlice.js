import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../../shared/api'

export const fetchSimulation = createAsyncThunk('production/simulate', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/production/simulate')
    return data
  } catch (e) { return rejectWithValue(e.message) }
})

const productionSlice = createSlice({
  name: 'production',
  initialState: { result: null, status: 'idle', error: null },
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(fetchSimulation.pending, state => { state.status = 'loading' })
      .addCase(fetchSimulation.fulfilled, (state, { payload }) => {
        state.status = 'succeeded'
        state.result = payload
      })
      .addCase(fetchSimulation.rejected, (state, { payload }) => {
        state.status = 'failed'
        state.error = payload
      })
  }
})

export default productionSlice.reducer
