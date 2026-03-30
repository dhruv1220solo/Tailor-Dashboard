import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCatalog, saveOrder, getCustomers, getDesigns } from '../utils/storage';
import { Camera, Calendar, X, Upload } from 'lucide-react';

export default function NewOrder() {
  const navigate = useNavigate();
  const [catalog, setCatalog] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [designs, setDesigns] = useState([]);
  const [isNewCustomer, setIsNewCustomer] = useState(true);
  
  const [formData, setFormData] = useState({
    customerName: '',
    customerId: '', 
    itemName: '',
    price: '',
    paymentStatus: 'Unpaid',
    notes: '',
    deliveryDate: '',
    designImage: null
  });
  const fileInputRef = useRef(null);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const MAX_WIDTH = 800;
        const MAX_HEIGHT = 800;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height *= MAX_WIDTH / width;
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width *= MAX_HEIGHT / height;
            height = MAX_HEIGHT;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        
        const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
        setFormData(prev => ({ ...prev, designImage: dataUrl }));
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  };

  useEffect(() => {
    setCatalog(getCatalog());
    setCustomers(getCustomers());
    setDesigns(getDesigns());
  }, []);

  const handleCatalogSelect = (e) => {
    const selectedId = e.target.value;
    if (selectedId) {
      const item = catalog.find(c => c.id === selectedId);
      if (item) {
        setFormData(prev => ({ ...prev, itemName: item.name, price: item.price.toString() }));
      }
    }
  };

  const handleCustomerSelect = (e) => {
    const selectedId = e.target.value;
    if (selectedId === '_new') {
      setIsNewCustomer(true);
      setFormData(prev => ({ ...prev, customerId: '', customerName: '' }));
    } else {
      setIsNewCustomer(false);
      const cust = customers.find(c => c.id === selectedId);
      if (cust) {
        setFormData(prev => ({ ...prev, customerId: cust.id, customerName: cust.name }));
      }
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.customerName || !formData.itemName || !formData.price) return;
    
    saveOrder({
      customerName: formData.customerName,
      itemName: formData.itemName,
      price: Number(formData.price),
      paymentStatus: formData.paymentStatus,
      notes: formData.notes,
      deliveryDate: formData.deliveryDate,
      designImage: formData.designImage,
      status: 'Pending',
      createdAt: new Date().toISOString()
    });
    
    navigate('/');
  };

  return (
    <div className="container animate-fade-in">
      <h2 className="font-bold mb-md" style={{ fontSize: '1.5rem' }}>Create New Order</h2>
      
      <div className="card" style={{ padding: '1.25rem' }}>
        <form onSubmit={handleSubmit}>
          
          <div className="form-group mb-sm">
            <label className="form-label">Customer</label>
            <select className="form-input" style={{ marginBottom: isNewCustomer ? '0.5rem' : '0' }} onChange={handleCustomerSelect} defaultValue="_new">
              <optgroup label="Select actions">
                <option value="_new">+ Add New Customer</option>
              </optgroup>
              <optgroup label="Existing Customers">
                {customers.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </optgroup>
            </select>
            
            {isNewCustomer && (
              <input 
                type="text" 
                className="form-input animate-fade-in" 
                required
                value={formData.customerName}
                onChange={e => setFormData({...formData, customerName: e.target.value})}
                placeholder="Enter customer's name..." 
              />
            )}
          </div>

          <div className="form-group">
            <label className="form-label">Select from Catalog (Optional)</label>
            <select className="form-input" onChange={handleCatalogSelect} defaultValue="">
              <option value="" disabled>-- Choose to auto-fill --</option>
              {catalog.map(item => (
                <option key={item.id} value={item.id}>{item.name} (- ₹{item.price})</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Item / Service Name</label>
            <input 
              type="text" 
              className="form-input" 
              required
              value={formData.itemName}
              onChange={e => setFormData({...formData, itemName: e.target.value})}
              placeholder="e.g. Blouse stitching" 
            />
          </div>

          <div className="form-group">
            <label className="form-label">Order Value (₹)</label>
            <input 
              type="number" 
              className="form-input" 
              required
              min="0"
              value={formData.price}
              onChange={e => setFormData({...formData, price: e.target.value})}
              placeholder="0" 
            />
          </div>

          <div className="form-group">
            <label className="form-label">Payment Status</label>
            <div className="flex gap-sm">
              <button 
                type="button"
                className={`w-full ${formData.paymentStatus === 'Unpaid' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ padding: '0.75rem', borderRadius: 'var(--border-radius-md)', border: formData.paymentStatus === 'Unpaid' ? 'none' : '1px solid #cbd5e1', cursor: 'pointer', fontWeight: 600, color: formData.paymentStatus === 'Unpaid' ? 'white' : 'inherit', transition: 'all 0.2s' }}
                onClick={() => setFormData({...formData, paymentStatus: 'Unpaid'})}
              >
                To be Paid
              </button>
              <button 
                type="button"
                className={`w-full ${formData.paymentStatus === 'Paid' ? 'btn-secondary' : 'btn-secondary'}`}
                style={{ padding: '0.75rem', borderRadius: 'var(--border-radius-md)', border: formData.paymentStatus === 'Paid' ? 'none' : '1px solid #cbd5e1', cursor: 'pointer', fontWeight: 600, color: formData.paymentStatus === 'Paid' ? '#166534' : 'inherit', backgroundColor: formData.paymentStatus === 'Paid' ? '#dcfce7' : 'var(--bg-card)', transition: 'all 0.2s' }}
                onClick={() => setFormData({...formData, paymentStatus: 'Paid'})}
              >
                Already Paid
              </button>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label flex items-center gap-xs"><Calendar size={16}/> Expected Delivery Date</label>
            <input 
              type="date" 
              className="form-input" 
              value={formData.deliveryDate}
              onChange={e => setFormData({...formData, deliveryDate: e.target.value})}
            />
          </div>

          <div className="form-group">
            <label className="form-label flex items-center gap-xs"><Camera size={16}/> Design Request (Optional)</label>
            <input 
              type="file" 
              accept="image/*"
              className="hidden" 
              ref={fileInputRef}
              onChange={handleImageUpload}
              style={{ display: 'none' }}
            />
            
            {!formData.designImage ? (
              <>
                <div 
                  className="upload-dropzone flex-col items-center justify-center gap-sm text-muted mb-sm" 
                  style={{ border: '2px dashed #cbd5e1', borderRadius: 'var(--border-radius-md)', padding: '1.5rem 1rem', cursor: 'pointer', textAlign: 'center', backgroundColor: '#f8fafc', transition: 'all 0.2s' }}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <div style={{ backgroundColor: '#e2e8f0', padding: '0.6rem', borderRadius: '50%', color: '#64748b' }}><Upload size={20} /></div>
                  <div>
                    <div className="font-semibold text-color" style={{ fontSize: '0.9rem' }}>Upload New Image</div>
                  </div>
                </div>

                {designs.length > 0 && (
                  <div>
                    <div className="text-muted mb-xs" style={{ fontSize: '0.8rem' }}>Or pick from gallery:</div>
                    <div className="flex gap-sm pb-sm" style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch', snapType: 'x mandatory' }}>
                      {designs.map(d => (
                        <div 
                          key={d.id} 
                          onClick={() => setFormData({...formData, designImage: d.src})}
                          style={{ flex: '0 0 auto', width: '80px', height: '100px', borderRadius: 'var(--border-radius-sm)', overflow: 'hidden', border: '1px solid #cbd5e1', cursor: 'pointer', position: 'relative' }}
                        >
                          <img src={d.src} alt={d.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} loading="lazy" />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div style={{ position: 'relative', borderRadius: 'var(--border-radius-md)', overflow: 'hidden', border: '1px solid #e2e8f0' }}>
                <img src={formData.designImage} alt="Design preview" style={{ width: '100%', height: 'auto', maxHeight: '250px', objectFit: 'cover', display: 'block' }} />
                <button 
                  type="button"
                  onClick={() => setFormData({...formData, designImage: null})}
                  className="btn-icon"
                  style={{ position: 'absolute', top: '0.5rem', right: '0.5rem', backgroundColor: 'rgba(0,0,0,0.6)', color: 'white' }}
                >
                  <X size={16} />
                </button>
              </div>
            )}
          </div>
          
          <div className="form-group mb-lg">
            <label className="form-label">Additional Notes</label>
            <textarea 
              className="form-input" 
              rows="3"
              style={{ resize: 'none' }}
              value={formData.notes}
              onChange={e => setFormData({...formData, notes: e.target.value})}
              placeholder="Measurements, delivery date, specifics..."
            ></textarea>
          </div>

          <button type="submit" className="btn btn-primary w-full" style={{ padding: '1rem', fontSize: '1.125rem' }}>
            Save Order
          </button>
        </form>
      </div>
    </div>
  );
}
