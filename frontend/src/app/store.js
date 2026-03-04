import { configureStore } from '@reduxjs/toolkit'
import productsReducer from '../features/products/productsSlice'
import rawMaterialsReducer from '../features/rawMaterials/rawMaterialsSlice'
import productionReducer from '../features/production/productionSlice'

export const store = configureStore({
  reducer: {
    products: productsReducer,
    rawMaterials: rawMaterialsReducer,
    production: productionReducer,
  },
})
