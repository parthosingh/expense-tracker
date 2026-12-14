async function request(path, options = {}) {
  const res = await fetch(`/api${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const details = data.errors?.map((e) => e.message).join(', ');
    throw new Error(details || data.message || 'Request failed');
  }
  return data;
}

export const CATEGORIES = ['Food', 'Transport', 'Shopping', 'Bills', 'Entertainment', 'Health', 'Other'];

export const getExpenses = (params = {}) => {
  const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v)).toString();
  return request(`/expenses${qs ? `?${qs}` : ''}`);
};
export const createExpense = (body) => request('/expenses', { method: 'POST', body: JSON.stringify(body) });
export const updateExpense = (id, body) => request(`/expenses/${id}`, { method: 'PUT', body: JSON.stringify(body) });
export const deleteExpense = (id) => request(`/expenses/${id}`, { method: 'DELETE' });
export const getSummary = (month) => request(`/summary?month=${month}`);
export const setBudget = (month, limit) => request(`/budgets/${month}`, { method: 'PUT', body: JSON.stringify({ limit }) });