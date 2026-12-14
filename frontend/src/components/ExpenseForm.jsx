import { useState, useEffect } from 'react';
import { CATEGORIES } from '../api';

const today = () => new Date().toISOString().slice(0, 10);
const emptyForm = () => ({ title: '', amount: '', category: 'Food', date: today(), note: '' });

export default function ExpenseForm({ editing, onSubmit, onCancel }) {
  const [form, setForm] = useState(emptyForm());
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(
      editing
        ? {
            title: editing.title,
            amount: editing.amount,
            category: editing.category,
            date: editing.date.slice(0, 10),
            note: editing.note || '',
          }
        : emptyForm()
    );
    setError('');
  }, [editing]);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await onSubmit({ ...form, amount: Number(form.amount) });
      if (!editing) setForm(emptyForm());
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="card" onSubmit={submit}>
      <h2>{editing ? 'Edit expense' : 'Add expense'}</h2>
      <input name="title" placeholder="Title" value={form.title} onChange={change} />
      <input name="amount" type="number" step="0.01" placeholder="Amount" value={form.amount} onChange={change} />
      <select name="category" value={form.category} onChange={change}>
        {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
      </select>
      <input name="date" type="date" value={form.date} onChange={change} />
      <input name="note" placeholder="Note (optional)" value={form.note} onChange={change} />
      {error && <p className="error">{error}</p>}
      <div className="row">
        <button type="submit" disabled={saving}>{saving ? 'Saving...' : editing ? 'Update' : 'Add'}</button>
        {editing && <button type="button" className="secondary" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}