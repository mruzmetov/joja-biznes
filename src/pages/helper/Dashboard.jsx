import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'

export default function HelperDashboard() {
  const [orders, setOrders] = useState([])
  const [chickens, setChickens] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)
  const [form, setForm] = useState({
    customer_name: '',
    customer_phone: '',
    chicken_id: '',
    quantity: 1,
    delivery_date: '',
    payment_method: 'cash',
    notes: '',
  })

  useEffect(() => {
    fetchChickens()
    fetchTodayOrders()
  }, [])

  const fetchChickens = async () => {
    const { data } = await supabase
      .from('chickens')
      .select('*')
      .eq('available', true)
    setChickens(data || [])
  }

  const fetchTodayOrders = async () => {
    const { data: userData } = await supabase.auth.getUser()
    const { data } = await supabase
      .from('orders')
      .select('*')
      .eq('order_source', 'phone')
      .order('created_at', { ascending: false })
    setOrders(data || [])
    setLoading(false)
  }

  const getChickenName = (id) => {
    const chicken = chickens.find(c => c.id === id)
    return chicken ? chicken.name_uz : '—'
  }

  const getChickenPrice = (id) => {
    const chicken = chickens.find(c => c.id === id)
    return chicken ? Number(chicken.price) : 0
  }

  const totalPrice = getChickenPrice(form.chicken_id) * Number(form.quantity)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)

    const { data: userData } = await supabase.auth.getUser()

    const { error } = await supabase.from('orders').insert({
      customer_name: form.customer_name,
      customer_phone: form.customer_phone,
      chicken_id: form.chicken_id,
      quantity: Number(form.quantity),
      total_price: totalPrice,
      delivery_date: form.delivery_date,
      payment_method: form.payment_method,
      notes: form.notes,
      order_source: 'phone',
      created_by: userData.user.id,
    })

    if (!error) {
      setSuccess(true)
      setForm({
        customer_name: '',
        customer_phone: '',
        chicken_id: '',
        quantity: 1,
        delivery_date: '',
        payment_method: 'cash',
        notes: '',
      })
      setShowForm(false)
      fetchTodayOrders()
      setTimeout(() => setSuccess(false), 3000)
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
          <h1 style={styles.title}>🤝 Yordamchi Panel</h1>
          <p style={styles.subtitle}>Telefon buyurtmalarini kiritish</p>
        </div>
        <button onClick={handleLogout} style={styles.logoutBtn}>Chiqish</button>
      </div>

      {/* SUCCESS */}
      {success && (
        <div style={styles.successBox}>
          ✅ Buyurtma muvaffaqiyatli kiritildi!
        </div>
      )}

      {/* ADD BUTTON */}
      <button onClick={() => setShowForm(!showForm)} style={styles.addBtn}>
        {showForm ? '✕ Yopish' : '+ Yangi telefon buyurtma'}
      </button>

      {/* FORM */}
      {showForm && (
        <div style={styles.formCard}>
          <h2 style={styles.formTitle}>📞 Telefon buyurtma</h2>
          <form onSubmit={handleSubmit}>

            <div style={styles.formGrid}>
              <div style={styles.field}>
                <label style={styles.label}>Mijoz ismi *</label>
                <input
                  style={styles.input}
                  value={form.customer_name}
                  onChange={e => setForm({ ...form, customer_name: e.target.value })}
                  placeholder="Ism Familiya"
                  required
                />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>Telefon raqami *</label>
                <input
                  style={styles.input}
                  value={form.customer_phone}
                  onChange={e => setForm({ ...form, customer_phone: e.target.value })}
                  placeholder="+998901234567"
                  required
                />
              </div>
            </div>

            <div style={styles.formGrid}>
              <div style={styles.field}>
                <label style={styles.label}>Jo'ja turi *</label>
                <select
                  style={styles.input}
                  value={form.chicken_id}
                  onChange={e => setForm({ ...form, chicken_id: e.target.value })}
                  required
                >
                  <option value="">Tanlang...</option>
                  {chickens.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.name_uz} — {Number(c.price).toLocaleString()} so'm
                    </option>
                  ))}
                </select>
              </div>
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
            </div>

            <div style={styles.formGrid}>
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
                placeholder="Qo'shimcha ma'lumot..."
                rows={2}
              />
            </div>

            {/* TOTAL */}
            {totalPrice > 0 && (
              <div style={styles.totalBox}>
                <span style={styles.totalLabel}>Jami summa:</span>
                <span style={styles.totalAmount}>{totalPrice.toLocaleString()} so'm</span>
              </div>
            )}

            <div style={styles.formButtons}>
              <button
                type="submit"
                style={submitting ? styles.btnDisabled : styles.saveBtn}
                disabled={submitting}
              >
                {submitting ? 'Saqlanmoqda...' : '✅ Buyurtmani saqlash'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ORDERS LIST */}
      <div style={styles.section}>
        <h2 style={styles.sectionTitle}>📋 Telefon buyurtmalar ({orders.length})</h2>

        {orders.length === 0 ? (
          <div style={styles.empty}>Hozircha telefon buyurtma yo'q</div>
        ) : (
          <div style={styles.ordersList}>
            {orders.map(order => (
              <div key={order.id} style={styles.orderCard}>
                <div style={styles.orderTop}>
                  <div>
                    <h3 style={styles.customerName}>{order.customer_name}</h3>
                    <p style={styles.customerPhone}>📞 {order.customer_phone}</p>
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
                  <span>🐣 {getChickenName(order.chicken_id)}</span>
                  <span>📦 {order.quantity} ta</span>
                  <span>💰 {Number(order.total_price).toLocaleString()} so'm</span>
                  <span>📅 {order.delivery_date}</span>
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
  addBtn: { width: '100%', padding: '14px', background: '#4a9e4a', color: '#fff', border: 'none', borderRadius: '10px', fontSize: '15px', fontWeight: '700', cursor: 'pointer', marginBottom: '16px' },
  formCard: { background: '#fff', borderRadius: '12px', padding: '24px', marginBottom: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' },
  formTitle: { fontSize: '18px', fontWeight: '700', color: '#1a2e1a', marginBottom: '20px' },
  formGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '4px' },
  field: { marginBottom: '14px' },
  label: { display: 'block', fontSize: '13px', fontWeight: '600', color: '#1a2e1a', marginBottom: '5px' },
  input: { width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1.5px solid #d4e4d4', fontSize: '14px', outline: 'none', boxSizing: 'border-box' },
  textarea: { width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1.5px solid #d4e4d4', fontSize: '14px', outline: 'none', boxSizing: 'border-box', resize: 'vertical' },
  totalBox: { background: '#f0fdf4', border: '2px solid #4a9e4a', borderRadius: '10px', padding: '14px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' },
  totalLabel: { fontSize: '15px', fontWeight: '600', color: '#1a2e1a' },
  totalAmount: { fontSize: '22px', fontWeight: '800', color: '#4a9e4a' },
  formButtons: { display: 'flex', gap: '12px' },
  saveBtn: { padding: '12px 28px', background: '#4a9e4a', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '15px', fontWeight: '700', cursor: 'pointer' },
  btnDisabled: { padding: '12px 28px', background: '#a0c4a0', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '15px', fontWeight: '700', cursor: 'not-allowed' },
  section: { background: '#fff', borderRadius: '12px', padding: '20px 24px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' },
  sectionTitle: { fontSize: '18px', fontWeight: '700', color: '#1a2e1a', marginBottom: '16px' },
  empty: { textAlign: 'center', color: '#6b7c6b', padding: '32px' },
  ordersList: { display: 'flex', flexDirection: 'column', gap: '12px' },
  orderCard: { background: '#f9fafb', borderRadius: '10px', padding: '16px' },
  orderTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' },
  customerName: { fontSize: '15px', fontWeight: '700', color: '#1a2e1a', marginBottom: '3px' },
  customerPhone: { fontSize: '13px', color: '#6b7c6b' },
  statusBadge: { padding: '4px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: '600' },
  orderInfo: { display: 'flex', gap: '16px', flexWrap: 'wrap', fontSize: '13px', color: '#374151', fontWeight: '500' },
  notes: { fontSize: '13px', color: '#6b7c6b', marginTop: '8px', background: '#fffbeb', padding: '6px 10px', borderRadius: '6px' },
}