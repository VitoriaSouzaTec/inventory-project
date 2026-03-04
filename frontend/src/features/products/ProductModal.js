import React, { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { saveProduct, updateProductRawMaterials } from './productsSlice'

const EMPTY_INGREDIENT = { rawMaterialId: '', requiredQty: '' }

export default function ProductModal({ product, onClose }) {
  const dispatch = useDispatch()
  const rawMaterials = useSelector(s => s.rawMaterials.items)

  const [form, setForm] = useState({
    id: product?.id || null,
    name: product?.name || '',
    value: product?.value || '',
  })

  const [ingredients, setIngredients] = useState(
    product?.rawMaterials?.map(rm => ({
      rawMaterialId: String(rm.rawMaterialId),
      requiredQty: String(rm.requiredQty),
    })) ?? [{ ...EMPTY_INGREDIENT }]
  )

  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  const updateIngredient = (i, field, value) => {
    const updated = [...ingredients]
    updated[i] = { ...updated[i], [field]: value }
    setIngredients(updated)
  }

  const removeIngredient = (i) => setIngredients(ingredients.filter((_, j) => j !== i))
  const addIngredient = () => setIngredients([...ingredients, { ...EMPTY_INGREDIENT }])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name.trim() || !form.value) return setError('Name and Value are required.')
    setSaving(true)
    setError(null)
    try {
      const saved = await dispatch(saveProduct({ ...form, value: parseFloat(form.value) })).unwrap()

      // Group valid ingredients by rawMaterialId to prevent duplicate entries
      const validIngredientsMap = ingredients.filter(i => i.rawMaterialId && i.requiredQty)
        .reduce((acc, curr) => {
          const id = Number(curr.rawMaterialId);
          const qty = parseFloat(curr.requiredQty);
          acc[id] = (acc[id] || 0) + qty;
          return acc;
        }, {});

      const items = Object.entries(validIngredientsMap).map(([id, qty]) => ({
        rawMaterialId: Number(id),
        requiredQty: qty,
      }));

      await dispatch(updateProductRawMaterials({ productId: saved.id, items })).unwrap()

      onClose()
    } catch (err) {
      console.error('Save error:', err)
      setError(err.message || 'Failed to save product details.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{product ? 'Edit Product' : 'New Product'}</h2>
          <button className="btn btn-ghost btn-sm" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {error && <div className="alert alert-error">{error}</div>}

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="name">Name *</label>
                <input id="name" type="text" value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  placeholder="Product name" />
              </div>
              <div className="form-group">
                <label htmlFor="value">Value (USD) *</label>
                <input id="value" type="number" min="0" step="0.01" value={form.value}
                  onChange={e => setForm({ ...form, value: e.target.value })}
                  placeholder="0.00" />
              </div>
            </div>

            <div className="form-group">
              <label>Raw Materials</label>
              {ingredients.map((ing, i) => (
                <div key={i} className="ingredient-row">
                  <div className="form-group" style={{ flex: 2 }}>
                    <select value={ing.rawMaterialId}
                      onChange={e => updateIngredient(i, 'rawMaterialId', e.target.value)}>
                      <option value="">Select raw material...</option>
                      {rawMaterials.map(rm => (
                        <option key={rm.id} value={rm.id}>{rm.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group" style={{ flex: 1 }}>
                    <input type="number" min="0.001" step="0.001"
                      placeholder="Qty needed"
                      value={ing.requiredQty}
                      onChange={e => updateIngredient(i, 'requiredQty', e.target.value)} />
                  </div>
                  <button type="button" className="btn btn-danger btn-sm"
                    onClick={() => removeIngredient(i)}>✕</button>
                </div>
              ))}
              <button type="button" className="btn btn-ghost btn-sm add-ingredient-btn"
                onClick={addIngredient}>+ Add raw material</button>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
