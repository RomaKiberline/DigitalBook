import React, { Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './hooks/useTheme.jsx';
import { AuthProvider } from './hooks/useAuth.jsx';
import Header from './components/Header';
import Footer from './components/Footer';
import ErrorBoundary from './components/ErrorBoundary';
import CursorSpotlight from './components/CursorSpotlight.jsx';
import Home from './pages/Home';
import RecordsNew from './pages/RecordsNew';
import Login from './pages/Login';
import Register from './pages/Register';
import './styles/main.css';

const RecordDetails = React.lazy(() => 
  import('./pages/RecordDetails').catch(() => ({
    default: () => <div className="error">Сторінка деталей недоступна</div>
  }))
);
const AddRecord = React.lazy(() => 
  import('./pages/AddRecord').catch(() => ({
    default: () => <div className="error">Сторінка додавання недоступна</div>
  }))
);
const AdminPanel = React.lazy(() => 
  import('./pages/AdminPanel').catch(() => ({
    default: () => <div className="error">Адмін панель недоступна</div>
  }))
);
const About = React.lazy(() => 
  import('./pages/About').catch(() => ({
    default: () => <div className="error">Сторінка "Про нас" недоступна</div>
  }))
);

const Faculty = React.lazy(() => 
  import('./pages/Faculty').catch(() => ({
    default: () => <div className="error">Сторінка факультету недоступна</div>
  }))
);

const EditRecord = React.lazy(() => 
  import('./pages/EditRecord').catch(() => ({
    default: () => <div className="error">Сторінка редагування недоступна</div>
  }))
);

const LoadingComponent = () => (
  <div className="loading" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
    <div style={{ textAlign: 'center' }}>
      <div style={{ fontSize: '3rem', marginBottom: '20px' }}>⏳</div>
      <p style={{ fontSize: '1.2rem', color: '#666' }}>Завантаження...</p>
    </div>
  </div>
);

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ErrorBoundary>
          <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
            <div className="app">
              <Header />
              <main>
                <Suspense fallback={<LoadingComponent />}>
                  <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/records" element={<RecordsNew />} />
                    <Route path="/record/:id" element={<RecordDetails />} />
                    <Route path="/edit-record/:id" element={<EditRecord />} />
                    <Route path="/add-record" element={<AddRecord />} />
                    <Route path="/admin" element={<AdminPanel />} />
                    <Route path="/about" element={<About />} />
                    <Route path="/faculty/:facultyName" element={<Faculty />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="*" element={
                      <div className="container" style={{ textAlign: 'center', padding: '50px 20px' }}>
                        <h1>Сторінку не знайдено</h1>
                        <p>Такої сторінки не існує</p>
                        <button onClick={() => window.location.href = '/'} className="btn btn-primary">
                          На головну
                        </button>
                      </div>
                    } />
                  </Routes>
                </Suspense>
              </main>
              <Footer />
            </div>
          </Router>
        </ErrorBoundary>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
