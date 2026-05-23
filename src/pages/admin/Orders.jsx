import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'

export default function Orders() {
  const [orders, setOrders] = useState([])
  const [chickens, setChickens] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [selectedDate, setSelectedDate] = useState('')

  useEffect(() => {
    fetchOrders()
    fetchChickens()
  }, [])

  const fetchOrders = async () => {
    const { data } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false })
    setOrders(data || [])
    setLoading(false)
  }

  const fetchChickens = async () => {
    const { data } = await supabase.from('chickens').select('*')
    setChickens(data || [])
  }

  const getChickenName = (id) => {
    const chicken = chickens.find(c => c.id === id)
    return chicken ? chicken.name_uz : '—'
  }

  const markAsPaid = async (id) => {
    await supabase.from('orders').update({ payment_status: 'paid' }).eq('id', id)
    fetchOrders()
  }

  const markAsDelivered = async (id) => {
    await supabase.from('orders').update({ payment_status: 'paid' }).eq('id', id)
    fetchOrders()
  }

  const deleteOrder = async (id) => {
    if (window.confirm('Buyurtmani o\'chirmoqchimisiz?')) {
      await supabase.from('orders').delete().eq('id', id)
      fetchOrders()
    }
  }

  const filteredOrders = orders.filter(o => {
    if (filter === 'pending') return o.payment_status === 'pending'
    if (filter === 'paid') return o.payment_status === 'paid'
    if (filter === 'phone') return o.order_source === 'phone'
    if (filter === 'online') return o.order_source === 'online'
    return true
  }).filter(o => {
    if (selectedDate) return o.delivery_date === selectedDate
    return true
  })

  const totalRevenue = filteredOrders.reduce((sum, o) => sum + Number(o.total_price), 0)

  if (loading) return <div style={styles.loading}>Yuklanmoqda...</div>

  return (
    <div style={styles.container}>

      {/* HEADER */}
      <div style={styles.header}>
        <div>
          <a href="/admin" style={styles.back}>← Admin panel</a>
          <h1 style={styles.title}>📋 Buyurtmalar</h1>
        </div>
        <div style={styles.headerRight}>
          <span style={styles.totalBadge}>
            Jami: {totalRevenue.toLocaleString()} so'm
          </span>
        </div>
      </div>

      {/* FILTERS */}
      <div style={styles.filtersCard}>
        <div style={styles.filterButtons}>
          {[
            { key: 'all', label: 'Barchasi' },
            { key: 'pending', label: '⏳ To\'lanmagan' },
            { key: 'paid', label: '✅ To\'langan' },
            { key: 'phone', label: '📞 Telefon' },
            { key: 'online', label: '🌐 Online' },
          ].map(f => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              style={filter === f.key ? styles.filterActive : styles.filterBtn}
            >
              {f.label}
            </button>
          ))}
        </div>
        <div style={styles.dateFilter}>
          <label style={styles.label}>Sana bo'yicha:</label>
          <input
            type="date"
            value={selectedDate}
            onChange={e => setSelectedDate(e.target.value)}
            style={styles.dateInput}
          />
          {selectedDate && (
            <button onClick={() => setSelectedDate('')} style={styles.clearBtn}>
              ✕ Tozalash
            </button>
          )}
        </div>
      </div>

      {/* SUMMARY */}
      <div style={styles.summary}>
        <span style={styles.summaryText}>
          {filteredOrders.length} ta buyurtma
        </span>
      </div>

      {/* ORDERS LIST */}
      {filteredOrders.length === 0 ? (
        <div style={styles.empty}>Buyurtma topilmadi</div>
      ) : (
        <div style={styles.ordersList}>
          {filteredOrders.map(order => (
            <div key={order.id} style={styles.orderCard}>
              <div style={styles.orderTop}>
                <div style={styles.orderLeft}>
                  <h3 style={styles.customerName}>{order.customer_name}</h3>
                  <p style={styles.customerPhone}>📞 {order.customer_phone}</p>
                </div>
                <div style={styles.orderRight}>
                  <span style={{
                    ...styles.statusBadge,
                    background: order.payment_status === 'paid' ? '#dcfce7' : '#fef9c3',
                    color: order.payment_status === 'paid' ? '#16a34a' : '#ca8a04',
                  }}>
                    {order.payment_status === 'paid' ? '✅ To\'langan' : '⏳ Kutilmoqda'}
                  </span>
                  <span style={{
                    ...styles.sourceBadge,
                    background: order.order_source === 'phone' ? '#eff6ff' : '#f0fdf4',
                    color: order.order_source === 'phone' ? '#3b82f6' : '#16a34a',
                  }}>
                    {order.order_source === 'phone' ? '📞 Telefon' : '🌐 Online'}
                  </span>
                </div>
              </div>

              <div style={styles.orderDetails}>
                <div style={styles.detail}>
                  <span style={styles.detailLabel}>Jo'ja turi</span>
                  <span style={styles.detailValue}>{getChickenName(order.chicken_id)}</span>
                </div>
                <div style={styles.detail}>
                  <span style={styles.detailLabel}>Soni</span>
                  <span style={styles.detailValue}>{order.quantity} ta</span>
                </div>
                <div style={styles.detail}>
                  <span style={styles.detailLabel}>Narxi</span>
                  <span style={styles.detailValue}>{Number(order.total_price).toLocaleString()} so'm</span>
                </div>
                <div style={styles.detail}>
                  <span style={styles.detailLabel}>Yetkazish</span>
                  <span style={styles.detailValue}>{order.delivery_date}</span>
                </div>
                <div style={styles.detail}>
                  <span style={styles.detailLabel}>To'lov usuli</span>
                  <span style={styles.detailValue}>
                    {order.payment_method === 'cash' ? '💵 Naqd'
                      : order.payment_method === 'card' ? '💳 Karta'
                      : '🏦 O\'tkazma'}
                  </span>
                </div>
              </div>

              {order.notes && (
                <p style={styles.notes}>📝 {order.notes}</p>
              )}

              <div style={styles.orderActions}>
                {order.payment_status === 'pending' && (
                  <button onClick={() => markAsPaid(order.id)} style={styles.paidBtn}>
                    ✅ To'landi deb belgilash
                  </button>
                )}
                <button onClick={() => deleteOrder(order.id)} style={styles.deleteBtn}>
                  🗑️ O'chirish
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

const styles = {
  container: { minHeight: '100vh', background: '#f0f4f0', padding: '24px' },
  loading: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px', color: '#6b7c6b' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px', background: '#fff', padding: '20px 24px', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' },
  back: { display: 'block', color: '#6b7c6b', textDecoration: 'none', fontSize: '14px', marginBottom: '6px' },
  title: { fontSize: '22px', fontWeight: '800', color: '#1a2e1a' },
  headerRight: { display: 'flex', alignItems: 'center' },
  totalBadge: { background: '#dcfce7', color: '#16a34a', padding: '8px 16px', borderRadius: '8px', fontWeight: '700', fontSize: '15px' },
  filtersCard: { background: '#fff', borderRadius: '12px', padding: '16px 20px', marginBottom: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' },
  filterButtons: { display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '12px' },
  filterBtn: { padding: '7px 14px', background: '#f3f4f6', color: '#6b7280', border: 'none', borderRadius: '6px', fontSize: '13px', cursor: 'pointer', fontWeight: '500' },
  filterActive: { padding: '7px 14px', background: '#4a9e4a', color: '#fff', border: 'none', borderRadius: '6px', fontSize: '13px', cursor: 'pointer', fontWeight: '700' },
  dateFilter: { display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' },
  label: { fontSize: '13px', fontWeight: '600', color: '#1a2e1a' },
  dateInput: { padding: '8px 12px', borderRadius: '8px', border: '1.5px solid #d4e4d4', fontSize: '13px', outline: 'none' },
  clearBtn: { padding: '7px 12px', background: '#fee2e2', color: '#dc2626', border: 'none', borderRadius: '6px', fontSize: '13px', cursor: 'pointer' },
  summary: { marginBottom: '12px' },
  summaryText: { fontSize: '14px', color: '#6b7c6b', fontWeight: '600' },
  empty: { background: '#fff', borderRadius: '12px', padding: '48px', textAlign: 'center', color: '#6b7c6b', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' },
  ordersList: { display: 'flex', flexDirection: 'column', gap: '12px' },
  orderCard: { background: '#fff', borderRadius: '12px', padding: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' },
  orderTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' },
  orderLeft: {},
  orderRight: { display: 'flex', gap: '8px', flexWrap: 'wrap' },
  customerName: { fontSize: '16px', fontWeight: '700', color: '#1a2e1a', marginBottom: '4px' },
  customerPhone: { fontSize: '14px', color: '#6b7c6b' },
  statusBadge: { padding: '4px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: '600' },
  sourceBadge: { padding: '4px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: '600' },
  orderDetails: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '12px', marginBottom: '12px', background: '#f9fafb', borderRadius: '8px', padding: '12px' },
  detail: { display: 'flex', flexDirection: 'column', gap: '2px' },
  detailLabel: { fontSize: '11px', color: '#9ca3af', fontWeight: '600', textTransform: 'uppercase' },
  detailValue: { fontSize: '14px', color: '#1a2e1a', fontWeight: '600' },
  notes: { fontSize: '13px', color: '#6b7c6b', marginBottom: '12px', background: '#fffbeb', padding: '8px 12px', borderRadius: '6px' },
  orderActions: { display: 'flex', gap: '8px', flexWrap: 'wrap' },
  paidBtn: { padding: '8px 16px', background: '#dcfce7', color: '#16a34a', border: 'none', borderRadius: '8px', fontSize: '13px', fontWeight: '600', cursor: 'pointer' },
  deleteBtn: { padding: '8px 16px', background: '#fee2e2', color: '#dc2626', border: 'none', borderRadius: '8px', fontSize: '13px', cursor: 'pointer' },
}