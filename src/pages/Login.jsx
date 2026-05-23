import { useState } from 'react'
import { supabase } from '../lib/supabase'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleLogin = async (e) => {
  e.preventDefault()
  setLoading(true)
  setError('')

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) {
    setError('Email yoki parol noto\'g\'ri!')
    setLoading(false)
    return
  }

  // Session to'liq o'rnatilishini kutamiz
  await new Promise(resolve => setTimeout(resolve, 1000))

  // Profilni olish
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', data.user.id)
    .single()

  console.log('User ID:', data.user.id)
  console.log('Profile:', profile)
  console.log('Profile error:', profileError)

  if (!profile) {
    console.log('Profil topilmadi, home ga yuborildi')
    window.location.href = '/home'
    return
  }

  if (profile.role === 'admin') {
    window.location.href = '/admin'
  } else if (profile.role === 'helper') {
    window.location.href = '/helper'
  } else {
    window.location.href = '/home'
  }
}

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.title}>🐣 Joja Platform</h1>
        <p style={styles.subtitle}>Tizimga kirish</p>

        <form onSubmit={handleLogin}>
          <div style={styles.field}>
            <label style={styles.label}>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={styles.input}
              placeholder="email@gmail.com"
              required
            />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Parol</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={styles.input}
              placeholder="••••••••"
              required
            />
          </div>

          {error && <p style={styles.error}>{error}</p>}

          <button
            type="submit"
            style={loading ? styles.btnDisabled : styles.btn}
            disabled={loading}
          >
            {loading ? 'Kirish...' : 'Kirish'}
          </button>
        </form>

        <p style={styles.register}>
          Hisobingiz yo'qmi?{' '}
          <a href="/register" style={styles.link}>Ro'yxatdan o'ting</a>
        </p>
      </div>
    </div>
  )
}

const styles = {
  container: {
    minHeight: '100vh',
    background: '#f0f4f0',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '20px',
  },
  card: {
    background: '#ffffff',
    borderRadius: '16px',
    padding: '40px',
    width: '100%',
    maxWidth: '400px',
    boxShadow: '0 4px 24px rgba(0,0,0,0.08)',
  },
  title: {
    fontSize: '28px',
    fontWeight: '800',
    textAlign: 'center',
    color: '#1a2e1a',
    marginBottom: '4px',
  },
  subtitle: {
    textAlign: 'center',
    color: '#6b7c6b',
    marginBottom: '32px',
    fontSize: '15px',
  },
  field: {
    marginBottom: '16px',
  },
  label: {
    display: 'block',
    fontSize: '14px',
    fontWeight: '600',
    color: '#1a2e1a',
    marginBottom: '6px',
  },
  input: {
    width: '100%',
    padding: '12px 14px',
    borderRadius: '8px',
    border: '1.5px solid #d4e4d4',
    fontSize: '15px',
    outline: 'none',
    boxSizing: 'border-box',
    color: '#1a2e1a',
  },
  error: {
    color: '#e53e3e',
    fontSize: '13px',
    marginBottom: '12px',
    textAlign: 'center',
  },
  btn: {
    width: '100%',
    padding: '13px',
    background: '#4a9e4a',
    color: '#ffffff',
    border: 'none',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: '700',
    cursor: 'pointer',
    marginTop: '8px',
  },
  btnDisabled: {
    width: '100%',
    padding: '13px',
    background: '#a0c4a0',
    color: '#ffffff',
    border: 'none',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: '700',
    cursor: 'not-allowed',
    marginTop: '8px',
  },
  register: {
    textAlign: 'center',
    marginTop: '20px',
    fontSize: '14px',
    color: '#6b7c6b',
  },
  link: {
    color: '#4a9e4a',
    fontWeight: '600',
    textDecoration: 'none',
  },
}