import { Link } from 'react-router-dom';
import '../styles/footer.css';

function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-section">
          <h3>Цифрова книга рекордів</h3>
          <p>Архів спортивних досягнень та нагород студентів</p>
        </div>
        
        <div className="footer-section">
          <h3>Посилання</h3>
          <ul>
            <li><Link to="/">Головна</Link></li>
            <li><Link to="/records">Каталог</Link></li>
            <li><Link to="/about">Про нас</Link></li>
          </ul>
        </div>
        
        <div className="footer-section">
          <h3>Категорії</h3>
          <ul>
            <li><Link to="/records?category=Спорт">🏆 Спортивні</Link></li>
            <li><Link to="/records?category=Олімпіада">🎓 Олімпіади</Link></li>
            <li><Link to="/records?category=Хакатон">💻 Хакатони</Link></li>
            <li><Link to="/records?category=Творчість">🎨 Творчість</Link></li>
          </ul>
        </div>
        
        <div className="footer-section">
          <h3>Контакти</h3>
          <p>Email: roman.chupyrchuk.23@pnu.edu.ua</p>
          <p>Tel: +380678819408</p>
        </div>
      </div>
      
      <div className="footer-bottom">
        <p>&copy; {currentYear} Digital University Records</p>
      </div>
    </footer>
  );
}

export default Footer;
