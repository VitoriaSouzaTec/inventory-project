import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchProducts, deleteProduct } from './productsSlice'
import { fetchRawMaterials } from '../rawMaterials/rawMaterialsSlice'
import ProductModal from './ProductModal'

export default function ProductsPage() {
  const dispatch = useDispatch()
  const { items, status, error } = useSelector(s => s.products)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)

  useEffect(() => {
    dispatch(fetchProducts())
    dispatch(fetchRawMaterials())
  }, [dispatch])

  const handleEdit = (product) => { setEditing(product); setModalOpen(true) }
  const handleNew  = () => { setEditing(null); setModalOpen(true) }
  const handleClose = () => { setModalOpen(false); setEditing(null) }

  const handleDelete = (id) => {
    if (window.confirm('Delete this product?')) dispatch(deleteProduct(id))
  }

  const fmt = (v) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(v)

  return (
    <div>
      <div className="page-header">
        <h1>Products</h1>
        <button className="btn btn-primary" onClick={handleNew}>+ New Product</button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card">
        <div className="table-wrapper">
          {status === 'loading' ? (
            <div className="empty-state">Loading...</div>
          ) : items.length === 0 ? (
            <div className="empty-state">No products yet. Create one!</div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Name</th>
                  <th>Value</th>
                  <th>Raw Materials</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map(p => (
                  <tr key={p.id}>
                    <td>{p.id}</td>
                    <td><strong>{p.name}</strong></td>
                    <td>{fmt(p.value)}</td>
                    <td>
                      {p.rawMaterials?.length > 0
                        ? p.rawMaterials.map(rm => (
                            <span key={rm.id} className="badge badge-blue" style={{ marginRight: 4 }}>
                              {rm.rawMaterialName} × {rm.requiredQty}
                            </span>
                          ))
                        : <span className="badge" style={{ background: '#f1f5f9', color: '#94a3b8' }}>None</span>
                      }
                    </td>
                    <td>
                      <button className="btn btn-ghost btn-sm" onClick={() => handleEdit(p)} style={{ marginRight: 6 }}>Edit</button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p.id)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {modalOpen && <ProductModal product={editing} onClose={handleClose} />}
    </div>
  )
}
