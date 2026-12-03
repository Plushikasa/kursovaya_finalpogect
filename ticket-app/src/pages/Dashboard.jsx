import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Dashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user'));

  useEffect(() => {
    // Если нет токена, выкидываем на страницу входа
    if (!localStorage.getItem('token')) {
      navigate('/login');
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <div style={{ padding: '20px' }}>
      <h1>Личный кабинет</h1>
      <p>Добро пожаловать, {user?.email}!</p>
      <p>Ваша роль: <b>{user?.role}</b></p>
      <button onClick={handleLogout}>Выйти</button>
      <hr />
      <p><i>Здесь скоро появится список заявок...</i></p>
    </div>
  );
}