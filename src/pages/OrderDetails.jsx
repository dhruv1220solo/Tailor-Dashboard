import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getOrders, getCustomers, updateOrder, deleteOrder } from '../utils/storage';
import { IndianRupee, Clock, CheckCircle2, Calendar, FileText, Image as ImageIcon, ArrowLeft, Edit2, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function OrderDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [customerPhone, setCustomerPhone] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    customerName: '',
    itemName: '',
    price: '',
    paymentStatus: '',
    status: '',
    deliveryDate: '',
    notes: ''
  });

  useEffect(() => {
    loadOrder();
  }, [id]);

  const loadOrder = () => {
    const orders = getOrders();
    const foundOrder = orders.find(o => o.id === id);
    if (foundOrder) {
      setOrder(foundOrder);
      setFormData({
        customerName: foundOrder.customerName || '',
        itemName: foundOrder.itemName || '',
        price: foundOrder.price || '',
        paymentStatus: foundOrder.paymentStatus || 'Unpaid',
        status: foundOrder.status || 'Pending',
        deliveryDate: foundOrder.deliveryDate || '',
        notes: foundOrder.notes || ''
      });
      
      const customers = getCustomers();
      const cust = customers.find(c => c.name.toLowerCase() === foundOrder.customerName.toLowerCase());
      if (cust && cust.phone) {
        setCustomerPhone(cust.phone);
      }
    }
  };

  const handleEditSubmit = (e) => {
    e.preventDefault();
    if (!formData.itemName || !formData.price || !formData.customerName) return;
    updateOrder(order.id, {
      ...formData,
      price: Number(formData.price)
    });
    setIsEditing(false);
    loadOrder();
  };

  const handleDelete = () => {
    if (confirm('Are you sure you want to delete this order?')) {
      deleteOrder(order.id);
      navigate('/');
    }
  };

  if (!order) return <div className="text-center py-xl text-muted">Order not found.</div>;

  return (
    <div className="container animate-fade-in" style={{ paddingBottom: '5rem' }}>
      <div className="flex items-center justify-between mb-md">
        <div className="flex items-center gap-sm">
          <Link to="/" className="btn-icon" style={{ backgroundColor: '#f1f5f9', color: '#334155' }}><ArrowLeft size={20}/></Link>
          <h2 className="font-bold" style={{ fontSize: '1.5rem', margin: 0 }}>Order Info</h2>
        </div>
        {!isEditing && (
          <div className="flex gap-xs">
            <button className="btn-icon" onClick={() => setIsEditing(true)}><Edit2 size={20}/></button>
            <button className="btn-icon" style={{ color: 'var(--danger-color)' }} onClick={handleDelete}><Trash2 size={20}/></button>
          </div>
        )}
      </div>

      {isEditing ? (
        <div className="card animate-fade-in" style={{ padding: '1.25rem' }}>
          <form onSubmit={handleEditSubmit}>
            <div className="form-group mb-sm">
              <label className="form-label">Customer Name</label>
              <input type="text" className="form-input" required value={formData.customerName} onChange={e => setFormData({...formData, customerName: e.target.value})} />
            </div>
            <div className="form-group mb-sm">
              <label className="form-label">Item Name</label>
              <input type="text" className="form-input" required value={formData.itemName} onChange={e => setFormData({...formData, itemName: e.target.value})} />
            </div>
            <div className="form-group mb-sm">
              <label className="form-label">Order Value (₹)</label>
              <input type="number" className="form-input" required min="0" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} />
            </div>
            
            <div className="form-group mb-sm">
              <label className="form-label">Payment Status</label>
              <select className="form-input" value={formData.paymentStatus} onChange={e => setFormData({...formData, paymentStatus: e.target.value})}>
                <option value="Unpaid">Unpaid</option>
                <option value="Paid">Paid</option>
              </select>
            </div>
            
            <div className="form-group mb-sm">
              <label className="form-label">Order Status</label>
              <select className="form-input" value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})}>
                <option value="Pending">Pending</option>
                <option value="Completed">Completed</option>
              </select>
            </div>

            <div className="form-group mb-sm">
              <label className="form-label">Delivery Date</label>
              <input type="date" className="form-input" value={formData.deliveryDate} onChange={e => setFormData({...formData, deliveryDate: e.target.value})} />
            </div>
            
            <div className="form-group mb-md">
              <label className="form-label">Notes</label>
              <textarea className="form-input" rows="3" value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})}></textarea>
            </div>

            <div className="flex gap-sm">
              <button type="button" className="btn btn-secondary w-full" onClick={() => setIsEditing(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary w-full">Save Changes</button>
            </div>
          </form>
        </div>
      ) : (
        <>
          <div className="card mb-md">
        <div className="flex justify-between items-start mb-sm">
          <div>
            <div className="font-bold" style={{ fontSize: '1.4rem' }}>{order.customerName}</div>
            {customerPhone && <div className="text-muted" style={{ fontSize: '0.9rem' }}>Phone: {customerPhone}</div>}
          </div>
          <div className="font-bold text-primary" style={{ fontSize: '1.6rem' }}><span style={{ fontSize: '1.2rem' }}>₹</span>{order.price}</div>
        </div>
        
        <div style={{ padding: '0.75rem 0', borderTop: '1px solid #e2e8f0', borderBottom: '1px solid #e2e8f0' }}>
          <div className="font-semibold" style={{ fontSize: '1.1rem', marginBottom: '0.3rem' }}>{order.itemName}</div>
          <div className="text-muted" style={{ fontSize: '0.85rem' }}>Created: {new Date(order.createdAt).toLocaleDateString()}</div>
        </div>

        <div className="flex justify-between mt-sm">
          <div className="flex items-center gap-xs">
            <span className={`badge ${order.status === 'Completed' ? 'badge-success' : 'badge-warning'}`} style={{ border: 'none', padding: '0.4rem 0.6rem' }}>
               {order.status === 'Completed' ? <CheckCircle2 size={14}/> : <Clock size={14}/>} {order.status}
            </span>
          </div>
          <div className="flex items-center gap-xs">
            <span className={`badge ${order.paymentStatus === 'Paid' ? 'badge-primary' : 'badge-secondary'}`} style={{ border: 'none', padding: '0.4rem 0.6rem' }}>
               <IndianRupee size={14}/> {order.paymentStatus}
            </span>
          </div>
        </div>
      </div>

      {order.deliveryDate && (
        <div className="card mb-md flex items-center gap-sm">
          <div className="btn-icon text-primary" style={{ backgroundColor: '#f0fdf4' }}><Calendar size={20}/></div>
          <div>
            <div className="font-semibold">Expected Delivery Date</div>
            <div className="text-muted">{new Date(order.deliveryDate).toLocaleDateString()}</div>
          </div>
        </div>
      )}

      {order.notes && (
        <div className="card mb-md flex items-start gap-sm">
          <div className="btn-icon text-muted" style={{ backgroundColor: '#f8fafc' }}><FileText size={20}/></div>
          <div style={{ width: '100%' }}>
            <div className="font-semibold mb-xs">Additional Notes</div>
            <div style={{ whiteSpace: 'pre-wrap', fontSize: '0.95rem', lineHeight: 1.5 }}>
              {order.notes}
            </div>
          </div>
        </div>
      )}

      {order.designImage && (
        <div className="card mb-md">
          <div className="flex items-center gap-sm mb-sm font-semibold">
            <ImageIcon className="text-primary" size={20} /> Design Request Attached
          </div>
          <div style={{ borderRadius: 'var(--border-radius-md)', overflow: 'hidden', border: '1px solid #e2e8f0' }}>
            <img src={order.designImage} alt="Design attachment" style={{ width: '100%', display: 'block' }} />
          </div>
        </div>
      )}
        </>
      )}
    </div>
  );
}
