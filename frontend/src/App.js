import React from 'react'
import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom'
import { Provider } from 'react-redux'
import { store } from './app/store'
import ProductsPage from './features/products/ProductsPage'
import RawMaterialsPage from './features/rawMaterials/RawMaterialsPage'
import ProductionPage from './features/production/ProductionPage'
import './App.css'

function Layout() {
  return (
    <div className="app">
      <header className="app-header">
        <div className="app-header__brand">
          <span className="app-header__icon">🏭</span>
          <span className="app-header__title">Inventory Control</span>
        </div>
        <nav className="app-nav">
          <NavLink to="/products" className={({ isActive }) => isActive ? 'app-nav__link active' : 'app-nav__link'}>
            Products
          </NavLink>
          <NavLink to="/raw-materials" className={({ isActive }) => isActive ? 'app-nav__link active' : 'app-nav__link'}>
            Raw Materials
          </NavLink>
          <NavLink to="/production" className={({ isActive }) => isActive ? 'app-nav__link active' : 'app-nav__link'}>
            Production Simulation
          </NavLink>
        </nav>
      </header>

      <main className="app-main">
        <Routes>
          <Route path="/" element={<ProductsPage />} />
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/raw-materials" element={<RawMaterialsPage />} />
          <Route path="/production" element={<ProductionPage />} />
        </Routes>
      </main>
    </div>
  )
}

export default function App() {
  return (
    <Provider store={store}>
      <BrowserRouter>
        <Layout />
      </BrowserRouter>
    </Provider>
  )
}
