import React, { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchSimulation } from './productionSlice'

const fmt = (v) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(v ?? 0)

export default function ProductionPage() {
  const dispatch = useDispatch()
  const { result, status, error } = useSelector(s => s.production)

  useEffect(() => { dispatch(fetchSimulation()) }, [dispatch])

  return (
    <div>
      <div className="page-header">
        <h1>Production Simulation</h1>
        <button className="btn btn-primary" onClick={() => dispatch(fetchSimulation())}
          disabled={status === 'loading'}>
          🔄 Recalculate
        </button>
      </div>

      <div className="alert alert-info" style={{ marginBottom: '1.25rem' }}>
        Products are prioritized by <strong>highest value</strong>. The system allocates available
        raw material stock to the most valuable products first.
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card">
        <div className="table-wrapper">
          {status === 'loading' ? (
            <div className="empty-state">⏳ Calculating production plan...</div>
          ) : !result || result.items.length === 0 ? (
            <div className="empty-state">
              <p style={{ fontSize: '2rem' }}>📦</p>
              <p>No products can be produced with current stock.</p>
              <p style={{ marginTop: '.5rem', fontSize: '.875rem', color: '#94a3b8' }}>
                Check that your products have raw materials assigned and that stock quantities are greater than zero.
              </p>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Priority</th>
                  <th>Product</th>
                  <th>Qty to Produce</th>
                  <th>Unit Value</th>
                  <th>Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {result.items.map((item, idx) => (
                  <tr key={item.productId}>
                    <td>
                      <span className="badge badge-blue">#{idx + 1}</span>
                    </td>
                    <td><strong>{item.productName}</strong></td>
                    <td>{item.quantity} units</td>
                    <td>{fmt(item.unitValue)}</td>
                    <td><strong>{fmt(item.subtotal)}</strong></td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="total-row">
                  <td colSpan={4} style={{ textAlign: 'right' }}>Total Production Value</td>
                  <td>{fmt(result.totalValue)}</td>
                </tr>
              </tfoot>
            </table>
          )}
        </div>
      </div>
    </div>
  )
}
