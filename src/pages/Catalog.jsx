import { useState, useEffect } from 'react';
import { getCatalog, saveCatalogItem, deleteCatalogItem } from '../utils/storage';
import { Plus, Trash2, Edit2 } from 'lucide-react';

export default function Catalog() {
  const [catalog, setCatalog] = useState([]);
  const [isAdding, setIsAdding] = useState(false);
  const [formData, setFormData] = useState({ name: '', price: '' });
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    loadCatalog();
  }, []);

  const loadCatalog = () => {
    setCatalog(getCatalog());
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.price) return;
    
    saveCatalogItem({
      id: editingId || Date.now().toString(),
      name: formData.name,
      price: Number(formData.price)
    });
    
    setFormData({ name: '', price: '' });
    setIsAdding(false);
    setEditingId(null);
    loadCatalog();
  };

  const handleEdit = (item) => {
    setFormData({ name: item.name, price: item.price.toString() });
    setEditingId(item.id);
    setIsAdding(true);
  };

  const handleDelete = (id) => {
    if (confirm('Remove this item from the catalog?')) {
      deleteCatalogItem(id);
      loadCatalog();
    }
  };

  return (
    <div className="container animate-fade-in">
      <div className="flex justify-between items-center mb-md">
        <h2 className="font-bold" style={{ fontSize: '1.5rem' }}>Price Catalog</h2>
        {!isAdding && (
          <button onClick={() => setIsAdding(true)} className="btn-icon" style={{ backgroundColor: 'var(--primary-color)', color: 'white' }}>
            <Plus size={20} />
          </button>
        )}
      </div>

      {isAdding && (
        <div className="card mb-md" style={{ border: '2px solid var(--primary-light)' }}>
          <h3 className="font-semibold mb-sm">{editingId ? 'Edit Item' : 'New Catalog Item'}</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-group mb-sm">
              <label className="form-label">Item Name</label>
              <input 
                type="text" 
                className="form-input" 
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                placeholder="e.g., Silk Sari Blouse"
                autoFocus
                required
              />
            </div>
            <div className="form-group mb-md">
              <label className="form-label">Default Price (₹)</label>
              <input 
                type="number" 
                className="form-input" 
                value={formData.price}
                onChange={(e) => setFormData({...formData, price: e.target.value})}
                placeholder="0"
                min="0"
                required
              />
            </div>
            <div className="flex gap-sm">
              <button 
                type="button" 
                onClick={() => { setIsAdding(false); setEditingId(null); setFormData({name:'', price:''}); }} 
                className="btn btn-secondary w-full"
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary w-full">Save Item</button>
            </div>
          </form>
        </div>
      )}

      <div className="card" style={{ padding: '0 1rem' }}>
        {catalog.length === 0 ? (
          <div className="text-center text-muted py-md" style={{ padding: '2rem 0' }}>No catalog items found.</div>
        ) : (
          <div className="flex-col">
            {catalog.map(item => (
              <div key={item.id} className="list-item" style={{ padding: '1rem 0' }}>
                <div>
                  <div className="font-semibold" style={{ fontSize: '1.1rem' }}>{item.name}</div>
                  <div className="text-primary font-bold">₹{item.price}</div>
                </div>
                <div className="flex gap-xs">
                  <button onClick={() => handleEdit(item)} className="btn-icon">
                    <Edit2 size={18} />
                  </button>
                  <button onClick={() => handleDelete(item.id)} className="btn-icon" style={{ color: 'var(--danger-color)' }}>
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
