export default function Toast({ message, type, onClose }) {
  if (!message) return null;
  return (
    <div style={{
      position: 'fixed', top: '20px', right: '20px', padding: '15px 20px',
      backgroundColor: type === 'error' ? '#f8d7da' : '#d4edda',
      color: type === 'error' ? '#721c24' : '#155724',
      borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
      zIndex: 1000, display: 'flex', alignItems: 'center', gap: '15px',
      border: `1px solid ${type === 'error' ? '#f5c6cb' : '#c3e6cb'}`
    }}>
      {message}
      <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '20px', lineHeight: 1 }}>×</button>
    </div>
  );
}