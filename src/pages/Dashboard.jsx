import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getOrders, updateOrderStatus } from '../utils/storage';
import { Clock, CheckCircle2, IndianRupee, TrendingUp, Image as ImageIcon, Calendar as CalendarIcon, X, Bell } from 'lucide-react';

export default function Dashboard() {
  const [orders, setOrders] = useState([]);
  const [selectedImage, setSelectedImage] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = () => {
    setOrders(getOrders());
  };

  const handleTogglePayment = (id, currentStatus) => {
    const newStatus = currentStatus === 'Paid' ? 'Unpaid' : 'Paid';
    updateOrderStatus(id, { paymentStatus: newStatus });
    loadOrders();
  };

  const handleToggleStatus = (id, currentStatus) => {
    const newStatus = currentStatus === 'Pending' ? 'Completed' : 'Pending';
    updateOrderStatus(id, { status: newStatus });
    loadOrders();
  };

  return (
    <div className="container animate-fade-in" style={{ paddingBottom: '5rem', paddingTop: '1.5rem' }}>
      {selectedImage && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.85)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
          <button onClick={() => setSelectedImage(null)} style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'none', border: 'none', color: 'white', cursor: 'pointer' }}><X size={32} /></button>
          <img src={selectedImage} alt="Enlarged design" style={{ maxWidth: '100%', maxHeight: '90vh', objectFit: 'contain', borderRadius: 'var(--border-radius-md)' }} />
        </div>
      )}
      
      <div style={{ marginBottom: '2.5rem' }}>
        <h1 className="font-bold text-muted mb-xs" style={{ fontSize: '0.8rem', letterSpacing: '2px', textTransform: 'uppercase' }}>Good morning</h1>
        <h2 className="font-bold text-main" style={{ fontSize: '2.25rem', lineHeight: '1.1', letterSpacing: '-0.5px' }}>Master Tailor</h2>
      </div>

      {(() => {
        const today = new Date().toISOString().split('T')[0];
        const dueToday = orders.filter(o => o.deliveryDate === today && o.status !== 'Completed');
        if (dueToday.length > 0) {
          return (
            <div className="card animate-fade-in mb-xl" style={{ borderLeft: '4px solid var(--primary-color)', backgroundColor: '#e0e7ff', padding: '1rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ backgroundColor: 'white', padding: '0.5rem', borderRadius: '50%', color: 'var(--primary-dark)', display: 'flex' }}>
                <Bell size={20} />
              </div>
              <div>
                <div className="font-bold" style={{ color: 'var(--primary-dark)', fontSize: '0.95rem' }}>Action required</div>
                <div style={{ color: 'var(--text-main)', fontSize: '0.85rem' }}>You have {dueToday.length} order{dueToday.length > 1 ? 's' : ''} due today!</div>
              </div>
            </div>
          );
        }
        return null;
      })()}

      <div className="flex gap-sm mb-xl" style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch', paddingBottom: '0.5rem', margin: '0 -1rem', padding: '0 1rem' }}>
        <div className="card" style={{ flex: '1 0 auto', minWidth: '140px', background: 'linear-gradient(135deg, var(--primary-color), var(--primary-dark))', color: 'white', border: 'none' }}>
          <div style={{ fontSize: '0.8rem', opacity: 0.8, marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '1px' }}>Total Orders</div>
          <div className="font-bold" style={{ fontSize: '3rem', lineHeight: 1 }}>{orders.length}</div>
        </div>
        <div className="card" style={{ flex: '1 0 auto', minWidth: '140px' }}>
          <div className="text-muted font-bold" style={{ fontSize: '0.8rem', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '1px' }}>In Progress</div>
          <div className="font-bold" style={{ fontSize: '2.5rem', lineHeight: 1, color: 'var(--text-main)' }}>{orders.filter(o => o.status === 'Pending').length}</div>
        </div>
      </div>

      <div className="flex justify-between items-center mb-md">
        <h3 className="font-bold" style={{ fontSize: '1.25rem', color: 'var(--text-main)' }}>Active Commissions</h3>
        <span className="text-muted" style={{ fontSize: '0.85rem' }}>Recent first</span>
      </div>

      {orders.length === 0 ? (
        <div className="card text-center" style={{ padding: '2.5rem 1rem' }}>
          <div className="text-muted mb-md">No orders found.</div>
          <Link to="/new" className="btn btn-primary">Create New Order</Link>
        </div>
      ) : (
        <div className="flex flex-col gap-md">
          {orders.map(order => (
            <div 
              key={order.id} 
              className="card" 
              style={{ cursor: 'pointer', border: 'none', backgroundColor: 'var(--bg-card)', padding: '1.5rem', borderRadius: '1rem', borderLeft: `4px solid ${order.status === 'Completed' ? 'var(--success-color)' : 'var(--secondary-color)'}` }}
              onClick={() => navigate(`/order/${order.id}`)}
            >
              <div className="flex justify-between items-start mb-sm">
                <div>
                  <h4 className="font-bold" style={{ fontSize: '1.1rem', marginBottom: '0.2rem' }}>{order.customerName}</h4>
                  <div className="text-muted" style={{ fontSize: '0.9rem' }}>{order.itemName}</div>
                </div>
                <div className="text-right">
                  <div className="font-bold" style={{ fontSize: '1.1rem' }}>₹{order.price}</div>
                  <div style={{ fontSize: '0.75rem', fontWeight: 600, color: order.paymentStatus === 'Paid' ? 'var(--success-color)' : 'var(--danger-color)' }}>
                    {order.paymentStatus}
                  </div>
                </div>
              </div>

              {(order.deliveryDate || order.designImage) && (
                <div className="flex gap-sm mb-sm mt-md" style={{ padding: '0.75rem', backgroundColor: 'var(--bg-color)', borderRadius: 'var(--border-radius-sm)' }}>
                  {order.deliveryDate && (
                    <div className="flex items-center gap-xs text-primary" style={{ fontSize: '0.85rem', fontWeight: 600 }}>
                      <CalendarIcon size={14} /> Due: {new Date(order.deliveryDate).toLocaleDateString()}
                    </div>
                  )}
                  {order.deliveryDate && order.designImage && <span className="text-muted">|</span>}
                  {order.designImage && (
                    <div 
                      className="flex items-center gap-xs text-primary" 
                      style={{ fontSize: '0.85rem', fontWeight: 600 }}
                      onClick={(e) => { e.stopPropagation(); setSelectedImage(order.designImage); }}
                    >
                      <ImageIcon size={14} /> View Design
                    </div>
                  )}
                </div>
              )}

              <div className="flex justify-between items-center mt-md pt-md" style={{ borderTop: '1px solid var(--border-light)' }}>
                <button 
                  onClick={(e) => { e.stopPropagation(); handleTogglePayment(order.id, order.paymentStatus); }}
                  className={`badge ${order.paymentStatus === 'Paid' ? 'badge-success' : 'badge-warning'}`}
                  style={{ border: 'none', cursor: 'pointer', padding: '0.4rem 0.75rem' }}
                >
                  <IndianRupee size={12} /> {order.paymentStatus}
                </button>
                
                <button 
                  onClick={(e) => { e.stopPropagation(); handleToggleStatus(order.id, order.status); }}
                  style={{ 
                    border: '1px solid var(--border-light)', cursor: 'pointer', padding: '0.4rem 0.75rem', 
                    borderRadius: 'var(--border-radius-full)', fontSize: '0.75rem', fontWeight: 600,
                    display: 'flex', alignItems: 'center', gap: '0.25rem',
                    backgroundColor: order.status === 'Completed' ? 'var(--bg-color)' : 'transparent',
                    color: 'var(--text-main)',
                    fontFamily: 'Manrope, sans-serif'
                  }}
                >
                  {order.status === 'Pending' ? <CheckCircle2 size={14} /> : <Clock size={14} />}
                  Mark {order.status === 'Pending' ? 'Completed' : 'Pending'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
