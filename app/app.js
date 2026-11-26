// Hearth Ledger — the shell: routing, events and the page frame.
//
// One page, six views, reached by hash links (#/, #/budget, #/transactions,
// #/goals, #/subscriptions, #/guide). Every control is handled here by
// delegation on the document, so a re-render never loses a handler.
//
// Two things this file is careful about, learned the hard way:
//  - Confirmation messages live in `notices`, a module-level object that
//    survives re-renders. A flash shown only inside the redrawn page would
//    vanish the instant the page redrew itself.
//  - The ledger's search and filter never re-render: they hide and show
//    table rows in place, so the search box keeps its focus while you type.

import { HOUSEHOLD, MONTHS } from './data.js';
import {
  loadState,
  resetState,
  totals,
  addTransaction,
  deleteTransaction,
  setPlanned,
  moveMoney,
  addToGoal,
  addGoal,
  toggleSubscription,
  addSubscription,
  categoryById,
  money,
  moneyExact,
} from './store.js';
import { drawSpendBars, drawPlanDonut } from './charts.js';
import {
  pageDashboard,
  pageBudget,
  pageTransactions,
  pageGoals,
  pageSubscriptions,
  pageGuide,
} from './pages.js';

const ROUTES = {
  '': { title: 'Dashboard', render: pageDashboard },
  budget: { title: 'Budget', render: pageBudget },
  transactions: { title: 'Transactions', render: pageTransactions },
  goals: { title: 'Goals', render: pageGoals },
  subscriptions: { title: 'Subscriptions', render: pageSubscriptions },
  guide: { title: 'How it works', render: pageGuide },
};

const NAV = [
  ['', 'Dashboard'],
  ['budget', 'Budget'],
  ['transactions', 'Transactions'],
  ['goals', 'Goals'],
  ['subscriptions', 'Subscriptions'],
  ['guide', 'How it works'],
];

let state = loadState();
// Notices survive re-renders; navigation clears them.
const notices = {};

function route() {
  const hash = location.hash.replace(/^#\/?/, '').split('/')[0];
  return ROUTES[hash] ? hash : '';
}

function render() {
  const r = route();
  const page = ROUTES[r];
  const t = totals(state);
  const app = document.getElementById('app');
  app.innerHTML = page.render(state, notices);
  drawCharts(r, t);
  document.querySelectorAll('.topnav a').forEach((a) => {
    a.classList.toggle('active', a.dataset.route === r);
    if (a.dataset.route === r) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  document.title = `Hearth Ledger — ${page.title}`;
  window.__shotReady = true;
}

function drawCharts(r, t) {
  if (r !== '') return;
  const bars = document.getElementById('chart-spend');
  if (bars) drawSpendBars(bars, MONTHS, HOUSEHOLD.takeHome);
  const donut = document.getElementById('chart-donut');
  if (donut) {
    drawPlanDonut(donut, [
      { label: 'Needs', value: t.group.needs.planned, color: '#1e4d3a' },
      { label: 'Wants', value: t.group.wants.planned, color: '#c2703d' },
      { label: 'Savings', value: t.group.savings.planned, color: '#b45309' },
    ]);
  }
}

// ---------- ledger filter: DOM-only, keeps focus ----------

function filterLedger() {
  const filter = document.getElementById('tx-filter');
  const search = document.getElementById('tx-search');
  const count = document.getElementById('tx-count');
  if (!filter || !search) return;
  const cat = filter.value;
  const q = search.value.trim().toLowerCase();
  let shown = 0;
  document.querySelectorAll('.ledger tbody tr').forEach((row) => {
    const okCat = !cat || row.dataset.cat === cat;
    const okQ = !q || row.dataset.search.includes(q);
    row.style.display = okCat && okQ ? '' : 'none';
    if (okCat && okQ) shown += 1;
  });
  if (count) count.textContent = `${shown} shown`;
}

// ---------- form helpers ----------

function numValue(input, fallback) {
  const n = Number(input?.value);
  return Number.isFinite(n) ? n : fallback;
}

function readForm(form) {
  const data = new FormData(form);
  const out = {};
  for (const [k, v] of data.entries()) out[k] = typeof v === 'string' ? v.trim() : v;
  return out;
}

// ---------- events ----------

document.addEventListener('submit', (event) => {
  const form = event.target;
  event.preventDefault();

  if (form.id === 'move-form') {
    const fields = readForm(form);
    const result = moveMoney(state, fields.from, fields.to, Number(fields.amount));
    if (result) {
      notices.move = `Moved ${money(result.moved)} from ${result.from} to ${result.to}. The planned total is unchanged.`;
    } else {
      notices.move = 'Nothing moved — pick two different categories and an amount the first one can spare.';
    }
    render();
    return;
  }

  if (form.id === 'add-tx') {
    const fields = readForm(form);
    const amount = Number(fields.amount);
    const day = Math.min(30, Math.max(1, Math.round(Number(fields.day) || HOUSEHOLD.dayOfMonth)));
    if (!fields.desc || !fields.merchant || !categoryById(state, fields.cat) || !(amount > 0)) {
      notices.tx = 'Fill in every field — a description, a merchant, a category and an amount above $0.';
      render();
      return;
    }
    addTransaction(state, { day, desc: fields.desc, merchant: fields.merchant, cat: fields.cat, amount });
    const cat = categoryById(state, fields.cat);
    notices.tx = `Added ${fields.desc} — ${moneyExact(amount)} to ${cat ? cat.name : fields.cat}. Every total on the site moved with it.`;
    render();
    return;
  }

  if (form.dataset.goalForm) {
    const fields = readForm(form);
    const amount = Number(fields.amount);
    const goal = state.goals.find((g) => g.id === form.dataset.goalForm);
    if (goal && amount > 0) {
      addToGoal(state, goal.id, amount);
      notices.goal = `Added ${money(amount)} to ${goal.name} — now ${money(goal.saved)} of ${money(goal.target)}.`;
    } else {
      notices.goal = 'Enter an amount above $0 to add to the goal.';
    }
    render();
    return;
  }

  if (form.id === 'add-goal') {
    const fields = readForm(form);
    const target = Number(fields.target);
    if (!fields.name || !(target > 0)) {
      notices.goal = 'Give the goal a name and a target above $0.';
      render();
      return;
    }
    const goal = addGoal(state, {
      name: fields.name,
      detail: fields.detail,
      target,
      monthly: Number(fields.monthly) || 0,
    });
    notices.goal = `Started “${goal.name}” — ${money(goal.target)} to save, ${money(goal.monthly)} a month.`;
    render();
    return;
  }

  if (form.id === 'add-sub') {
    const fields = readForm(form);
    const cost = Number(fields.cost);
    if (!fields.name || !(cost > 0)) {
      notices.sub = 'Give the subscription a name and a cost above $0.';
      render();
      return;
    }
    const sub = addSubscription(state, {
      name: fields.name,
      kind: fields.kind,
      cost,
      period: fields.period,
      dueDay: Number(fields.dueDay) || 1,
    });
    notices.sub = `Added ${sub.name} — ${money(cost)} ${sub.period === 'monthly' ? 'a month' : 'a year'}.`;
    render();
  }
});

document.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action], [data-quick], [data-sub-id], [data-delete-tx]');
  if (!el) return;

  if (el.dataset.action === 'reset-data') {
    state = resetState();
    notices.flash = 'The example data is back — November as the Riveras left it.';
    render();
    return;
  }

  if (el.dataset.quick) {
    const goal = state.goals.find((g) => g.id === el.dataset.quick);
    const amount = Number(el.dataset.amount) || 0;
    if (goal && amount > 0) {
      addToGoal(state, goal.id, amount);
      notices.goal = `Added ${money(amount)} to ${goal.name} — now ${money(goal.saved)} of ${money(goal.target)}.`;
      render();
    }
    return;
  }

  if (el.dataset.subId) {
    const sub = toggleSubscription(state, el.dataset.subId);
    if (sub) {
      notices.sub = sub.active
        ? `${sub.name} is back on — ${money(sub.cost)} ${sub.period === 'monthly' ? 'a month' : 'a year'}.`
        : `${sub.name} cancelled — that frees ${money(sub.period === 'monthly' ? sub.cost * 12 : sub.cost)} a year.`;
      render();
    }
    return;
  }

  if (el.dataset.deleteTx) {
    const tx = state.transactions.find((x) => x.id === el.dataset.deleteTx);
    if (tx && deleteTransaction(state, tx.id)) {
      notices.tx = `Deleted ${tx.desc} (${money(tx.amount)}). The totals moved with it.`;
      render();
    }
  }
});

document.addEventListener('change', (event) => {
  const el = event.target;
  if (el.classList && el.classList.contains('plan-input')) {
    const amount = numValue(el, null);
    if (amount === null || amount < 0) {
      notices.flash = 'A planned amount has to be $0 or more.';
      render();
      return;
    }
    const cat = categoryById(state, el.dataset.cat);
    setPlanned(state, el.dataset.cat, amount);
    const t = totals(state);
    notices.flash = `${cat ? cat.name : 'Category'} is now planned at ${money(amount)} a month. ${money(t.unassigned)} still unassigned.`;
    render();
    return;
  }
  if (el.id === 'tx-filter') filterLedger();
});

document.addEventListener('input', (event) => {
  if (event.target.id === 'tx-search') filterLedger();
});

window.addEventListener('hashchange', () => {
  for (const k of Object.keys(notices)) delete notices[k];
  render();
  window.scrollTo(0, 0);
});

// ---------- shell ----------

function shell() {
  const header = document.querySelector('header.topbar');
  header.innerHTML = `
    <a class="brand" href="#/"><span class="brand-mark">H</span><span class="brand-name">Hearth Ledger</span><span class="brand-tag">every dollar has a job</span></a>
    <nav class="topnav" aria-label="Sections">
      ${NAV.map(([r, label]) => `<a href="#/${r}" data-route="${r}">${label}</a>`).join('')}
    </nav>`;
  const footer = document.querySelector('footer.pagefoot');
  footer.innerHTML = `
    <p>Hearth Ledger — the Rivera family’s November budget, an example. Your edits live only in this browser.</p>
    <p><button type="button" class="linklike" data-action="reset-data">Reset the example data</button> · Built as an entry for the make.fun best household budget site bounty.</p>`;
}

shell();
render();
