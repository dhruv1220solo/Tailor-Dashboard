import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { Home, Shirt, Plus, Scissors, Users, Settings as SettingsIcon, Image as ImageIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import './App.css'; // Empty file, optionally keep for scoping
import Dashboard from './pages/Dashboard';
import NewOrder from './pages/NewOrder';
import Catalog from './pages/Catalog';
import Customers from './pages/Customers';
import Settings from './pages/Settings';
import OrderDetails from './pages/OrderDetails';
import Designs from './pages/Designs';

function BottomNav() {
  const location = useLocation();
  return (
    <div className="bottom-nav">
      <Link to="/" className={`nav-item ${location.pathname === '/' ? 'active' : ''}`}>
        <Home size={22} />
        <span>Orders</span>
      </Link>
      <Link to="/customers" className={`nav-item ${location.pathname === '/customers' ? 'active' : ''}`}>
        <Users size={22} />
        <span>Customers</span>
      </Link>
      <div className="fab-spacer"></div>
      
      <Link to="/new" className="nav-fab-container">
        <div className="nav-fab">
          <Plus size={28} />
        </div>
        <span className="sr-only">New Order</span>
      </Link>
      <Link to="/catalog" className={`nav-item ${location.pathname === '/catalog' ? 'active' : ''}`}>
        <Shirt size={22} />
        <span>Catalog</span>
      </Link>
      <Link to="/designs" className={`nav-item ${location.pathname === '/designs' ? 'active' : ''}`}>
        <ImageIcon size={22} />
        <span>Designs</span>
      </Link>
    </div>
  );
}

function App() {
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    const theme = localStorage.getItem('tailortrack_theme') || 'light';
    const color = localStorage.getItem('tailortrack_color') || 'default';
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.setAttribute('data-color', color);
    
    const timer = setTimeout(() => setShowSplash(false), 2000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <Router>
      {showSplash && (
        <div className="splash-screen">
          <img src="/logo.png" alt="Logo" className="splash-logo" />
          <h1 className="splash-title">Manage Tailoring</h1>
        </div>
      )}

      <div className="app-header">
        <div className="title flex items-center justify-between w-full" style={{ paddingRight: '0.5rem' }}>
          <div className="flex items-center gap-sm">
            <img src="/logo.png" alt="Manage Tailoring Logo" style={{ width: '28px', height: '28px', borderRadius: '4px', objectFit: 'cover' }} />
            <span>Manage Tailoring</span>
          </div>
          <Link to="/settings" style={{ color: 'inherit' }}>
            <SettingsIcon size={24} />
          </Link>
        </div>
      </div>
      
      <div className="main-content">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/new" element={<NewOrder />} />
          <Route path="/catalog" element={<Catalog />} />
          <Route path="/customers" element={<Customers />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/order/:id" element={<OrderDetails />} />
          <Route path="/designs" element={<Designs />} />
        </Routes>
      </div>

      <BottomNav />
    </Router>
  );
}

export default App;
