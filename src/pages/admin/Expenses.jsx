import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'

export default function Expenses() {
  const [expenses, setExpenses] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ title: '', amount: '', expense_date: '' })
  const [filterMonth, setFilterMonth] = useState('')

  useEffect(() => { fetchExpenses() }, [])

  const fetchExpenses = async () => {
    const { data } = await supabase
      .from('expenses')
      .select('*')
      .order('expense_date', { ascending: false })
    setExpenses(data || [])
    setLoading(false)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    await supabase.from('expenses').insert(form)
    setForm({ title: '', amount: '', expense_date: '' })
    setShowForm(false)
    fetchExpenses()
  }

  const handleDelete = async (id) => {
    if (window.confirm('Xarajatni o\'chirmoqchimisiz?')) {
      await supabase.from('expenses').delete().eq('id', id)
      fetchExpenses()
    }
  }

  const filteredExpenses = expenses.filter(e => {
    if (filterMonth) return e.expense_date?.startsWith(filterMonth)
    return true
  })

  const totalExpenses = filteredExpenses.reduce((sum, e) => sum + Number(e.amount), 0)

  if (loading) return <div style={styles.loading}>Yuklanmoqda...</div>

  return (
    <div style={styles.container}>

      {/* HEADER */}
      <div style={styles.header}>
        <div>
          <a href="/admin" style={styles.back}>← Admin panel</a>
          <h1 style={styles.title}>💸 Xarajatlar</h1>
        </div>
        <button onClick={() => setShowForm(!showForm)} style={styles.addBtn}>
          + Xarajat qo'shish
        </button>
      </div>

      {/* FORM */}
      {showForm && (
        <div style={styles.formCard}>
          <h2 style={styles.formTitle}>Yangi xarajat</h2>
          <form onSubmit={handleSubmit}>
            <div style={styles.formGrid}>
              <div style={styles.field}>
                <label style={styles.label}>Xarajat nomi *</label>
                <input
                  style={styles.input}
                  value={form.title}
                  onChange={e => setForm({ ...form, title: e.target.value })}
                  placeholder="Yem xarajati, Transport..."
                  required
                />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>Miqdori (so'm) *</label>
                <input
                  style={styles.input}
                  type="number"
                  value={form.amount}
                  onChange={e => setForm({ ...form, amount: e.target.value })}
                  placeholder="150000"
                  required
                />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>Sana *</label>
                <input
                  style={styles.input}
                  type="date"
                  value={form.expense_date}
                  onChange={e => setForm({ ...form, expense_date: e.target.value })}
                  required
                />
              </div>
            </div>
            <div style={styles.formButtons}>
              <button type="submit" style={styles.saveBtn}>Saqlash</button>
              <button type="button" onClick={() => setShowForm(false)} style={styles.cancelBtn}>
                Bekor qilish
              </button>
            </div>
          </form>
        </div>
      )}

      {/* FILTER + SUMMARY */}
      <div style={styles.summaryCard}>
        <div style={styles.summaryLeft}>
          <div style={styles.totalBox}>
            <span style={styles.totalLabel}>Jami xarajat</span>
            <span style={styles.totalAmount}>{totalExpenses.toLocaleString()} so'm</span>
          </div>
          <div style={styles.countBox}>
            <span style={styles.totalLabel}>Yozuvlar soni</span>
            <span style={styles.countNum}>{filteredExpenses.length} ta</span>
          </div>
        </div>
        <div style={styles.filterBox}>
          <label style={styles.label}>Oy bo'yicha:</label>
          <input
            type="month"
            value={filterMonth}
            onChange={e => setFilterMonth(e.target.value)}
            style={styles.monthInput}
          />
          {filterMonth && (
            <button onClick={() => setFilterMonth('')} style={styles.clearBtn}>
              ✕
            </button>
          )}
        </div>
      </div>

      {/* LIST */}
      {filteredExpenses.length === 0 ? (
        <div style={styles.empty}>Xarajat topilmadi</div>
      ) : (
        <div style={styles.list}>
          {filteredExpenses.map(expense => (
            <div key={expense.id} style={styles.expenseCard}>
              <div style={styles.expenseLeft}>
                <div style={styles.expenseIcon}>💸</div>
                <div>
                  <h3 style={styles.expenseTitle}>{expense.title}</h3>
                  <p style={styles.expenseDate}>📅 {expense.expense_date}</p>
                </div>
              </div>
              <div style={styles.expenseRight}>
                <span style={styles.expenseAmount}>
                  {Number(expense.amount).toLocaleString()} so'm
                </span>
                <button onClick={() => handleDelete(expense.id)} style={styles.deleteBtn}>
                  🗑️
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
  addBtn: { padding: '10px 20px', background: '#4a9e4a', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: '700', cursor: 'pointer' },
  formCard: { background: '#fff', borderRadius: '12px', padding: '24px', marginBottom: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' },
  formTitle: { fontSize: '18px', fontWeight: '700', color: '#1a2e1a', marginBottom: '16px' },
  formGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', marginBottom: '16px' },
  field: { display: 'flex', flexDirection: 'column', gap: '5px' },
  label: { fontSize: '13px', fontWeight: '600', color: '#1a2e1a' },
  input: { padding: '10px 12px', borderRadius: '8px', border: '1.5px solid #d4e4d4', fontSize: '14px', outline: 'none' },
  formButtons: { display: 'flex', gap: '12px' },
  saveBtn: { padding: '10px 24px', background: '#4a9e4a', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: '700', cursor: 'pointer' },
  cancelBtn: { padding: '10px 24px', background: '#f3f4f6', color: '#6b7280', border: 'none', borderRadius: '8px', fontSize: '14px', cursor: 'pointer' },
  summaryCard: { background: '#fff', borderRadius: '12px', padding: '16px 20px', marginBottom: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' },
  summaryLeft: { display: 'flex', gap: '24px', alignItems: 'center' },
  totalBox: { display: 'flex', flexDirection: 'column', gap: '2px' },
  countBox: { display: 'flex', flexDirection: 'column', gap: '2px' },
  totalLabel: { fontSize: '12px', color: '#9ca3af', fontWeight: '600', textTransform: 'uppercase' },
  totalAmount: { fontSize: '22px', fontWeight: '800', color: '#dc2626' },
  countNum: { fontSize: '22px', fontWeight: '800', color: '#1a2e1a' },
  filterBox: { display: 'flex', alignItems: 'center', gap: '8px' },
  monthInput: { padding: '8px 12px', borderRadius: '8px', border: '1.5px solid #d4e4d4', fontSize: '13px', outline: 'none' },
  clearBtn: { padding: '7px 10px', background: '#fee2e2', color: '#dc2626', border: 'none', borderRadius: '6px', fontSize: '13px', cursor: 'pointer' },
  empty: { background: '#fff', borderRadius: '12px', padding: '48px', textAlign: 'center', color: '#6b7c6b', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' },
  list: { display: 'flex', flexDirection: 'column', gap: '10px' },
  expenseCard: { background: '#fff', borderRadius: '12px', padding: '16px 20px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  expenseLeft: { display: 'flex', alignItems: 'center', gap: '14px' },
  expenseIcon: { fontSize: '28px' },
  expenseTitle: { fontSize: '15px', fontWeight: '700', color: '#1a2e1a', marginBottom: '3px' },
  expenseDate: { fontSize: '13px', color: '#6b7c6b' },
  expenseRight: { display: 'flex', alignItems: 'center', gap: '12px' },
  expenseAmount: { fontSize: '18px', fontWeight: '800', color: '#dc2626' },
  deleteBtn: { padding: '6px 10px', background: '#fee2e2', color: '#dc2626', border: 'none', borderRadius: '6px', fontSize: '13px', cursor: 'pointer' },
}