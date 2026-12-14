import { useState } from 'react';
import { setBudget } from '../api';

export default function Summary({ summary, month, onBudgetSaved }) {
  const [limit, setLimit] = useState('');
  const [error, setError] = useState('');

  if (!summary) return null;

  const saveBudget = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await setBudget(month, Number(limit));
      setLimit('');
      onBudgetSaved();
    } catch (err) {
      setError(err.message);
    }
  };

  const pct = Math.min(summary.percentUsed ?? 0, 100);

  return (
    <div className="card">
      <h2>Summary for {summary.month}</h2>
      <p>Total spent: <strong>₹{summary.total.toFixed(2)}</strong> ({summary.count} expenses)</p>

      {summary.budget === null ? (
        <p className="muted">No budget set for this month.</p>
      ) : (
        <>
          <div className="bar"><div className={`fill ${summary.overBudget ? 'over' : ''}`} style={{ width: `${pct}%` }} /></div>
          <p>
            Budget ₹{summary.budget} · Remaining ₹{summary.remaining.toFixed(2)} · {summary.percentUsed}% used
          </p>
          {summary.overBudget && <p className="error">You are over budget this month!</p>}
        </>
      )}

      <form className="row" onSubmit={saveBudget}>
        <input type="number" min="0" step="0.01" placeholder="Set monthly budget" value={limit} onChange={(e) => setLimit(e.target.value)} />
        <button type="submit">Save budget</button>
      </form>
      {error && <p className="error">{error}</p>}

      {summary.byCategory.length > 0 && (
        <ul className="cats">
          {summary.byCategory.map((c) => (
            <li key={c.category}>{c.category}: ₹{c.total.toFixed(2)} ({c.count})</li>
          ))}
        </ul>
      )}
    </div>
  );
}