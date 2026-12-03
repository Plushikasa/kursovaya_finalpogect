import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

const statusTranslations = {
  'NEW': 'Новая',
  'IN_PROGRESS': 'В работе',
  'CLOSED': 'Закрыта'
};

export default function Dashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user'));
  
  const [tickets, setTickets] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [editingTicket, setEditingTicket] = useState(null);

  useEffect(() => {
    if (!localStorage.getItem('token')) {
      navigate('/login');
      return;
    }
    fetchTickets();
  }, [navigate]);

  const fetchTickets = async () => {
    setIsLoading(true);
    setLoadError(false);
    try {
      const res = await api.get('/tickets');
      setTickets(res.data);
    } catch (err) {
      setLoadError(true);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      setError('Заполните тему и описание');
      return;
    }
    try {
      await api.post('/tickets', { title, description });
      setTitle('');
      setDescription('');
      setError('');
      fetchTickets();
    } catch (err) {
      setError('Ошибка при создании заявки');
    }
  };

  const handleUpdateTicket = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/tickets/${editingTicket.id}`, { 
        title: editingTicket.title, 
        description: editingTicket.description 
      });
      setEditingTicket(null);
      fetchTickets();
    } catch (err) {
      alert(err.response?.data?.message || 'Ошибка обновления');
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      await api.patch(`/tickets/${id}/status`, { status: newStatus });
      fetchTickets();
    } catch (err) {
      alert('Ошибка смены статуса');
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Удалить заявку "${title}"?`)) return;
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
    <div className="dashboard-container">
      <div className="header">
        <div>
          <h2>Здравствуйте, {user?.fullName}!</h2>
        </div>
        <button onClick={handleLogout} className="btn btn-sm btn-danger">Выйти</button>
      </div>

      <div style={{ background: 'white', padding: '20px', borderRadius: '12px', marginBottom: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
        <h3 style={{ marginBottom: '15px' }}>Создать новую заявку</h3>
        <form onSubmit={handleCreate}>
          <div className="form-group">
            <input type="text" className="form-control" placeholder="Тема заявки" value={title} onChange={(e) => setTitle(e.target.value)} required />
          </div>
          <div className="form-group">
            <textarea className="form-control" placeholder="Описание проблемы" value={description} onChange={(e) => setDescription(e.target.value)} rows="3" required />
          </div>
          {error && <div className="field-error" style={{ marginBottom: '10px' }}>{error}</div>}
          <button type="submit" className="btn btn-sm">Отправить заявку</button>
        </form>
      </div>

      <h3>Список заявок</h3>
      
      {isLoading ? (
        <p>Загрузка заявок...</p>
      ) : loadError ? (
        <div className="error-msg">
          Ошибка загрузки данных. <button onClick={fetchTickets} style={{ textDecoration: 'underline', border: 'none', background: 'none', cursor: 'pointer', color: '#721c24', fontWeight: 'bold' }}>Повторить</button>
        </div>
      ) : tickets.length === 0 ? (
        <p>Заявок пока нет.</p>
      ) : (
        tickets.map((ticket) => (
          <div key={ticket.id} className="ticket-card">
            {editingTicket?.id === ticket.id ? (
              <form onSubmit={handleUpdateTicket}>
                <div className="form-group">
                  <input type="text" className="form-control" value={editingTicket.title} onChange={(e) => setEditingTicket({...editingTicket, title: e.target.value})} required />
                </div>
                <div className="form-group">
                  <textarea className="form-control" value={editingTicket.description} onChange={(e) => setEditingTicket({...editingTicket, description: e.target.value})} rows="3" required />
                </div>
                <button type="submit" className="btn btn-sm">Сохранить</button>
                <button onClick={() => setEditingTicket(null)} className="btn btn-sm" style={{ marginLeft: '10px', backgroundColor: '#6c757d' }}>Отмена</button>
              </form>
            ) : (
              <>
                <h4>{ticket.title}</h4>
                <p className="ticket-desc">{ticket.description}</p>
                <div className="ticket-meta">
                  <span className={`status-badge status-${ticket.status}`}>
                    {statusTranslations[ticket.status] || ticket.status}
                  </span>
                  
                  {user?.role === 'ADMIN' && ticket.user && (
                    <span>Автор: {ticket.user.fullName}</span>
                  )}

                  {ticket.userId === user?.id && ticket.status === 'NEW' && (
                    <button onClick={() => setEditingTicket(ticket)} className="btn btn-sm" style={{ padding: '4px 10px', fontSize: '12px' }}>Редактировать</button>
                  )}

                  {user?.role === 'ADMIN' && (
                    <div style={{ marginLeft: 'auto', display: 'flex', gap: '10px', alignItems: 'center' }}>
                      <select 
                        value={ticket.status} 
                        onChange={(e) => handleStatusChange(ticket.id, e.target.value)}
                        style={{ padding: '4px 8px', borderRadius: '4px', border: '1px solid #ccc' }}
                      >
                        <option value="NEW">Новая</option>
                        <option value="IN_PROGRESS">В работе</option>
                        <option value="CLOSED">Закрыта</option>
                      </select>
                      <button onClick={() => handleDelete(ticket.id, ticket.title)} className="btn btn-sm btn-danger" style={{ padding: '4px 10px', fontSize: '12px' }}>Удалить</button>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        ))
      )}
    </div>
  );
}