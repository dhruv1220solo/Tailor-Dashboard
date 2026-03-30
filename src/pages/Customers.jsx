import { useState, useEffect } from 'react';
import { getCustomers, saveCustomer, deleteCustomer, getOrders } from '../utils/storage';
import { Plus, Trash2, Edit2, Phone, Search } from 'lucide-react';

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [isAdding, setIsAdding] = useState(false);
  const [formData, setFormData] = useState({ name: '', phone: '', email: '', measurements: '' });
  const [editingId, setEditingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCustomerId, setSelectedCustomerId] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setCustomers(getCustomers());
    setOrders(getOrders());
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name) return;
    
    saveCustomer({
      id: editingId || Date.now().toString(),
      ...formData
    });
    
    setFormData({ name: '', phone: '', email: '', measurements: '' });
    setIsAdding(false);
    setEditingId(null);
    loadData();
  };

  const handleEdit = (item) => {
    setFormData({ 
      name: item.name, 
      phone: item.phone || '', 
      email: item.email || '', 
      measurements: item.measurements || '' 
    });
    setEditingId(item.id);
    setIsAdding(true);
    setSelectedCustomerId(null);
  };

  const handleDelete = (id) => {
    if (confirm('Remove this customer profile? Note: existing orders will retain their name.')) {
      deleteCustomer(id);
      if (selectedCustomerId === id) setSelectedCustomerId(null);
      loadData();
    }
  };

  const filteredCustomers = customers.filter(c => c.name.toLowerCase().includes(searchTerm.toLowerCase()));
  const selectedCustomerOrders = selectedCustomerId ? orders.filter(o => {
    const cust = customers.find(c => c.id === selectedCustomerId);
    return o.customerName.toLowerCase() === cust?.name.toLowerCase();
  }) : [];

  return (
    <div className="container animate-fade-in">
      <div className="flex justify-between items-center mb-md">
        <h2 className="font-bold" style={{ fontSize: '1.5rem' }}>Customers</h2>
        {!isAdding && (
          <button onClick={() => { setIsAdding(true); setSelectedCustomerId(null); }} className="btn-icon" style={{ backgroundColor: 'var(--primary-color)', color: 'white' }}>
            <Plus size={20} />
          </button>
        )}
      </div>

      {isAdding && (
        <div className="card mb-md" style={{ border: '2px solid var(--primary-light)' }}>
          <h3 className="font-semibold mb-sm">{editingId ? 'Edit Customer' : 'New Customer'}</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-group mb-sm">
              <label className="form-label">Full Name *</label>
              <input type="text" className="form-input" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} placeholder="e.g. Mrs. Sharma" required />
            </div>
            <div className="form-group mb-sm">
              <label className="form-label">Phone Number</label>
              <input type="tel" className="form-input" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} placeholder="+91 9999..." />
            </div>
            <div className="form-group mb-md">
              <label className="form-label">Notes / Preferences</label>
              <textarea className="form-input" rows="2" value={formData.measurements} onChange={(e) => setFormData({...formData, measurements: e.target.value})} placeholder="Regular customer, usually orders..." />
            </div>
            <div className="flex gap-sm">
              <button type="button" onClick={() => { setIsAdding(false); setEditingId(null); setFormData({name:'', phone:'', email:'', measurements:''}); }} className="btn btn-secondary w-full">Cancel</button>
              <button type="submit" className="btn btn-primary w-full">Save Profile</button>
            </div>
          </form>
        </div>
      )}

      {!isAdding && selectedCustomerId ? (
        <div className="animate-fade-in">
          <button onClick={() => setSelectedCustomerId(null)} className="btn btn-secondary mb-md" style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}>← Back to List</button>
          <div className="card mb-md">
            <h3 className="font-bold" style={{ fontSize: '1.25rem' }}>{customers.find(c => c.id === selectedCustomerId)?.name}</h3>
            {customers.find(c => c.id === selectedCustomerId)?.phone && <div className="text-muted mt-xs flex items-center gap-xs"><Phone size={14}/> {customers.find(c => c.id === selectedCustomerId)?.phone}</div>}
            {customers.find(c => c.id === selectedCustomerId)?.measurements && <div className="mt-sm pt-sm" style={{ borderTop: '1px solid #e2e8f0', fontSize: '0.9rem' }}>{customers.find(c => c.id === selectedCustomerId)?.measurements}</div>}
          </div>
          
          <h3 className="font-semibold mb-sm">Order History ({selectedCustomerOrders.length})</h3>
          <div className="flex-col gap-sm">
            {selectedCustomerOrders.map(order => (
               <div key={order.id} className="card" style={{ padding: '0.8rem 1rem' }}>
                 <div className="flex justify-between items-center mb-xs">
                   <div className="font-semibold">{order.itemName}</div>
                   <div className="font-bold">₹{order.price}</div>
                 </div>
                 <div className="text-muted flex justify-between" style={{ fontSize: '0.8rem' }}>
                   <span>{new Date(order.createdAt).toLocaleDateString()}</span>
                   <span className={order.paymentStatus === 'Paid' ? 'text-primary' : ''}>{order.paymentStatus}</span>
                 </div>
               </div>
            ))}
            {selectedCustomerOrders.length === 0 && <div className="text-center text-muted py-md">No past orders.</div>}
          </div>
        </div>
      ) : !isAdding && (
        <>
          <div className="form-group mb-md" style={{ position: 'relative' }}>
            <Search size={18} style={{ position: 'absolute', left: '1rem', top: '0.85rem', color: '#94a3b8' }} />
            <input type="text" className="form-input" style={{ paddingLeft: '2.5rem' }} placeholder="Search customers..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
          </div>

          <div className="card" style={{ padding: '0 1rem' }}>
            {filteredCustomers.length === 0 ? (
              <div className="text-center text-muted py-md" style={{ padding: '2rem 0' }}>No customers found.</div>
            ) : (
              <div className="flex-col">
                {filteredCustomers.map(item => (
                  <div key={item.id} className="list-item" style={{ padding: '1rem 0' }}>
                    <div style={{ flex: 1, cursor: 'pointer' }} onClick={() => setSelectedCustomerId(item.id)}>
                      <div className="font-semibold" style={{ fontSize: '1.05rem' }}>{item.name}</div>
                      {item.phone && <div className="text-muted mt-xs" style={{ fontSize: '0.8rem' }}>{item.phone}</div>}
                    </div>
                    <div className="flex gap-xs">
                      <button onClick={(e) => { e.stopPropagation(); handleEdit(item); }} className="btn-icon"><Edit2 size={18} /></button>
                      <button onClick={(e) => { e.stopPropagation(); handleDelete(item.id); }} className="btn-icon" style={{ color: 'var(--danger-color)' }}><Trash2 size={18} /></button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
