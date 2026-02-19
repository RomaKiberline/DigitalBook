import { Link, useNavigate } from 'react-router-dom';
import { useCallback, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useTheme } from '../hooks/useTheme.jsx';
import '../styles/header.css';

function Header() {
  const { isAuthenticated, user, logout, isAdmin } = useAuth();
  const { isDarkMode, toggleDarkMode } = useTheme();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = useCallback(async () => {
    await logout();
    navigate('/');
    setMobileMenuOpen(false);
  }, [logout, navigate]);

  const toggleMobileMenu = () => setMobileMenuOpen(!mobileMenuOpen);
  const closeMobileMenu = () => setMobileMenuOpen(false);

  return (
    <header className="header">
      <div className="header-container">
        <div className="header-brand">
          <Link to="/" className="logo" onClick={closeMobileMenu}>
            🏆 Цифрова книга рекордів
          </Link>
        </div>
        
        <nav className="header-nav">
          <Link to="/">Головна</Link>
          <Link to="/records">Каталог</Link>
          <Link to="/about">Про нас</Link>
        </nav>

        <div className="header-user">
          <button 
            onClick={toggleDarkMode} 
            className="theme-toggle-btn"
            title={isDarkMode ? 'Світлий режим' : 'Темний режим'}
          >
            {isDarkMode ? '☀️' : '🌙'}
          </button>
          <div className="desktop-user-menu">
            {isAuthenticated ? (
              <>
                {isAdmin() && <Link to="/admin" className="admin-link">Адміністратор</Link>}
                {isAdmin() && <Link to="/add-record" className="add-record-link">+ Додати</Link>}
                <span className="user-name">{user?.username || user?.name || 'Користувач'}</span>
                <button onClick={handleLogout} className="logout-btn">Вийти</button>
              </>
            ) : (
              <>
                <Link to="/login" className="login-link">Вхід</Link>
                <Link to="/register" className="register-link">Реєстрація</Link>
              </>
            )}
          </div>
          <button 
            className={`hamburger-btn ${mobileMenuOpen ? 'active' : ''}`}
            onClick={toggleMobileMenu}
            aria-label="Toggle menu"
          >
            <span></span>
            <span></span>
            <span></span>
          </button>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      <div className={`mobile-menu ${mobileMenuOpen ? 'open' : ''}`}>
        <div className="mobile-menu-header">
          <span className="mobile-menu-title">Меню</span>
          <button className="mobile-menu-close" onClick={closeMobileMenu}>✕</button>
        </div>
        <nav className="mobile-nav">
          <Link to="/" onClick={closeMobileMenu}>🏠 Головна</Link>
          <Link to="/records" onClick={closeMobileMenu}>📚 Каталог</Link>
          <Link to="/about" onClick={closeMobileMenu}>ℹ️ Про нас</Link>
          {isAuthenticated && isAdmin() && (
            <Link to="/admin" onClick={closeMobileMenu}>⚙️ Адміністратор</Link>
          )}
          {isAuthenticated && isAdmin() && (
            <Link to="/add-record" onClick={closeMobileMenu}>➕ Додати запис</Link>
          )}
          {isAuthenticated && (
            <div className="mobile-user-info">
              👤 {user?.username || user?.name || 'Користувач'}
            </div>
          )}
        </nav>
        <div className="mobile-menu-footer">
          {isAuthenticated ? (
            <button onClick={handleLogout} className="mobile-logout-btn">
              🚪 Вийти
            </button>
          ) : (
            <div className="mobile-auth-links">
              <Link to="/login" onClick={closeMobileMenu} className="mobile-login-link">🔑 Вхід</Link>
              <Link to="/register" onClick={closeMobileMenu} className="mobile-register-link">📝 Реєстрація</Link>
            </div>
          )}
        </div>
      </div>

      {/* Overlay backdrop */}
      {mobileMenuOpen && (
        <div className="mobile-menu-overlay" onClick={closeMobileMenu}></div>
      )}
    </header>
  );
}

export default Header;
