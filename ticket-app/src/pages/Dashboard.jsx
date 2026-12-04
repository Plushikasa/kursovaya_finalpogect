import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import Modal from '../components/Modal';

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
  const [editError, setEditError] = useState('');
  const [actionError, setActionError] = useState('');
  
  const [filterStatus, setFilterStatus] = useState('ALL');

  const [deleteModal, setDeleteModal] = useState({ isOpen: false, id: null, title: '' });

  const [expandedHistories, setExpandedHistories] = useState([]);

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

  const toggleHistory = (ticketId) => {
    if (expandedHistories.includes(ticketId)) {
      setExpandedHistories(expandedHistories.filter(id => id !== ticketId));
    } else {
      setExpandedHistories([...expandedHistories, ticketId]);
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
    setEditError('');
    try {
      await api.put(`/tickets/${editingTicket.id}`, { 
        title: editingTicket.title, 
        description: editingTicket.description 
      });
      setEditingTicket(null);
      fetchTickets();
    } catch (err) {
      setEditError(err.response?.data?.message || 'Ошибка обновления');
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    setActionError('');
    try {
      await api.patch(`/tickets/${id}/status`, { status: newStatus });
      fetchTickets();
    } catch (err) {
      setActionError(err.response?.data?.message || 'Ошибка смены статуса');
    }
  };

  const confirmDelete = async () => {
    setActionError('');
    try {
      await api.delete(`/tickets/${deleteModal.id}`);
      setDeleteModal({ isOpen: false, id: null, title: '' });
      fetchTickets();
    } catch (err) {
      setActionError(err.response?.data?.message || 'Ошибка удаления');
      setDeleteModal({ isOpen: false, id: null, title: '' });
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const filteredTickets = filterStatus === 'ALL' 
    ? tickets 
    : tickets.filter(t => t.status === filterStatus);

  return (
    <div className="dashboard-container">
      <Modal 
        isOpen={deleteModal.isOpen}
        title="Удаление заявки"
        message={`Вы уверены, что хотите удалить заявку "${deleteModal.title}"? Это действие необратимо.`}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteModal({ isOpen: false, id: null, title: '' })}
      />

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
            <input type="text" className="form-control" placeholder="Тема заявки" value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div className="form-group">
            <textarea className="form-control" placeholder="Описание проблемы" value={description} onChange={(e) => setDescription(e.target.value)} rows="3" />
          </div>
          {error && <div className="field-error" style={{ marginBottom: '10px' }}>{error}</div>}
          <button type="submit" className="btn btn-sm">Отправить заявку</button>
        </form>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
        <h3 style={{ margin: 0 }}>Список заявок</h3>
        
        <div style={{ display: 'flex', gap: '10px' }}>
          <select 
            value={filterStatus} 
            onChange={(e) => setFilterStatus(e.target.value)}
            className="form-control"
            style={{ width: '200px', padding: '8px' }}
          >
            <option value="ALL">Все статусы</option>
            <option value="NEW">Новые</option>
            <option value="IN_PROGRESS">В работе</option>
            <option value="CLOSED">Закрытые</option>
          </select>
        </div>
      </div>
      
      {actionError && <div className="error-msg" style={{ marginBottom: '15px' }}>{actionError}</div>}

      {isLoading ? (
        <p>Загрузка заявок...</p>
      ) : loadError ? (
        <div className="error-msg">
          Ошибка загрузки данных. <button onClick={fetchTickets} style={{ textDecoration: 'underline', border: 'none', background: 'none', cursor: 'pointer', color: '#721c24', fontWeight: 'bold' }}>Повторить</button>
        </div>
      ) : filteredTickets.length === 0 ? (
        <p>Заявок с таким статусом нет.</p>
      ) : (
        filteredTickets.map((ticket) => (
          <div key={ticket.id} className="ticket-card">
            {editingTicket?.id === ticket.id ? (
              <form onSubmit={handleUpdateTicket}>
                <div className="form-group">
                  <input type="text" className="form-control" value={editingTicket.title} onChange={(e) => setEditingTicket({...editingTicket, title: e.target.value})} />
                </div>
                <div className="form-group">
                  <textarea className="form-control" value={editingTicket.description} onChange={(e) => setEditingTicket({...editingTicket, description: e.target.value})} rows="3" />
                </div>
                {editError && <div className="field-error" style={{ marginBottom: '10px' }}>{editError}</div>}
                
                <button type="submit" className="btn btn-sm">Сохранить</button>
                <button onClick={() => { setEditingTicket(null); setEditError(''); }} className="btn btn-sm" style={{ marginLeft: '10px', backgroundColor: '#6c757d' }}>Отмена</button>
              </form>
            ) : (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <h4 style={{ marginBottom: '5px' }}>{ticket.title}</h4>
                    <span style={{ fontSize: '12px', color: '#999' }}>
                      Создана: {new Date(ticket.createdAt).toLocaleString('ru-RU')}
                    </span>
                  </div>
                  <span className={`status-badge status-${ticket.status}`}>
                    {statusTranslations[ticket.status] || ticket.status}
                  </span>
                </div>

                <p className="ticket-desc" style={{ marginTop: '10px' }}>{ticket.description}</p>
                
                <div className="ticket-meta" style={{ borderTop: '1px solid #eee', paddingTop: '10px' }}>
                  {user?.role === 'ADMIN' && ticket.user && (
                    <span>Автор: <b>{ticket.user.fullName}</b></span>
                  )}

                  {ticket.history && ticket.history.length > 0 && (
                    <div style={{ width: '100%', marginTop: '10px' }}>
                      <button 
                        onClick={() => toggleHistory(ticket.id)}
                        style={{ 
                          background: 'none', border: 'none', color: '#007bff', cursor: 'pointer', 
                          padding: 0, fontSize: '13px', textDecoration: 'underline', display: 'flex', alignItems: 'center', gap: '5px' 
                        }}
                      >
                        {expandedHistories.includes(ticket.id) ? '▼ Скрыть историю' : '▶ Показать историю изменений'}
                      </button>

                      {expandedHistories.includes(ticket.id) && (
                        <div style={{ marginTop: '10px', fontSize: '12px', color: '#666', backgroundColor: '#f9f9f9', padding: '10px', borderRadius: '6px' }}>
                          <ul style={{ margin: 0, paddingLeft: '20px' }}>
                            {ticket.history.map((h, index) => (
                              <li key={index} style={{ marginBottom: '5px' }}>
                                Статус изменен на <b>{statusTranslations[h.status] || h.status}</b> — {new Date(h.createdAt).toLocaleString('ru-RU')}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}

                  <div style={{ display: 'flex', gap: '10px', marginLeft: 'auto', alignItems: 'center', marginTop: '10px' }}>
                    {ticket.userId === user?.id && ticket.status === 'NEW' && (
                      <button onClick={() => setEditingTicket(ticket)} className="btn btn-sm" style={{ padding: '4px 10px', fontSize: '12px' }}>Редактировать</button>
                    )}

                    {user?.role === 'ADMIN' && (
                      <>
                        <select 
                          value={ticket.status} 
                          onChange={(e) => handleStatusChange(ticket.id, e.target.value)}
                          style={{ padding: '4px 8px', borderRadius: '4px', border: '1px solid #ccc', fontSize: '13px' }}
                        >
                          <option value="NEW">Новая</option>
                          <option value="IN_PROGRESS">В работе</option>
                          <option value="CLOSED">Закрыта</option>
                        </select>
                        <button 
                          onClick={() => setDeleteModal({ isOpen: true, id: ticket.id, title: ticket.title })} 
                          className="btn btn-sm btn-danger" 
                          style={{ padding: '4px 10px', fontSize: '12px' }}
                        >
                          Удалить
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        ))
      )}
    </div>
  );
}