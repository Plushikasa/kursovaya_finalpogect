import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

export default function Dashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user'));
  
  const [tickets, setTickets] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!localStorage.getItem('token')) {
      navigate('/login');
      return;
    }
    fetchTickets();
  }, [navigate]);

  const fetchTickets = async () => {
    try {
      const res = await api.get('/tickets');
      setTickets(res.data);
    } catch (err) {
      setError('Ошибка загрузки заявок');
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/tickets', { title, description });
      setTitle('');
      setDescription('');
      fetchTickets();
    } catch (err) {
      setError('Ошибка создания заявки');
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      await api.patch(`/tickets/${id}/status`, { status: newStatus });
      fetchTickets();
    } catch (err) {
      alert('Ошибка обновления статуса');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Удалить заявку?')) return;
    try {
      await api.delete(`/tickets/${id}`);
      fetchTickets();
    } catch (err) {
      alert('Ошибка удаления');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <div style={{ maxWidth: '800px', margin: '20px auto', fontFamily: 'sans-serif' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #ccc', paddingBottom: '10px' }}>
        <div>
          <h2>Заявки</h2>
          <p style={{ margin: 0, fontSize: '14px', color: 'gray' }}>
            Вы вошли как: <b>{user?.email}</b> ({user?.role})
          </p>
        </div>
        <button onClick={handleLogout} style={{ padding: '8px 16px', cursor: 'pointer' }}>Выйти</button>
      </div>

      {error && <p style={{ color: 'red' }}>{error}</p>}

      <div style={{ margin: '20px 0', padding: '15px', backgroundColor: '#f4f4f9', borderRadius: '8px' }}>
        <h3>Создать новую заявку</h3>
        <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <input 
            type="text" 
            placeholder="Тема (например: Сломался принтер)" 
            value={title} 
            onChange={(e) => setTitle(e.target.value)} 
            required 
            style={{ padding: '8px' }}
          />
          <textarea 
            placeholder="Описание проблемы" 
            value={description} 
            onChange={(e) => setDescription(e.target.value)} 
            required 
            rows="3"
            style={{ padding: '8px' }}
          />
          <button type="submit" style={{ padding: '10px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
            Отправить заявку
          </button>
        </form>
      </div>

      <h3>Список заявок</h3>
      {tickets.length === 0 ? <p>Заявок пока нет.</p> : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {tickets.map((ticket) => (
            <div key={ticket.id} style={{ border: '1px solid #ccc', padding: '15px', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h4 style={{ margin: '0 0 5px 0' }}>{ticket.title}</h4>
                <p style={{ margin: '0 0 5px 0', fontSize: '14px', color: '#555' }}>{ticket.description}</p>
                
                {user?.role === 'ADMIN' && ticket.user && (
                  <p style={{ margin: 0, fontSize: '12px', color: '#888' }}>Автор: {ticket.user.email}</p>
                )}
              </div>
              
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '10px' }}>
                <span style={{ 
                  padding: '4px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold',
                  backgroundColor: ticket.status === 'NEW' ? '#ffeeba' : ticket.status === 'IN_PROGRESS' ? '#b8daff' : '#c3e6cb',
                  color: ticket.status === 'NEW' ? '#856404' : ticket.status === 'IN_PROGRESS' ? '#004085' : '#155724'
                }}>
                  {ticket.status}
                </span>

                {user?.role === 'ADMIN' && (
                  <div style={{ display: 'flex', gap: '5px' }}>
                    <select 
                      value={ticket.status} 
                      onChange={(e) => handleStatusChange(ticket.id, e.target.value)}
                      style={{ padding: '4px' }}
                    >
                      <option value="NEW">NEW</option>
                      <option value="IN_PROGRESS">IN_PROGRESS</option>
                      <option value="CLOSED">CLOSED</option>
                    </select>
                    <button onClick={() => handleDelete(ticket.id)} style={{ backgroundColor: '#dc3545', color: 'white', border: 'none', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer' }}>Удалить</button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}