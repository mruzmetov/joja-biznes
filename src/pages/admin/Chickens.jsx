import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'

export default function Chickens() {
  const [chickens, setChickens] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editItem, setEditItem] = useState(null)
  const [form, setForm] = useState({
    name_uz: '', name_ru: '', name_en: '',
    price: '', description_uz: '', available: true
  })

  useEffect(() => { fetchChickens() }, [])

  const fetchChickens = async () => {
    const { data } = await supabase.from('chickens').select('*').order('created_at', { ascending: false })
    setChickens(data || [])
    setLoading(false)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (editItem) {
      await supabase.from('chickens').update(form).eq('id', editItem.id)
    } else {
      await supabase.from('chickens').insert(form)
    }
    setShowForm(false)
    setEditItem(null)
    setForm({ name_uz: '', name_ru: '', name_en: '', price: '', description_uz: '', available: true })
    fetchChickens()
  }

  const handleEdit = (chicken) => {
    setEditItem(chicken)
    setForm({
      name_uz: chicken.name_uz,
      name_ru: chicken.name_ru || '',
      name_en: chicken.name_en || '',
      price: chicken.price,
      description_uz: chicken.description_uz || '',
      available: chicken.available,
    })
    setShowForm(true)
  }

  const handleDelete = async (id) => {
    if (window.confirm('Haqiqatan ham o\'chirmoqchimisiz?')) {
      await supabase.from('chickens').delete().eq('id', id)
      fetchChickens()
    }
  }

  const toggleAvailable = async (id, current) => {
    await supabase.from('chickens').update({ available: !current }).eq('id', id)
    fetchChickens()
  }

  if (loading) return <div style={styles.loading}>Yuklanmoqda...</div>

  return (
    <div style={styles.container}>

      {/* HEADER */}
      <div style={styles.header}>
        <div>
          <a href="/admin" style={styles.back}>← Admin panel</a>
          <h1 style={styles.title}>🐣 Jo'ja turlari</h1>
        </div>
        <button onClick={() => { setShowForm(true); setEditItem(null) }} style={styles.addBtn}>
          + Yangi qo'shish
        </button>
      </div>

      {/* FORM */}
      {showForm && (
        <div style={styles.formCard}>
          <h2 style={styles.formTitle}>{editItem ? 'Tahrirlash' : 'Yangi jo\'ja turi'}</h2>
          <form onSubmit={handleSubmit}>
            <div style={styles.formGrid}>
              <div style={styles.field}>
                <label style={styles.label}>Nomi (UZ) *</label>
                <input style={styles.input} value={form.name_uz}
                  onChange={e => setForm({ ...form, name_uz: e.target.value })}
                  placeholder="Broiler jo'ja" required />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>Nomi (RU)</label>
                <input style={styles.input} value={form.name_ru}
                  onChange={e => setForm({ ...form, name_ru: e.target.value })}
                  placeholder="Бройлер цыплёнок" />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>Nomi (EN)</label>
                <input style={styles.input} value={form.name_en}
                  onChange={e => setForm({ ...form, name_en: e.target.value })}
                  placeholder="Broiler chicken" />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>Narxi (so'm) *</label>
                <input style={styles.input} type="number" value={form.price}
                  onChange={e => setForm({ ...form, price: e.target.value })}
                  placeholder="25000" required />
              </div>
            </div>
            <div style={styles.field}>
              <label style={styles.label}>Tavsif (UZ)</label>
              <textarea style={styles.textarea} value={form.description_uz}
                onChange={e => setForm({ ...form, description_uz: e.target.value })}
                placeholder="Jo'ja haqida qisqacha ma'lumot..." rows={3} />
            </div>
            <div style={styles.checkboxRow}>
              <input type="checkbox" id="available" checked={form.available}
                onChange={e => setForm({ ...form, available: e.target.checked })} />
              <label htmlFor="available" style={styles.checkboxLabel}>Mavjud (sotuvda bor)</label>
            </div>
            <div style={styles.formButtons}>
              <button type="submit" style={styles.saveBtn}>
                {editItem ? 'Saqlash' : 'Qo\'shish'}
              </button>
              <button type="button" style={styles.cancelBtn}
                onClick={() => { setShowForm(false); setEditItem(null) }}>
                Bekor qilish
              </button>
            </div>
          </form>
        </div>
      )}

      {/* LIST */}
      {chickens.length === 0 ? (
        <div style={styles.empty}>
          <p>Hozircha jo'ja turi yo'q. Yangi qo'shing!</p>
        </div>
      ) : (
        <div style={styles.grid}>
          {chickens.map(chicken => (
            <div key={chicken.id} style={styles.card}>
              <div style={styles.cardTop}>
                <span style={styles.chickenIcon}>🐣</span>
                <span style={{
                  ...styles.badge,
                  background: chicken.available ? '#dcfce7' : '#fee2e2',
                  color: chicken.available ? '#16a34a' : '#dc2626',
                }}>
                  {chicken.available ? 'Mavjud' : 'Mavjud emas'}
                </span>
              </div>
              <h3 style={styles.cardTitle}>{chicken.name_uz}</h3>
              {chicken.name_ru && <p style={styles.cardSub}>{chicken.name_ru}</p>}
              <p style={styles.price}>{Number(chicken.price).toLocaleString()} so'm</p>
              {chicken.description_uz && (
                <p style={styles.desc}>{chicken.description_uz}</p>
              )}
              <div style={styles.cardButtons}>
                <button onClick={() => handleEdit(chicken)} style={styles.editBtn}>
                  ✏️ Tahrirlash
                </button>
                <button onClick={() => toggleAvailable(chicken.id, chicken.available)} style={styles.toggleBtn}>
                  {chicken.available ? '🔴 Yopish' : '🟢 Ochish'}
                </button>
                <button onClick={() => handleDelete(chicken.id)} style={styles.deleteBtn}>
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
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px', background: '#fff', padding: '20px 24px', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' },
  back: { display: 'block', color: '#6b7c6b', textDecoration: 'none', fontSize: '14px', marginBottom: '6px' },
  title: { fontSize: '22px', fontWeight: '800', color: '#1a2e1a' },
  addBtn: { padding: '10px 20px', background: '#4a9e4a', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: '700', cursor: 'pointer' },
  formCard: { background: '#fff', borderRadius: '12px', padding: '24px', marginBottom: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' },
  formTitle: { fontSize: '18px', fontWeight: '700', color: '#1a2e1a', marginBottom: '20px' },
  formGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '16px' },
  field: { marginBottom: '12px' },
  label: { display: 'block', fontSize: '13px', fontWeight: '600', color: '#1a2e1a', marginBottom: '5px' },
  input: { width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1.5px solid #d4e4d4', fontSize: '14px', outline: 'none', boxSizing: 'border-box' },
  textarea: { width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1.5px solid #d4e4d4', fontSize: '14px', outline: 'none', boxSizing: 'border-box', resize: 'vertical' },
  checkboxRow: { display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' },
  checkboxLabel: { fontSize: '14px', color: '#1a2e1a' },
  formButtons: { display: 'flex', gap: '12px' },
  saveBtn: { padding: '10px 24px', background: '#4a9e4a', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: '700', cursor: 'pointer' },
  cancelBtn: { padding: '10px 24px', background: '#f3f4f6', color: '#6b7280', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' },
  empty: { background: '#fff', borderRadius: '12px', padding: '48px', textAlign: 'center', color: '#6b7c6b', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '16px' },
  card: { background: '#fff', borderRadius: '12px', padding: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' },
  cardTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' },
  chickenIcon: { fontSize: '32px' },
  badge: { padding: '4px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: '600' },
  cardTitle: { fontSize: '16px', fontWeight: '700', color: '#1a2e1a', marginBottom: '4px' },
  cardSub: { fontSize: '13px', color: '#6b7c6b', marginBottom: '8px' },
  price: { fontSize: '20px', fontWeight: '800', color: '#4a9e4a', marginBottom: '8px' },
  desc: { fontSize: '13px', color: '#6b7c6b', marginBottom: '12px' },
  cardButtons: { display: 'flex', gap: '8px', flexWrap: 'wrap' },
  editBtn: { padding: '6px 12px', background: '#eff6ff', color: '#3b82f6', border: 'none', borderRadius: '6px', fontSize: '12px', fontWeight: '600', cursor: 'pointer' },
  toggleBtn: { padding: '6px 12px', background: '#f9fafb', color: '#374151', border: 'none', borderRadius: '6px', fontSize: '12px', fontWeight: '600', cursor: 'pointer' },
  deleteBtn: { padding: '6px 12px', background: '#fee2e2', color: '#dc2626', border: 'none', borderRadius: '6px', fontSize: '12px', cursor: 'pointer' },
}