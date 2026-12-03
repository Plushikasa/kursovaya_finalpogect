import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import Toast from '../components/Toast';

const EyeIcon = ({ isOpen }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    {isOpen ? (
      <>
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
        <circle cx="12" cy="12" r="3" />
      </>
    ) : (
      <>
        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
        <line x1="1" y1="1" x2="23" y2="23" />
      </>
    )}
  </svg>
);

export default function Register() {
  const [formData, setFormData] = useState({ email: '', password: '', fullName: '', phone: '' });
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  // Состояние для ошибок конкретных полей
  const [fieldErrors, setFieldErrors] = useState({});
  const [globalError, setGlobalError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    // Очищаем ошибку поля при вводе
    if (fieldErrors[e.target.name]) {
      setFieldErrors({ ...fieldErrors, [e.target.name]: '' });
    }
  };

  const validate = () => {
    const errors = {};
    if (!formData.fullName.trim()) errors.fullName = 'Введите ФИО';
    if (!formData.phone.trim()) errors.phone = 'Введите телефон';
    if (!formData.email.trim()) {
      errors.email = 'Введите email';
    } else if (/[а-яА-ЯёЁ]/.test(formData.email)) {
      errors.email = 'Email должен быть на латинице';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = 'Введите корректный email';
    }

    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;
    if (!formData.password) {
      errors.password = 'Введите пароль';
    } else if (!passwordRegex.test(formData.password)) {
      errors.password = 'Пароль должен содержать 8+ символов, заглавные, строчные, цифры и спецсимвол';
    }

    if (!confirmPassword) {
      errors.confirmPassword = 'Повторите пароль';
    } else if (formData.password !== confirmPassword) {
      errors.confirmPassword = 'Пароли не совпадают';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setGlobalError('');

    if (!validate()) return;

    setIsLoading(true);
    try {
      await api.post('/auth/register', formData); 
      const loginRes = await api.post('/auth/login', { email: formData.email, password: formData.password });
      localStorage.setItem('token', loginRes.data.token);
      localStorage.setItem('user', JSON.stringify(loginRes.data.user));
      setToast({ message: 'Добро пожаловать!', type: 'success' });
      setTimeout(() => navigate('/dashboard'), 1000);
    } catch (err) {
      setGlobalError(err.response?.data?.message || 'Ошибка сервера');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-container">
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
      
      <div className="auth-card">
        <h2>Регистрация</h2>
        
        {globalError && <div className="error-msg">{globalError}</div>}
        
        {/* noValidate отключает встроенные браузерные подсказки */}
        <form onSubmit={handleRegister} noValidate>
          
          <div className="form-group">
            <label>ФИО</label>
            <input type="text" name="fullName" className={`form-control ${fieldErrors.fullName ? 'invalid' : ''}`} onChange={handleChange} />
            {fieldErrors.fullName && <span className="field-error">{fieldErrors.fullName}</span>}
          </div>

          <div className="form-group">
            <label>Телефон</label>
            <input type="tel" name="phone" className={`form-control ${fieldErrors.phone ? 'invalid' : ''}`} onChange={handleChange} placeholder="+7 (999) 000-00-00" />
            {fieldErrors.phone && <span className="field-error">{fieldErrors.phone}</span>}
          </div>

          <div className="form-group">
            <label>Email (только латиница)</label>
            <input type="text" name="email" className={`form-control ${fieldErrors.email ? 'invalid' : ''}`} onChange={handleChange} />
            {fieldErrors.email && <span className="field-error">{fieldErrors.email}</span>}
          </div>
          
          <div className="form-group">
            <label>Пароль</label>
            <div style={{ position: 'relative' }}>
              <input 
                type={showPassword ? "text" : "password"} 
                name="password" 
                className={`form-control ${fieldErrors.password ? 'invalid' : ''}`} 
                onChange={handleChange} 
                style={{ paddingRight: '40px' }}
              />
              <button type="button" onClick={() => setShowPassword(!showPassword)} style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#666', display: 'flex', alignItems: 'center' }}>
                <EyeIcon isOpen={showPassword} />
              </button>
            </div>
            {fieldErrors.password ? (
              <span className="field-error">{fieldErrors.password}</span>
            ) : (
              <small style={{ fontSize: '11px', color: '#666', display: 'block', marginTop: '5px' }}>Мин. 8 символов, A-z, 0-9, любой спецсимвол</small>
            )}
          </div>

          <div className="form-group">
            <label>Повторите пароль</label>
            <div style={{ position: 'relative' }}>
              <input 
                type={showConfirmPassword ? "text" : "password"} 
                className={`form-control ${fieldErrors.confirmPassword ? 'invalid' : ''}`} 
                value={confirmPassword} 
                onChange={(e) => { setConfirmPassword(e.target.value); if (fieldErrors.confirmPassword) setFieldErrors({ ...fieldErrors, confirmPassword: '' }); }} 
                style={{ paddingRight: '40px' }}
              />
              <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#666', display: 'flex', alignItems: 'center' }}>
                <EyeIcon isOpen={showConfirmPassword} />
              </button>
            </div>
            {fieldErrors.confirmPassword && <span className="field-error">{fieldErrors.confirmPassword}</span>}
          </div>

          <button type="submit" className="btn" disabled={isLoading}>
            {isLoading ? 'Регистрация...' : 'Зарегистрироваться'}
          </button>
        </form>
        <p style={{ textAlign: 'center', marginTop: '15px', fontSize: '14px' }}>
          Уже есть аккаунт? <Link to="/login">Войти</Link>
        </p>
      </div>
    </div>
  );
}