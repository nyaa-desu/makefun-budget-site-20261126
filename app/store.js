// Hearth Ledger — state and money math.
//
// The state is the seed data from data.js, kept in the visitor's own
// browser (localStorage) so edits survive a reload and never leave the
// machine. Every figure the site shows is derived here, from the state:
// a category's spent is the sum of its transactions, the planned total is
// the sum of the planned amounts, and the unassigned money is whatever is
// left of the pay after the plan. Nothing is stored as a second copy of a
// total, so the numbers cannot drift apart.

import { HOUSEHOLD, CATEGORIES, TRANSACTIONS, GOALS, SUBSCRIPTIONS } from './data.js';

const STORAGE_KEY = 'hearth-ledger-v1';

export function seedState() {
  return {
    categories: CATEGORIES.map((c) => ({ ...c })),
    transactions: TRANSACTIONS.map((t) => ({ ...t })),
    goals: GOALS.map((g) => ({ ...g })),
    subscriptions: SUBSCRIPTIONS.map((s) => ({ ...s })),
    nextTx: TRANSACTIONS.length + 1,
    nextGoal: GOALS.length + 1,
    nextSub: SUBSCRIPTIONS.length + 1,
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return seedState();
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.transactions) || !Array.isArray(parsed.categories)) {
      return seedState();
    }
    return parsed;
  } catch {
    return seedState();
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // A browser that blocks storage still shows the example; edits just
    // do not survive a reload.
  }
}

export function resetState() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Nothing to clear.
  }
  return seedState();
}

// ---------- formatting ----------

const whole = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const cents = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function money(n) {
  return whole.format(Math.round(n));
}

export function moneyExact(n) {
  return cents.format(n);
}

// ---------- derived totals ----------

export function spentByCategory(state) {
  const spent = {};
  for (const c of state.categories) spent[c.id] = 0;
  for (const t of state.transactions) {
    if (spent[t.cat] !== undefined) spent[t.cat] += t.amount;
  }
  return spent;
}

export function totals(state) {
  const spent = spentByCategory(state);
  let planned = 0;
  let spentTotal = 0;
  const group = {};
  for (const c of state.categories) {
    planned += c.planned;
    spentTotal += spent[c.id];
    if (!group[c.group]) group[c.group] = { planned: 0, spent: 0 };
    group[c.group].planned += c.planned;
    group[c.group].spent += spent[c.id];
  }
  const pay = HOUSEHOLD.takeHome;
  const unassigned = pay - planned;
  const daysLeft = HOUSEHOLD.daysInMonth - HOUSEHOLD.dayOfMonth;
  return {
    pay,
    planned,
    spent: spentTotal,
    spentByCat: spent,
    unassigned,
    savedMoved: group.savings ? group.savings.spent : 0,
    savingsRate: Math.round(((pay - spentTotal) / pay) * 100),
    daysLeft,
    safePerDay: daysLeft > 0 ? unassigned / daysLeft : unassigned,
    group,
  };
}

export function groupShare(state, groupId) {
  const t = totals(state);
  const g = t.group[groupId];
  if (!g || t.planned === 0) return 0;
  return Math.round((g.planned / t.planned) * 100);
}

export function monthsToGo(goal) {
  if (goal.saved >= goal.target) return 0;
  if (!goal.monthly || goal.monthly <= 0) return null;
  return Math.ceil((goal.target - goal.saved) / goal.monthly);
}

export function subscriptionTotals(state) {
  let monthly = 0;
  let yearly = 0;
  for (const s of state.subscriptions) {
    if (!s.active) continue;
    if (s.period === 'monthly') monthly += s.cost;
    else yearly += s.cost;
  }
  return { monthly, yearly, monthlyEquivalent: monthly + yearly / 12 };
}

// ---------- mutations (each saves the state) ----------

export function addTransaction(state, tx) {
  const entry = {
    id: `t${String(state.nextTx).padStart(2, '0')}`,
    day: tx.day,
    desc: tx.desc,
    merchant: tx.merchant,
    cat: tx.cat,
    amount: tx.amount,
  };
  state.nextTx += 1;
  state.transactions.push(entry);
  saveState(state);
  return entry;
}

export function deleteTransaction(state, id) {
  const before = state.transactions.length;
  state.transactions = state.transactions.filter((t) => t.id !== id);
  if (state.transactions.length !== before) saveState(state);
  return state.transactions.length !== before;
}

export function setPlanned(state, catId, amount) {
  const cat = state.categories.find((c) => c.id === catId);
  if (!cat) return false;
  cat.planned = Math.max(0, Math.round(amount));
  saveState(state);
  return true;
}

// Move money between categories: the planned total never changes, only
// where the plan puts it — the YNAB move.
export function moveMoney(state, fromId, toId, amount) {
  const from = state.categories.find((c) => c.id === fromId);
  const to = state.categories.find((c) => c.id === toId);
  if (!from || !to || fromId === toId) return null;
  const moved = Math.max(0, Math.min(Math.round(amount), from.planned));
  if (moved <= 0) return null;
  from.planned -= moved;
  to.planned += moved;
  saveState(state);
  return { moved, from: from.name, to: to.name };
}

export function addToGoal(state, goalId, amount) {
  const goal = state.goals.find((g) => g.id === goalId);
  if (!goal) return false;
  goal.saved = Math.min(goal.target, goal.saved + Math.max(0, Math.round(amount)));
  saveState(state);
  return true;
}

export function addGoal(state, goal) {
  const entry = {
    id: `goal-${state.nextGoal}`,
    name: goal.name,
    detail: goal.detail || '',
    target: Math.max(1, Math.round(goal.target)),
    saved: 0,
    monthly: Math.max(0, Math.round(goal.monthly || 0)),
  };
  state.nextGoal += 1;
  state.goals.push(entry);
  saveState(state);
  return entry;
}

export function toggleSubscription(state, subId) {
  const sub = state.subscriptions.find((s) => s.id === subId);
  if (!sub) return null;
  sub.active = !sub.active;
  saveState(state);
  return sub;
}

export function addSubscription(state, sub) {
  const entry = {
    id: `sub-${state.nextSub}`,
    name: sub.name,
    kind: sub.kind || 'Other',
    cost: Math.max(0, sub.cost),
    period: sub.period === 'yearly' ? 'yearly' : 'monthly',
    dueDay: Math.min(28, Math.max(1, Math.round(sub.dueDay || 1))),
    active: true,
  };
  state.nextSub += 1;
  state.subscriptions.push(entry);
  saveState(state);
  return entry;
}

export function categoryById(state, id) {
  return state.categories.find((c) => c.id === id);
}
