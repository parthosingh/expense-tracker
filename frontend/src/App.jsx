import { useEffect, useState, useCallback } from 'react';
import { getExpenses, createExpense, updateExpense, deleteExpense, getSummary } from './api';
import ExpenseForm from './components/ExpenseForm';
import ExpenseList from './components/ExpenseList';
import CategoryFilter from './components/CategoryFilter';
import Summary from './components/Summary';
import './App.css';

export default function App() {
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
  const [category, setCategory] = useState('');
  const [expenses, setExpenses] = useState([]);
  const [summary, setSummary] = useState(null);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [list, sum] = await Promise.all([getExpenses({ month, category }), getSummary(month)]);
      setExpenses(list);
      setSummary(sum);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [month, category]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSave = async (data) => {
    if (editing) await updateExpense(editing._id, data);
    else await createExpense(data);
    setEditing(null);
    await load();
  };

  const handleDelete = async (expense) => {
    if (!window.confirm(`Delete "${expense.title}"?`)) return;
    try {
      await deleteExpense(expense._id);
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="container">
      <h1>Expense Tracker</h1>
      <ExpenseForm editing={editing} onSubmit={handleSave} onCancel={() => setEditing(null)} />
      <CategoryFilter month={month} category={category} onMonth={setMonth} onCategory={setCategory} />
      <Summary summary={summary} month={month} onBudgetSaved={load} />
      {error && <p className="error">{error}</p>}
      {loading ? <p className="muted">Loading...</p> : (
        <ExpenseList expenses={expenses} onEdit={setEditing} onDelete={handleDelete} />
      )}
    </div>
  );
}