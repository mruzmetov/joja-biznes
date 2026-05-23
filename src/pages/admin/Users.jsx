import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'

export default function Users() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(null)

  useEffect(() => { fetchUsers() }, [])

  const fetchUsers = async () => {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false })
    setUsers(data || [])
    setLoading(false)
  }

  const updateRole = async (id, role) => {
    setUpdating(id)
    await supabase.from('profiles').update({ role }).eq('id', id)
    fetchUsers()
    setUpdating(null)
  }

  const getRoleBadge = (role) => {
    if (role === 'admin') return { bg: '#eff6ff', color: '#3b82f6', label: '👑 Admin' }
    if (role === 'helper') return { bg: '#f5f3ff', color: '#7c3aed', label: '🤝 Yordamchi' }
    return { bg: '#f0fdf4', color: '#16a34a', label: '👤 Foydalanuvchi' }
  }

  if (loading) return <div style={styles.loading}>Yuklanmoqda...</div>

  return (
    <div style={styles.container}>

      {/* HEADER */}
      <div style={styles.header}>
        <div>
          <a href="/admin" style={styles.back}>← Admin panel</a>
          <h1 style={styles.title}>👥 Foydalanuvchilar</h1>
        </div>
        <span style={styles.countBadge}>{users.length} ta</span>
      </div>

      {/* LIST */}
      {users.length === 0 ? (
        <div style={styles.empty}>Foydalanuvchi topilmadi</div>
      ) : (
        <div style={styles.list}>
          {users.map(user => {
            const badge = getRoleBadge(user.role)
            return (
              <div key={user.id} style={styles.userCard}>
                <div style={styles.userLeft}>
                  <div style={styles.avatar}>
                    {(user.full_name || 'U')[0].toUpperCase()}
                  </div>
                  <div>
                    <h3 style={styles.userName}>
                      {user.full_name || 'Ism kiritilmagan'}
                    </h3>
                    <p style={styles.userPhone}>
                      {user.phone || 'Telefon kiritilmagan'}
                    </p>
                    <p style={styles.userDate}>
                      📅 {new Date(user.created_at).toLocaleDateString('uz-UZ')}
                    </p>
                  </div>
                </div>

                <div style={styles.userRight}>
                  <span style={{
                    ...styles.roleBadge,
                    background: badge.bg,
                    color: badge.color,
                  }}>
                    {badge.label}
                  </span>

                  <select
                    style={styles.roleSelect}
                    value={user.role}
                    disabled={updating === user.id}
                    onChange={e => updateRole(user.id, e.target.value)}
                  >
                    <option value="user">👤 Foydalanuvchi</option>
                    <option value="helper">🤝 Yordamchi</option>
                    <option value="admin">👑 Admin</option>
                  </select>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

const styles = {
  container: { minHeight: '100vh', background: '#f0f4f0', padding: '24px' },
  loading: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px', color: '#6b7c6b' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', background: '#fff', padding: '20px 24px', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', marginBottom: '20px' },
  back: { display: 'block', color: '#6b7c6b', textDecoration: 'none', fontSize: '14px', marginBottom: '6px' },
  title: { fontSize: '22px', fontWeight: '800', color: '#1a2e1a' },
  countBadge: { background: '#f0fdf4', color: '#16a34a', padding: '8px 16px', borderRadius: '8px', fontWeight: '700', fontSize: '15px' },
  empty: { background: '#fff', borderRadius: '12px', padding: '48px', textAlign: 'center', color: '#6b7c6b' },
  list: { display: 'flex', flexDirection: 'column', gap: '12px' },
  userCard: { background: '#fff', borderRadius: '12px', padding: '16px 20px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' },
  userLeft: { display: 'flex', alignItems: 'center', gap: '14px' },
  avatar: { width: '48px', height: '48px', borderRadius: '50%', background: '#4a9e4a', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', fontWeight: '800', flexShrink: 0 },
  userName: { fontSize: '15px', fontWeight: '700', color: '#1a2e1a', marginBottom: '3px' },
  userPhone: { fontSize: '13px', color: '#6b7c6b', marginBottom: '2px' },
  userDate: { fontSize: '12px', color: '#9ca3af' },
  userRight: { display: 'flex', alignItems: 'center', gap: '10px' },
  roleBadge: { padding: '5px 12px', borderRadius: '20px', fontSize: '13px', fontWeight: '600' },
  roleSelect: { padding: '8px 12px', borderRadius: '8px', border: '1.5px solid #d4e4d4', fontSize: '13px', outline: 'none', cursor: 'pointer', background: '#fff' },
}