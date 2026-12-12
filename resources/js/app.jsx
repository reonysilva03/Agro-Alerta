import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import 'leaflet/dist/leaflet.css';
import '../css/app.css';
import App from './AgroAlerta.jsx';
import Login from './Login.jsx';

const SESSION_KEY = 'agro_alerta_session';

function readSession() {
  try {
    const raw = JSON.parse(localStorage.getItem(SESSION_KEY));
    if (!raw || !raw.token || !raw.user) {
      localStorage.removeItem(SESSION_KEY);
      return null;
    }
    return raw;
  } catch {
    localStorage.removeItem(SESSION_KEY);
    return null;
  }
}

function Root() {
  const [session, setSession] = useState(readSession);

  useEffect(() => {
    if (!session?.token) return;

    fetch('/api/me', {
      headers: {
        Authorization: `Bearer ${session.token}`,
        Accept: 'application/json',
      },
    })
      .then((res) => {
        if (!res.ok) throw new Error('Sessão inválida');
        return res.json();
      })
      .then((freshUser) => {
        const updated = { user: freshUser, token: session.token };
        localStorage.setItem(SESSION_KEY, JSON.stringify(updated));
        setSession(updated);
      })
      .catch(() => {
        localStorage.removeItem(SESSION_KEY);
        setSession(null);
      });
  }, []);

  const login = (user, token) => {
    const data = { user, token };
    localStorage.setItem(SESSION_KEY, JSON.stringify(data));
    setSession(data);
  };

  const logout = async () => {
    if (session?.token) {
      try {
        await fetch('/api/logout', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${session.token}`,
            Accept: 'application/json',
          },
        });
      } catch {
        // Ignora erro de rede ao sair
      }
    }
    localStorage.removeItem(SESSION_KEY);
    localStorage.removeItem('agro_token');
    localStorage.removeItem('agro_user');
    setSession(null);
  };

  return session ? (
    <App
      user={session.user}
      token={session.token}
      onLogout={logout}
    />
  ) : (
    <Login onLogin={login} />
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<Root />);
