import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'

export default function Home() {
  const [chickens, setChickens] = useState([])
  const [orders, setOrders] = useState([])
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [selectedChicken, setSelectedChicken] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)
  const [form, setForm] = useState({
    quantity: 1,
    delivery_date: '',
    payment_method: 'cash',
    notes: '',
  })

  useEffect(() => {
    fetchUser()
    fetchChickens()
  }, [])

  const fetchUser = async () => {
    const { data } = await supabase.auth.getUser()
    setUser(data.user)
    if (data.user) fetchOrders(data.user.id)
  }

  const fetchChickens = async () => {
    const { data } = await supabase
      .from('chickens')
      .select('*')
      .eq('available', true)
    setChickens(data || [])
    setLoading(false)
  }

  const fetchOrders = async (userId) => {
    const { data } = await supabase
      .from('orders')
      .select('*')
      .eq('created_by', userId)
      .order('created_at', { ascending: false })
    setOrders(data || [])
  }

  const getChickenName = (id) => {
    const chicken = chickens.find(c => c.id === id)
    return chicken ? chicken.name_uz : '—'
  }

  const totalPrice = selectedChicken
    ? Number(selectedChicken.price) * Number(form.quantity)
    : 0

  const handleOrder = (chicken) => {
    setSelectedChicken(chicken)
    setShowForm(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)

    const { error } = await supabase.from('orders').insert({
      customer_name: user.email,
      customer_phone: '',
      chicken_id: selectedChicken.id,
      quantity: Number(form.quantity),
      total_price: totalPrice,
      delivery_date: form.delivery_date,
      payment_method: form.payment_method,
      notes: form.notes,
      order_source: 'online',
      created_by: user.id,
    })

    if (!error) {
      setSuccess(true)
      setShowForm(false)
      setSelectedChicken(null)
      setForm({ quantity: 1, delivery_date: '', payment_method: 'cash', notes: '' })
      fetchOrders(user.id)
      setTimeout(() => setSuccess(false), 4000)
    }
    setSubmitting(false)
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
          <h1 style={styles.title}>🐣 Joja Platform</h1>
          <p style={styles.subtitle}>Sifatli jo'jalar yetkazib berish</p>
        </div>
        <button onClick={handleLogout} style={styles.logoutBtn}>Chiqish</button>
      </div>

      {/* SUCCESS */}
      {success && (
        <div style={styles.successBox}>
          ✅ Buyurtmangiz qabul qilindi! Tez orada siz bilan bog'lanamiz.
        </div>
      )}

      {/* ORDER FORM */}
      {showForm && selectedChicken && (
        <div style={styles.formCard}>
          <div style={styles.formHeader}>
            <h2 style={styles.formTitle}>
              🐣 {selectedChicken.name_uz} buyurtma berish
            </h2>
            <button onClick={() => setShowForm(false)} style={styles.closeBtn}>✕</button>
          </div>

          <form onSubmit={handleSubmit}>
            <div style={styles.formGrid}>
              <div style={styles.field}>
                <label style={styles.label}>Soni *</label>
                <input
                  style={styles.input}
                  type="number"
                  min="1"
                  value={form.quantity}
                  onChange={e => setForm({ ...form, quantity: e.target.value })}
                  required
                />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>Yetkazish sanasi *</label>
                <input
                  style={styles.input}
                  type="date"
                  value={form.delivery_date}
                  onChange={e => setForm({ ...form, delivery_date: e.target.value })}
                  required
                />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>To'lov usuli *</label>
                <select
                  style={styles.input}
                  value={form.payment_method}
                  onChange={e => setForm({ ...form, payment_method: e.target.value })}
                >
                  <option value="cash">💵 Naqd pul</option>
                  <option value="card">💳 Karta</option>
                  <option value="transfer">🏦 O'tkazma</option>
                </select>
              </div>
            </div>

            <div style={styles.field}>
              <label style={styles.label}>Izoh</label>
              <textarea
                style={styles.textarea}
                value={form.notes}
                onChange={e => setForm({ ...form, notes: e.target.value })}
                placeholder="Manzil yoki qo'shimcha ma'lumot..."
                rows={2}
              />
            </div>

            {totalPrice > 0 && (
              <div style={styles.totalBox}>
                <span style={styles.totalLabel}>Jami summa:</span>
                <span style={styles.totalAmount}>{totalPrice.toLocaleString()} so'm</span>
              </div>
            )}

            <button
              type="submit"
              style={submitting ? styles.btnDisabled : styles.saveBtn}
              disabled={submitting}
            >
              {submitting ? 'Yuborilmoqda...' : '✅ Buyurtma berish'}
            </button>
          </form>
        </div>
      )}

      {/* CHICKENS */}
      <div style={styles.section}>
        <h2 style={styles.sectionTitle}>🛒 Jo'ja turlari</h2>
        {chickens.length === 0 ? (
          <div style={styles.empty}>Hozircha jo'ja turi mavjud emas</div>
        ) : (
          <div style={styles.chickenGrid}>
            {chickens.map(chicken => (
              <div key={chicken.id} style={styles.chickenCard}>
                <div style={styles.chickenIcon}>🐣</div>
                <h3 style={styles.chickenName}>{chicken.name_uz}</h3>
                {chicken.description_uz && (
                  <p style={styles.chickenDesc}>{chicken.description_uz}</p>
                )}
                <p style={styles.chickenPrice}>
                  {Number(chicken.price).toLocaleString()} so'm
                </p>
                <button
                  onClick={() => handleOrder(chicken)}
                  style={styles.orderBtn}
                >
                  Buyurtma berish
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* MY ORDERS */}
      <div style={styles.section}>
        <h2 style={styles.sectionTitle}>📋 Mening buyurtmalarim ({orders.length})</h2>
        {orders.length === 0 ? (
          <div style={styles.empty}>Hozircha buyurtma yo'q</div>
        ) : (
          <div style={styles.ordersList}>
            {orders.map(order => (
              <div key={order.id} style={styles.orderCard}>
                <div style={styles.orderTop}>
                  <div>
                    <h3 style={styles.orderName}>{getChickenName(order.chicken_id)}</h3>
                    <p style={styles.orderDate}>📅 {order.delivery_date}</p>
                  </div>
                  <span style={{
                    ...styles.statusBadge,
                    background: order.payment_status === 'paid' ? '#dcfce7' : '#fef9c3',
                    color: order.payment_status === 'paid' ? '#16a34a' : '#ca8a04',
                  }}>
                    {order.payment_status === 'paid' ? '✅ To\'langan' : '⏳ Kutilmoqda'}
                  </span>
                </div>
                <div style={styles.orderInfo}>
                  <span>📦 {order.quantity} ta</span>
                  <span>💰 {Number(order.total_price).toLocaleString()} so'm</span>
                  <span>
                    {order.payment_method === 'cash' ? '💵 Naqd'
                      : order.payment_method === 'card' ? '💳 Karta'
                      : '🏦 O\'tkazma'}
                  </span>
                </div>
                {order.notes && (
                  <p style={styles.notes}>📝 {order.notes}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  )
}

const styles = {
  container: { minHeight: '100vh', background: '#f0f4f0', padding: '24px' },
  loading: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px', color: '#6b7c6b' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#fff', padding: '20px 24px', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', marginBottom: '20px' },
  title: { fontSize: '22px', fontWeight: '800', color: '#1a2e1a', marginBottom: '4px' },
  subtitle: { fontSize: '14px', color: '#6b7c6b' },
  logoutBtn: { padding: '10px 20px', background: '#fee2e2', color: '#dc2626', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' },
  successBox: { background: '#dcfce7', color: '#16a34a', padding: '14px 20px', borderRadius: '10px', fontWeight: '600', marginBottom: '16px', textAlign: 'center' },
  formCard: { background: '#fff', borderRadius: '12px', padding: '24px', marginBottom: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' },
  formHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' },
  formTitle: { fontSize: '18px', fontWeight: '700', color: '#1a2e1a' },
  closeBtn: { padding: '6px 12px', background: '#f3f4f6', color: '#6b7280', border: 'none', borderRadius: '6px', fontSize: '16px', cursor: 'pointer' },
  formGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', marginBottom: '4px' },
  field: { marginBottom: '14px' },
  label: { display: 'block', fontSize: '13px', fontWeight: '600', color: '#1a2e1a', marginBottom: '5px' },
  input: { width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1.5px solid #d4e4d4', fontSize: '14px', outline: 'none', boxSizing: 'border-box' },
  textarea: { width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1.5px solid #d4e4d4', fontSize: '14px', outline: 'none', boxSizing: 'border-box', resize: 'vertical' },
  totalBox: { background: '#f0fdf4', border: '2px solid #4a9e4a', borderRadius: '10px', padding: '14px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' },
  totalLabel: { fontSize: '15px', fontWeight: '600', color: '#1a2e1a' },
  totalAmount: { fontSize: '22px', fontWeight: '800', color: '#4a9e4a' },
  saveBtn: { width: '100%', padding: '13px', background: '#4a9e4a', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '15px', fontWeight: '700', cursor: 'pointer' },
  btnDisabled: { width: '100%', padding: '13px', background: '#a0c4a0', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '15px', fontWeight: '700', cursor: 'not-allowed' },
  section: { background: '#fff', borderRadius: '12px', padding: '20px 24px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', marginBottom: '20px' },
  sectionTitle: { fontSize: '18px', fontWeight: '700', color: '#1a2e1a', marginBottom: '16px' },
  empty: { textAlign: 'center', color: '#6b7c6b', padding: '32px' },
  chickenGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '16px' },
  chickenCard: { background: '#f9fafb', borderRadius: '10px', padding: '20px', textAlign: 'center', border: '1.5px solid #e5e7eb' },
  chickenIcon: { fontSize: '48px', marginBottom: '10px' },
  chickenName: { fontSize: '16px', fontWeight: '700', color: '#1a2e1a', marginBottom: '6px' },
  chickenDesc: { fontSize: '13px', color: '#6b7c6b', marginBottom: '10px' },
  chickenPrice: { fontSize: '20px', fontWeight: '800', color: '#4a9e4a', marginBottom: '14px' },
  orderBtn: { width: '100%', padding: '10px', background: '#4a9e4a', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: '700', cursor: 'pointer' },
  ordersList: { display: 'flex', flexDirection: 'column', gap: '12px' },
  orderCard: { background: '#f9fafb', borderRadius: '10px', padding: '16px', border: '1.5px solid #e5e7eb' },
  orderTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' },
  orderName: { fontSize: '15px', fontWeight: '700', color: '#1a2e1a', marginBottom: '3px' },
  orderDate: { fontSize: '13px', color: '#6b7c6b' },
  statusBadge: { padding: '4px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: '600' },
  orderInfo: { display: 'flex', gap: '16px', flexWrap: 'wrap', fontSize: '13px', color: '#374151', fontWeight: '500' },
  notes: { fontSize: '13px', color: '#6b7c6b', marginTop: '8px', background: '#fffbeb', padding: '6px 10px', borderRadius: '6px' },
}