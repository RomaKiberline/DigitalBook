import { useState, useCallback } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import '../styles/auth.css';

function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);

  // Get the intended destination from location state, or default to home
  const from = location.state?.from?.pathname || '/';

  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  }, []);

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(formData.username, formData.password);
      // Redirect back to the page user was trying to access
      navigate(from, { replace: true });
    } catch (err) {
      setError('Помилка входу. Перевіріть username та пароль.');
    } finally {
      setLoading(false);
    }
  }, [formData, login, navigate, from]);

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1>Вхід</h1>
        <p className="auth-subtitle">Увійдіть в свій акаунт</p>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label>Username</label>
            <input
              type="text"
              name="username"
              value={formData.username}
              onChange={handleChange}
              placeholder="your_username"
              required
            />
          </div>

          <div className="form-group password-field">
            <label>Пароль</label>
            <div className="password-input-wrapper">
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                required
              />
              <button
                type="button"
                className="toggle-password"
                onClick={() => setShowPassword(!showPassword)}
                title={showPassword ? 'Приховати пароль' : 'Показати пароль'}
              >
                {showPassword ? '🙈' : '👁️'}
              </button>
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn btn-primary btn-full">
            {loading ? 'Вхід...' : 'Вхід'}
          </button>
        </form>

        <div className="auth-footer">
          <p>Немаєте акаунту? <Link to="/register">Реєстрація</Link></p>
        </div>
      </div>
    </div>
  );
}

export default Login;
