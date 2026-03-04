import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../../shared/api'

export const fetchRawMaterials = createAsyncThunk('rawMaterials/fetchAll', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/raw-materials')
    return data
  } catch (e) { return rejectWithValue(e.message) }
})

export const saveRawMaterial = createAsyncThunk('rawMaterials/save', async (rm, { rejectWithValue }) => {
  try {
    const { data } = rm.id
      ? await api.put(`/raw-materials/${rm.id}`, rm)
      : await api.post('/raw-materials', rm)
    return data
  } catch (e) { return rejectWithValue(e.message) }
})

export const deleteRawMaterial = createAsyncThunk('rawMaterials/delete', async (id, { rejectWithValue }) => {
  try {
    await api.delete(`/raw-materials/${id}`)
    return id
  } catch (e) { return rejectWithValue(e.message) }
})

const rawMaterialsSlice = createSlice({
  name: 'rawMaterials',
  initialState: { items: [], status: 'idle', error: null },
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(fetchRawMaterials.pending, state => { state.status = 'loading' })
      .addCase(fetchRawMaterials.fulfilled, (state, { payload }) => {
        state.status = 'succeeded'
        state.items = payload
      })
      .addCase(fetchRawMaterials.rejected, (state, { payload }) => {
        state.status = 'failed'
        state.error = payload
      })
      .addCase(saveRawMaterial.fulfilled, (state, { payload }) => {
        const idx = state.items.findIndex(r => r.id === payload.id)
        idx >= 0 ? (state.items[idx] = payload) : state.items.push(payload)
      })
      .addCase(deleteRawMaterial.fulfilled, (state, { payload }) => {
        state.items = state.items.filter(r => r.id !== payload)
      })
  }
})

export default rawMaterialsSlice.reducer
