
import React, { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);

export default function App() {
  const [session, setSession] = useState(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => setSession(session)
    );

    return () => listener.subscription.unsubscribe();
  }, []);

  async function login(e) {
    e.preventDefault();
    setMessage('');
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password
    });
    if (error) setMessage(error.message);
  }

  async function logout() {
    await supabase.auth.signOut();
  }

  if (loading) return <main style={styles.page}>Loading Alpha Gym...</main>;

  if (!session) {
    return (
      <main style={styles.page}>
        <form onSubmit={login} style={styles.card}>
          <h1>🌌 ALPHA GYM</h1>
          <p>Gym Management System</p>
          <h2>Owner Login</h2>
          <input
            style={styles.input}
            type="email"
            placeholder="Email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
          />
          <input
            style={styles.input}
            type="password"
            placeholder="Password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
          />
          <button style={styles.button} type="submit">Login</button>
          {message && <p style={{ color: '#ff8585' }}>{message}</p>}
        </form>
      </main>
    );
  }

  return (
    <main style={styles.page}>
      <section style={styles.card}>
        <h1>🌌 ALPHA GYM</h1>
        <h2>Welcome, Gym Owner!</h2>
        <p>{session.user.email}</p>
        <p>Login successful.</p>
        <button style={styles.button} onClick={logout}>Logout</button>
      </section>
    </main>
  );
}

const styles = {
  page: {
    minHeight: '100vh',
    display: 'grid',
    placeItems: 'center',
    background: 'radial-gradient(circle at top, #253b70, #080d20 65%)',
    color: 'white',
    fontFamily: 'Arial, sans-serif',
    padding: 20
  },
  card: {
    width: 'min(360px, 100%)',
    boxSizing: 'border-box',
    padding: 30,
    borderRadius: 18,
    background: 'rgba(20, 29, 57, 0.95)',
    border: '1px solid #52649a',
    boxShadow: '0 15px 50px #0008',
    textAlign: 'center'
  },
  input: {
    width: '100%',
    boxSizing: 'border-box',
    padding: 13,
    margin: '9px 0',
    borderRadius: 8,
    border: '1px solid #52649a',
    background: '#101a35',
    color: 'white'
  },
  button: {
    width: '100%',
    padding: 13,
    marginTop: 12,
    border: 0,
    borderRadius: 8,
    background: '#795cff',
    color: 'white',
    fontWeight: 'bold',
    cursor: 'pointer'
  }
};
