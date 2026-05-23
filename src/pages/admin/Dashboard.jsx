import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalOrders: 0,
    todayOrders: 0,
    totalRevenue: 0,
    pendingOrders: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    const today = new Date().toISOString().split('T')[0]

    const { data: orders } = await supabase
      .from('orders')
      .select('*')

    if (orders) {
      const todayOrders = orders.filter(o => o.delivery_date === today)
      const totalRevenue = orders.reduce((sum, o) => sum + Number(o.total_price), 0)
      const pendingOrders = orders.filter(o => o.payment_status === 'pending')

      setStats({
        totalOrders: orders.length,
        todayOrders: todayOrders.length,
        totalRevenue,
        pendingOrders: pendingOrders.length,
      })
    }
    setLoading(false)
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    window.location.href = '/login'
  }

  if (loading) return <div style={styles.loading}>Yuklanmoqda...</div>

  return (
    <div style={styles.container}>

      {/* HEADER */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>👑 Admin Panel</h1>
          <p style={styles.subtitle}>Joja Platform boshqaruvi</p>
        </div>
        <button onClick={handleLogout} style={styles.logoutBtn}>
          Chiqish
        </button>
      </div>

      {/* STATS */}
      <div style={styles.statsGrid}>
        <div style={styles.statCard}>
          <div style={styles.statIcon}>📦</div>
          <div style={styles.statNumber}>{stats.totalOrders}</div>
          <div style={styles.statLabel}>Jami buyurtmalar</div>
        </div>
        <div style={styles.statCard}>
          <div style={styles.statIcon}>🚚</div>
          <div style={styles.statNumber}>{stats.todayOrders}</div>
          <div style={styles.statLabel}>Bugungi yetkazmalar</div>
        </div>
        <div style={styles.statCard}>
          <div style={styles.statIcon}>💰</div>
          <div style={styles.statNumber}>{stats.totalRevenue.toLocaleString()} so'm</div>
          <div style={styles.statLabel}>Jami tushum</div>
        </div>
        <div style={styles.statCard}>
          <div style={styles.statIcon}>⏳</div>
          <div style={styles.statNumber}>{stats.pendingOrders}</div>
          <div style={styles.statLabel}>To'lanmagan</div>
        </div>
      </div>

      {/* MENU */}
      <div style={styles.menuGrid}>
        <a href="/admin/orders" style={styles.menuCard}>
          <div style={styles.menuIcon}>📋</div>
          <div style={styles.menuTitle}>Buyurtmalar</div>
          <div style={styles.menuDesc}>Barcha buyurtmalarni ko'rish va boshqarish</div>
        </a>
        <a href="/admin/chickens" style={styles.menuCard}>
          <div style={styles.menuIcon}>🐣</div>
          <div style={styles.menuTitle}>Jo'ja turlari</div>
          <div style={styles.menuDesc}>Narx va turlarni sozlash</div>
        </a>
        <a href="/admin/expenses" style={styles.menuCard}>
          <div style={styles.menuIcon}>💸</div>
          <div style={styles.menuTitle}>Xarajatlar</div>
          <div style={styles.menuDesc}>Xarajatlarni kiritish va kuzatish</div>
        </a>
        <a href="/admin/users" style={styles.menuCard}>
          <div style={styles.menuIcon}>👥</div>
          <div style={styles.menuTitle}>Foydalanuvchilar</div>
          <div style={styles.menuDesc}>Rol va ruxsatlarni boshqarish</div>
        </a>
      </div>

    </div>
  )
}

const styles = {
  container: {
    minHeight: '100vh',
    background: '#f0f4f0',
    padding: '24px',
  },
  loading: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '18px',
    color: '#6b7c6b',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '32px',
    background: '#ffffff',
    padding: '20px 24px',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
  },
  title: {
    fontSize: '24px',
    fontWeight: '800',
    color: '#1a2e1a',
    marginBottom: '4px',
  },
  subtitle: {
    color: '#6b7c6b',
    fontSize: '14px',
  },
  logoutBtn: {
    padding: '10px 20px',
    background: '#fee2e2',
    color: '#dc2626',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '16px',
    marginBottom: '24px',
  },
  statCard: {
    background: '#ffffff',
    borderRadius: '12px',
    padding: '24px',
    textAlign: 'center',
    boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
  },
  statIcon: {
    fontSize: '32px',
    marginBottom: '8px',
  },
  statNumber: {
    fontSize: '28px',
    fontWeight: '800',
    color: '#1a2e1a',
    marginBottom: '4px',
  },
  statLabel: {
    fontSize: '13px',
    color: '#6b7c6b',
  },
  menuGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: '16px',
  },
  menuCard: {
    background: '#ffffff',
    borderRadius: '12px',
    padding: '24px',
    textDecoration: 'none',
    boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
    transition: 'transform 0.2s',
    display: 'block',
    cursor: 'pointer',
  },
  menuIcon: {
    fontSize: '36px',
    marginBottom: '12px',
  },
  menuTitle: {
    fontSize: '16px',
    fontWeight: '700',
    color: '#1a2e1a',
    marginBottom: '6px',
  },
  menuDesc: {
    fontSize: '13px',
    color: '#6b7c6b',
  },
}