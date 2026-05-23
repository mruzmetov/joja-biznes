import { useState } from 'react'
import { supabase } from '../lib/supabase'

export default function Register() {
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleRegister = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    // 1. Auth da user yaratamiz
    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
    })

    if (signUpError) {
      setError(signUpError.message)
      setLoading(false)
      return
    }

    // 2. Profiles jadvaliga qo'shamiz
    const { error: profileError } = await supabase
      .from('profiles')
      .insert({
        id: data.user.id,
        full_name: fullName,
        phone: phone,
        role: 'user',
      })

    if (profileError) {
      setError('Profil yaratishda xatolik!')
      setLoading(false)
      return
    }

    // 3. Login sahifasiga o'tamiz
    window.location.href = '/login'
  }

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.title}>🐣 Joja Platform</h1>
        <p style={styles.subtitle}>Ro'yxatdan o'tish</p>

        <form onSubmit={handleRegister}>
          <div style={styles.field}>
            <label style={styles.label}>To'liq ism</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              style={styles.input}
              placeholder="Ism Familiya"
              required
            />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Telefon</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              style={styles.input}
              placeholder="+998901234567"
              required
            />
          </div>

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
              placeholder="Kamida 6 ta belgi"
              minLength={6}
              required
            />
          </div>

          {error && <p style={styles.error}>{error}</p>}

          <button
            type="submit"
            style={loading ? styles.btnDisabled : styles.btn}
            disabled={loading}
          >
            {loading ? 'Ro\'yxatdan o\'tilmoqda...' : 'Ro\'yxatdan o\'tish'}
          </button>
        </form>

        <p style={styles.login}>
          Hisobingiz bormi?{' '}
          <a href="/login" style={styles.link}>Kirish</a>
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
  login: {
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