import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../../shared/api'

export const fetchProducts = createAsyncThunk('products/fetchAll', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/products')
    return data
  } catch (e) { return rejectWithValue(e.message) }
})

export const saveProduct = createAsyncThunk('products/save', async (product, { rejectWithValue }) => {
  try {
    const { data } = product.id
      ? await api.put(`/products/${product.id}`, product)
      : await api.post('/products', product)
    return data
  } catch (e) { return rejectWithValue(e.response?.data || e.message) }
})

export const deleteProduct = createAsyncThunk('products/delete', async (id, { rejectWithValue }) => {
  try {
    await api.delete(`/products/${id}`)
    return id
  } catch (e) { return rejectWithValue(e.message) }
})

export const updateProductRawMaterials = createAsyncThunk(
  'products/updateRawMaterials',
  async ({ productId, items }, { rejectWithValue }) => {
    try {
      const { data } = await api.put(`/products/${productId}/raw-materials`, items)
      return data
    } catch (e) { return rejectWithValue(e.message) }
  }
)

const productsSlice = createSlice({
  name: 'products',
  initialState: { items: [], status: 'idle', error: null },
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(fetchProducts.pending, state => { state.status = 'loading' })
      .addCase(fetchProducts.fulfilled, (state, { payload }) => {
        state.status = 'succeeded'
        state.items = payload
      })
      .addCase(fetchProducts.rejected, (state, { payload }) => {
        state.status = 'failed'
        state.error = payload
      })
      .addCase(saveProduct.fulfilled, (state, { payload }) => {
        const idx = state.items.findIndex(p => p.id === payload.id)
        idx >= 0 ? (state.items[idx] = payload) : state.items.push(payload)
      })
      .addCase(deleteProduct.fulfilled, (state, { payload }) => {
        state.items = state.items.filter(p => p.id !== payload)
      })
      .addCase(updateProductRawMaterials.fulfilled, (state, { payload }) => {
        const idx = state.items.findIndex(p => p.id === payload.id)
        if (idx >= 0) state.items[idx] = payload
      })
  }
})

export default productsSlice.reducer
