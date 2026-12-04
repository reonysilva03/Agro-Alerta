import React, { useState } from 'react';
import ReactDOM from 'react-dom/client';
import '../css/app.css';
import App from './AgroAlerta.jsx';
import Login from './Login.jsx';

const SESSION_KEY = 'agro_alerta_session';

function readSession() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY));
  } catch {
    return null;
  }
}

function Root() {
  const [session, setSession] = useState(readSession);

  const login = (user) => {
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    setSession(user);
  };

  const logout = () => {
    localStorage.removeItem(SESSION_KEY);
    setSession(null);
  };

  return session ? <App onLogout={logout} /> : <Login onLogin={login} />;
}

ReactDOM.createRoot(document.getElementById('root')).render(<Root />);
