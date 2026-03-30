import { Image as ImageIcon, Trash2, Plus } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { getDesigns, saveDesign, deleteDesign } from '../utils/storage';

export default function Designs() {
  const [designs, setDesigns] = useState([]);
  const [selectedImage, setSelectedImage] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    setDesigns(getDesigns());
  }, []);

  const handleDelete = (id, e) => {
    e.stopPropagation();
    if (confirm("Remove this design from your gallery?")) {
      deleteDesign(id);
      setDesigns(getDesigns());
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const title = prompt("Enter a brief title for this design:") || "Custom Design";

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const MAX_WIDTH = 800;
        const MAX_HEIGHT = 800;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) { height *= MAX_WIDTH / width; width = MAX_WIDTH; }
        } else {
          if (height > MAX_HEIGHT) { width *= MAX_HEIGHT / height; height = MAX_HEIGHT; }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        
        const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
        saveDesign({ src: dataUrl, title, isDefault: false });
        setDesigns(getDesigns());
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
    e.target.value = null;
  };

  return (
    <div className="container animate-fade-in" style={{ paddingBottom: '5rem' }}>
      <div className="flex justify-between items-center mb-md">
        <div className="flex items-center gap-sm">
          <ImageIcon size={24} className="text-primary" />
          <h2 className="font-bold" style={{ fontSize: '1.5rem', margin: 0 }}>Gallery</h2>
        </div>
        <button className="btn-icon text-primary" style={{ backgroundColor: '#e0e7ff' }} onClick={() => fileInputRef.current?.click()}>
          <Plus size={20} />
        </button>
        <input type="file" accept="image/*" className="hidden" ref={fileInputRef} onChange={handleImageUpload} style={{ display: 'none' }} />
      </div>

      <p className="text-muted mb-md">
        Use these high-quality premium designs as references for your customers. Tap + to add your own!
      </p>

      {designs.length === 0 ? (
        <div className="text-center text-muted py-xl">No designs found. Add one!</div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '1rem' }}>
          {designs.map(img => (
            <div 
              key={img.id} 
              className="card" 
              style={{ padding: '0.5rem', cursor: 'pointer', margin: 0, overflow: 'hidden', position: 'relative' }}
              onClick={() => setSelectedImage(img.src)}
            >
              <div style={{ borderRadius: 'var(--border-radius-sm)', overflow: 'hidden', height: '200px', marginBottom: '0.5rem', backgroundColor: '#e2e8f0' }}>
                 <img src={img.src} alt={img.title} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} loading="lazy" />
              </div>
              <div className="flex justify-between items-center px-xs">
                <div className="font-semibold" style={{ fontSize: '0.85rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{img.title}</div>
                <button onClick={(e) => handleDelete(img.id, e)} className="btn-icon" style={{ padding: '4px', color: 'var(--danger-color)' }}><Trash2 size={16}/></button>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedImage && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.85)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }} onClick={() => setSelectedImage(null)}>
          <img src={selectedImage} alt="Enlarged design" style={{ maxWidth: '100%', maxHeight: '90vh', objectFit: 'contain', borderRadius: 'var(--border-radius-md)' }} onClick={e => e.stopPropagation()} />
        </div>
      )}
    </div>
  );
}
