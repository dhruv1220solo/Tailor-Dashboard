import { useRef, useState } from 'react';
import { exportData, importData } from '../utils/storage';
import { Download, Upload, Settings as SettingsIcon, Moon, Sun, Palette } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Settings() {
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  const [theme, setTheme] = useState(localStorage.getItem('tailortrack_theme') || 'light');
  const [color, setColor] = useState(localStorage.getItem('tailortrack_color') || 'default');

  const handleThemeChange = (newTheme) => {
    setTheme(newTheme);
    localStorage.setItem('tailortrack_theme', newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);
  };

  const handleColorChange = (newColor) => {
    setColor(newColor);
    localStorage.setItem('tailortrack_color', newColor);
    document.documentElement.setAttribute('data-color', newColor);
  };

  const handleRestore = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const success = importData(event.target.result);
      if (success) {
        alert("Backup restored successfully!");
        navigate('/');
      } else {
        alert("Error: Invalid backup file.");
      }
      e.target.value = null; // reset input
    };
    reader.readAsText(file);
  };

  return (
    <div className="container animate-fade-in">
      <div className="flex items-center gap-sm mb-md">
        <SettingsIcon size={24} className="text-primary" />
        <h2 className="font-bold" style={{ fontSize: '1.5rem', margin: 0 }}>Settings</h2>
      </div>

      <div className="card mb-md">
        <h3 className="font-semibold mb-sm" style={{ borderBottom: '1px solid rgba(148, 163, 184, 0.2)', paddingBottom: '0.5rem', color: 'var(--text-muted)' }}>Appearance</h3>

        <div className="mb-md">
          <div className="flex items-center gap-xs mb-sm text-muted font-semibold" style={{ fontSize: '0.9rem' }}><Moon size={16} /> Theme Mode</div>
          <div className="flex gap-sm">
            <button onClick={() => handleThemeChange('light')} className={`btn flex-1 ${theme === 'light' ? 'btn-primary' : 'btn-secondary'}`} style={{ padding: '0.6rem' }}><Sun size={18} /> Light</button>
            <button onClick={() => handleThemeChange('dark')} className={`btn flex-1 ${theme === 'dark' ? 'btn-primary' : 'btn-secondary'}`} style={{ padding: '0.6rem' }}><Moon size={18} /> Dark</button>
          </div>
        </div>

        <div>
          <div className="flex items-center gap-xs mb-sm text-muted font-semibold" style={{ fontSize: '0.9rem' }}><Palette size={16} /> Primary Color</div>
          <div className="flex gap-sm">
            <button onClick={() => handleColorChange('default')} className="btn-icon" style={{ backgroundColor: color === 'default' ? 'var(--primary-color)' : 'transparent', border: color === 'default' ? '2px solid var(--primary-color)' : '2px solid transparent', opacity: color === 'default' ? 1 : 0.8 }}>
              <div style={{ width: '24px', height: '24px', borderRadius: '50%', backgroundColor: '#4f46e5', border: '2px solid white' }}></div>
            </button>
            <button onClick={() => handleColorChange('rose')} className="btn-icon" style={{ backgroundColor: color === 'rose' ? 'var(--primary-color)' : 'transparent', border: color === 'rose' ? '2px solid var(--primary-color)' : '2px solid transparent', opacity: color === 'rose' ? 1 : 0.8 }}>
              <div style={{ width: '24px', height: '24px', borderRadius: '50%', backgroundColor: '#e11d48', border: '2px solid white' }}></div>
            </button>
            <button onClick={() => handleColorChange('emerald')} className="btn-icon" style={{ backgroundColor: color === 'emerald' ? 'var(--primary-color)' : 'transparent', border: color === 'emerald' ? '2px solid var(--primary-color)' : '2px solid transparent', opacity: color === 'emerald' ? 1 : 0.8 }}>
              <div style={{ width: '24px', height: '24px', borderRadius: '50%', backgroundColor: '#059669', border: '2px solid white' }}></div>
            </button>
          </div>
        </div>
      </div>

      <div className="card">
        <h3 className="font-semibold mb-sm" style={{ borderBottom: '1px solid rgba(148, 163, 184, 0.2)', paddingBottom: '0.5rem', color: 'var(--text-muted)' }}>Data Management</h3>
        <p className="text-muted mb-md" style={{ fontSize: '0.9rem' }}>
          Safeguard your orders, customers, and catalog by exporting them to your device. You can restore this file anytime.
        </p>

        <div className="flex-col gap-sm">
          <button onClick={exportData} className="btn w-full flex justify-center items-center gap-sm" style={{ backgroundColor: '#f0fdf4', color: '#166534', border: '1px solid #bbf7d0', padding: '1rem', fontSize: '1rem' }}>
            <Download size={20} /> Export Backup (.json)
          </button>

          <button onClick={() => fileInputRef.current?.click()} className="btn w-full flex justify-center items-center gap-sm" style={{ backgroundColor: '#fffbeb', color: '#b45309', border: '1px solid #fde68a', padding: '1rem', fontSize: '1rem' }}>
            <Upload size={20} /> Restore from Backup
          </button>
          <input type="file" accept=".json" style={{ display: 'none' }} ref={fileInputRef} onChange={handleRestore} />
        </div>
      </div>

      <div className="text-center text-muted mt-lg" style={{ fontSize: '0.8rem' }}>
        Manage Tailoring v2.1.69
      </div>
    </div>
  );
}
