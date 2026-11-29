// Hearthside state, routing and interactions. The state lives in memory and is
// saved to this browser's local storage, so a refresh keeps the household's
// edits; nothing is ever sent anywhere.

import { CATEGORIES, TRANSACTIONS, BILLS, GOALS, MONTHLY_HISTORY, HOUSEHOLD, categoryById } from './data.js';
import { dashboardView, transactionsView, budgetsView, goalsView, insightsView } from './views.js';
import { drawDonut, drawMonthBars } from './charts.js';
import { money } from './format.js';

const STORE_KEY = 'hearthside-v1';
const CURRENT_MONTH = '2026-11';

const app = document.getElementById('app');

function freshState() {
  return {
    txs: TRANSACTIONS.map((t) => ({ ...t })),
    budgets: Object.fromEntries(CATEGORIES.map((c) => [c.id, c.budget])),
    goals: GOALS.map((g) => ({ ...g })),
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return freshState();
    const saved = JSON.parse(raw);
    if (!Array.isArray(saved.txs) || typeof saved.budgets !== 'object' || !Array.isArray(saved.goals)) return freshState();
    return saved;
  } catch {
    return freshState();
  }
}

function saveState() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
  } catch {
    // Private browsing or storage full: the site still works for this visit.
  }
}

let state = loadState();
let filterCat = '';
let filterQ = '';

// ---- derived figures: every page reads these, so the pages always agree ----

function derive() {
  const monthTxs = state.txs.filter((t) => t.date.startsWith(CURRENT_MONTH));
  const income = monthTxs.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const expenses = monthTxs.filter((t) => t.type === 'expense');
  const saved = expenses.filter((t) => t.category === 'savings').reduce((s, t) => s + t.amount, 0);
  const spent = expenses.filter((t) => t.category !== 'savings').reduce((s, t) => s + t.amount, 0);
  const left = income - spent - saved;

  const byCat = CATEGORIES.map((c) => ({
    ...c,
    budget: state.budgets[c.id] ?? c.budget,
    spent: expenses.filter((t) => t.category === c.id).reduce((s, t) => s + t.amount, 0),
  }));

  const months = MONTHLY_HISTORY.map((m) => ({ label: m.label, income: m.income, spent: m.spent }));
  months.push({ label: 'Nov', income, spent: spent + saved });

  const needsIds = ['housing', 'groceries', 'utilities', 'transport', 'kids', 'health'];
  const wantsIds = ['dining', 'entertainment', 'subscriptions', 'shopping', 'other'];
  const sumIds = (ids) => byCat.filter((c) => ids.includes(c.id)).reduce((s, c) => s + c.spent, 0);

  return {
    household: HOUSEHOLD,
    month: CURRENT_MONTH,
    txs: monthTxs,
    income,
    spent,
    saved,
    left,
    savingsRate: income > 0 ? saved / income : 0,
    byCat,
    months,
    bills: BILLS,
    goals: state.goals,
    savedThisMonth: saved,
    categories: CATEGORIES,
    split: { needs: sumIds(needsIds), wants: sumIds(wantsIds), saved },
  };
}

function filteredTxs(d) {
  const q = filterQ.trim().toLowerCase();
  return [...d.txs]
    .filter((t) => (filterCat ? t.category === filterCat : true))
    .filter((t) => (q ? t.desc.toLowerCase().includes(q) || categoryById(t.category).label.toLowerCase().includes(q) : true))
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

// ---- routing ----

const ROUTES = {
  '': (d) => dashboardView(d),
  transactions: (d) => transactionsView({ ...d, filterCat, filterQ, filtered: filteredTxs(d), filteredSpent: filteredTxs(d).filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0) }),
  budgets: (d) => budgetsView(d),
  goals: (d) => goalsView(d),
  insights: (d) => insightsView(d),
};

function route() {
  return (location.hash.replace(/^#\/?/, '') || '').split('/')[0];
}

function render() {
  window.__shotReady = false;
  const d = derive();
  const name = route();
  const view = ROUTES[name] || ROUTES[''];
  app.innerHTML = view(d);
  document.querySelectorAll('.site-nav a').forEach((a) => {
    a.classList.toggle('active', (a.dataset.route || '') === name);
  });
  document.title = `${name ? name[0].toUpperCase() + name.slice(1) : 'Dashboard'} | Hearthside — Household Budget Planner`;
  if (name === '') {
    const donut = document.getElementById('donut');
    if (donut) {
      drawDonut(
        donut,
        d.byCat.filter((c) => c.id !== 'savings' && c.spent > 0).map((c) => ({ label: c.label, value: c.spent, color: c.color })),
      );
    }
    const bars = document.getElementById('bars');
    if (bars) drawMonthBars(bars, d.months);
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

// ---- interactions (one delegated listener for the whole app) ----

app.addEventListener('click', (event) => {
  const del = event.target.closest('[data-delete-tx]');
  if (del) {
    state.txs = state.txs.filter((t) => t.id !== del.dataset.deleteTx);
    saveState();
    render();
    return;
  }
  const goal = event.target.closest('[data-goal-add]');
  if (goal) {
    const g = state.goals.find((x) => x.id === goal.dataset.goalAdd);
    if (!g) return;
    const amount = Number(goal.dataset.amount);
    g.saved = Math.min(g.target, g.saved + amount);
    state.txs.push({
      id: `u${Date.now()}`,
      date: '2026-11-28',
      desc: `Contribution — ${g.name}`,
      category: 'savings',
      amount,
      type: 'expense',
    });
    saveState();
    render();
  }
});

app.addEventListener('submit', (event) => {
  if (event.target.id === 'add-tx') {
    event.preventDefault();
    const form = event.target;
    const desc = form.desc.value.trim();
    const amount = Number(form.amount.value);
    const date = form.date.value || '2026-11-28';
    if (!desc || !(amount > 0)) return;
    state.txs.push({
      id: `u${Date.now()}`,
      date,
      desc,
      category: form.category.value,
      amount,
      type: form.type.value,
    });
    saveState();
    render();
    const msg = document.getElementById('add-tx-msg');
    if (msg) msg.textContent = `Added ${desc} — ${money(amount)}. Totals updated everywhere.`;
  }
});

app.addEventListener('click', (event) => {
  if (event.target.id === 'save-budgets') {
    document.querySelectorAll('[data-budget-for]').forEach((input) => {
      const value = Number(input.value);
      if (Number.isFinite(value) && value >= 0) state.budgets[input.dataset.budgetFor] = value;
    });
    saveState();
    render();
    const msg = document.getElementById('budget-msg');
    if (msg) msg.textContent = 'Budgets saved.';
  }
  if (event.target.id === 'reset-data') {
    state = freshState();
    saveState();
    render();
  }
});

app.addEventListener('input', (event) => {
  if (event.target.id === 'filter-q') {
    filterQ = event.target.value;
    render();
    const q = document.getElementById('filter-q');
    if (q) {
      q.focus();
      q.setSelectionRange(q.value.length, q.value.length);
    }
  }
});

app.addEventListener('change', (event) => {
  if (event.target.id === 'filter-cat') {
    filterCat = event.target.value;
    render();
  }
});

window.addEventListener('hashchange', render);

export function start() {
  render();
}
