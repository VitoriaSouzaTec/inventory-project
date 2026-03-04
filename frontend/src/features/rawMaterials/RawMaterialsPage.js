import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchRawMaterials, saveRawMaterial, deleteRawMaterial } from './rawMaterialsSlice'

function RawMaterialModal({ item, onClose }) {
  const dispatch = useDispatch()
  const [form, setForm] = useState({ id: item?.id || null, name: item?.name || '', stockQuantity: item?.stockQuantity || '' })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name.trim() || form.stockQuantity === '') return setError('All fields are required.')
    setSaving(true)
    try {
      await dispatch(saveRawMaterial({ ...form, stockQuantity: parseFloat(form.stockQuantity) })).unwrap()
      onClose()
    } catch (err) {
      setError(err.message || 'Failed to save.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{item ? 'Edit Raw Material' : 'New Raw Material'}</h2>
          <button className="btn btn-ghost btn-sm" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {error && <div className="alert alert-error">{error}</div>}
            <div className="form-row">
              <div className="form-group">
                <label>Name *</label>
                <input type="text" value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Steel" />
              </div>
              <div className="form-group">
                <label>Stock Quantity *</label>
                <input type="number" min="0" step="0.001" value={form.stockQuantity}
                  onChange={e => setForm({ ...form, stockQuantity: e.target.value })}
                  placeholder="0.000" />
              </div>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function RawMaterialsPage() {
  const dispatch = useDispatch()
  const { items, status, error } = useSelector(s => s.rawMaterials)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)

  useEffect(() => { dispatch(fetchRawMaterials()) }, [dispatch])

  const handleDelete = (id) => {
    if (window.confirm('Delete this raw material?')) dispatch(deleteRawMaterial(id))
  }

  return (
    <div>
      <div className="page-header">
        <h1>Raw Materials</h1>
        <button className="btn btn-primary" onClick={() => { setEditing(null); setModalOpen(true) }}>
          + New Raw Material
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card">
        <div className="table-wrapper">
          {status === 'loading' ? (
            <div className="empty-state">Loading...</div>
          ) : items.length === 0 ? (
            <div className="empty-state">No raw materials yet. Add one!</div>
          ) : (
            <table>
              <thead>
                <tr><th>#</th><th>Name</th><th>Stock Quantity</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {items.map(rm => (
                  <tr key={rm.id}>
                    <td>{rm.id}</td>
                    <td><strong>{rm.name}</strong></td>
                    <td>
                      <span className={`badge ${parseFloat(rm.stockQuantity) > 0 ? 'badge-green' : ''}`}
                        style={parseFloat(rm.stockQuantity) === 0 ? { background: '#fee2e2', color: '#991b1b' } : {}}>
                        {rm.stockQuantity}
                      </span>
                    </td>
                    <td>
                      <button className="btn btn-ghost btn-sm" style={{ marginRight: 6 }}
                        onClick={() => { setEditing(rm); setModalOpen(true) }}>Edit</button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(rm.id)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {modalOpen && <RawMaterialModal item={editing} onClose={() => { setModalOpen(false); setEditing(null) }} />}
    </div>
  )
}
