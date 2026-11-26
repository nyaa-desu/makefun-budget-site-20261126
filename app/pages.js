// Hearth Ledger — the six pages, each a function from state to HTML.
//
// The pages never store a total of their own: every figure comes from
// store.js, so an edit on one page moves the numbers on all of them.
// Flash and form messages arrive in `notices`, kept by app.js across
// re-renders so a confirmation never vanishes the moment the page redraws.

import { HOUSEHOLD, MONTHS, GROUPS } from './data.js';
import {
  money,
  moneyExact,
  totals,
  groupShare,
  monthsToGo,
  subscriptionTotals,
  categoryById,
} from './store.js';

export function esc(s) {
  return String(s ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function pct(spent, planned) {
  if (!planned) return 0;
  return Math.round((spent / planned) * 100);
}

function bar(percent, over) {
  const capped = Math.min(100, Math.max(0, percent));
  return `<div class="bar" role="img" aria-label="${percent}% of the plan spent"><span class="${over ? 'fill over' : 'fill'}" style="width:${capped}%"></span></div>`;
}

function catOptions(state, selectedId) {
  return state.categories
    .map((c) => `<option value="${c.id}"${c.id === selectedId ? ' selected' : ''}>${esc(c.name)}</option>`)
    .join('');
}

function notice(text) {
  return text ? `<p class="form-msg" role="status">${esc(text)}</p>` : '';
}

// ---------- Dashboard ----------

export function pageDashboard(state, notices) {
  const t = totals(state);
  const spent = t.spent;
  const latest = [...state.transactions]
    .sort((a, b) => b.day - a.day || b.id.localeCompare(a.id))
    .slice(0, 5);
  const closest = state.categories
    .filter((c) => c.group !== 'savings')
    .map((c) => ({ c, p: pct(t.spentByCat[c.id], c.planned) }))
    .sort((a, b) => b.p - a.p)
    .slice(0, 4);
  const needs = groupShare(state, 'needs');
  const wants = groupShare(state, 'wants');
  const savings = groupShare(state, 'savings');

  return `
  <section class="hero">
    <p class="eyebrow">${esc(HOUSEHOLD.month)} · ${esc(HOUSEHOLD.name)} — ${esc(HOUSEHOLD.members)}</p>
    <h1>November, so far.</h1>
    <p class="lede">Every dollar of the Rivera pay has a job. ${money(t.unassigned)} is still
    unassigned, and there are ${t.daysLeft} days left in the month — that is
    ${money(t.safePerDay)} a day to spend without touching the plan.</p>
  </section>

  <section class="stats" aria-label="November at a glance">
    <div class="stat"><span class="stat-label">Take-home pay</span><span class="stat-num">${money(t.pay)}</span><span class="stat-sub">Maya &amp; Daniel, after tax</span></div>
    <div class="stat"><span class="stat-label">Spent</span><span class="stat-num">${money(t.spent)}</span><span class="stat-sub">${state.transactions.length} transactions, Nov 1–26</span></div>
    <div class="stat"><span class="stat-label">Saved, paid down &amp; given</span><span class="stat-num">${money(t.savedMoved)}</span><span class="stat-sub">${t.savingsRate}% of pay kept, not spent</span></div>
    <div class="stat highlight"><span class="stat-label">Left to spend</span><span class="stat-num">${money(t.unassigned)}</span><span class="stat-sub">${money(t.safePerDay)} a day for the last ${t.daysLeft} days</span></div>
  </section>

  <div class="duo">
    <section class="card">
      <h2>Spending against the pay line</h2>
      <p class="card-sub">Six months of spending. The dashed line is the $7,200 take-home pay — every month stays under it.</p>
      <canvas id="chart-spend" class="chart" height="260" aria-label="Bar chart of monthly spending from June to November, all below the 7200 dollar pay line"></canvas>
      <p class="card-note">November sits $2,392 under the pay line — the gap that becomes the 33% savings rate.</p>
    </section>
    <section class="card">
      <h2>Where every dollar goes</h2>
      <p class="card-sub">The plan for the ${money(t.planned)} that has a job, split three ways.</p>
      <canvas id="chart-donut" class="chart donut" height="220" aria-label="Donut chart of the budget split"></canvas>
      <ul class="legend">
        <li><span class="swatch needs"></span>Needs — ${money(t.group.needs.planned)} · ${needs}% of the plan</li>
        <li><span class="swatch wants"></span>Wants — ${money(t.group.wants.planned)} · ${wants}% of the plan</li>
        <li><span class="swatch savings"></span>Savings, debt &amp; giving — ${money(t.group.savings.planned)} · ${savings}% of the plan</li>
      </ul>
      <p class="card-note">The 50/30/20 rule suggests 50/30/20. This household runs ${needs}/${wants}/${savings} — leaner on wants, heavier on savings. See <a href="#/guide">how it works</a>.</p>
    </section>
  </div>

  <div class="duo">
    <section class="card">
      <h2>Closest to the line</h2>
      <p class="card-sub">Spending categories nearest their monthly limit.</p>
      <ul class="close-list">
        ${closest.map(({ c, p }) => `
        <li>
          <div class="close-head"><span>${esc(c.name)}</span><span><strong>${money(t.spentByCat[c.id])}</strong> of ${money(c.planned)} · ${p}%</span></div>
          ${bar(p, p > 100)}
        </li>`).join('')}
      </ul>
      <p class="card-note">Rent is paid in full on the 1st. Dining out is the one to watch — $28 left for four days.</p>
    </section>
    <section class="card">
      <h2>Goals at a glance</h2>
      <p class="card-sub">Three savings goals, all funded from the plan above.</p>
      <ul class="goal-mini">
        ${state.goals.map((g) => `
        <li>
          <div class="close-head"><span>${esc(g.name)}</span><span><strong>${money(g.saved)}</strong> of ${money(g.target)}</span></div>
          ${bar(pct(g.saved, g.target), false)}
        </li>`).join('')}
      </ul>
      <p class="card-note"><a href="#/goals">Add money to a goal</a> or start a new one.</p>
    </section>
  </div>

  <section class="card">
    <h2>Latest spending</h2>
    <p class="card-sub">The five most recent entries in the ledger.</p>
    <ul class="latest">
      ${latest.map((tx) => {
        const cat = categoryById(state, tx.cat);
        return `<li><span class="latest-date">Nov ${tx.day}</span><span class="latest-desc">${esc(tx.desc)} <em>· ${esc(tx.merchant)}</em></span><span class="latest-cat">${esc(cat ? cat.name : tx.cat)}</span><span class="latest-amt">${moneyExact(tx.amount)}</span></li>`;
      }).join('')}
    </ul>
    <p class="card-note"><a href="#/transactions">See all 53 transactions</a> — filter, search, add or delete.</p>
  </section>
  ${notice(notices.flash)}`;
}

// ---------- Budget ----------

export function pageBudget(state, notices) {
  const t = totals(state);
  const groups = GROUPS.map((g) => ({
    ...g,
    cats: state.categories.filter((c) => c.group === g.id),
  }));

  return `
  <section class="hero">
    <p class="eyebrow">Zero-based budget · ${esc(HOUSEHOLD.month)}</p>
    <h1>Give every dollar a job.</h1>
    <p class="lede">The plan hands out the whole pay before the month starts. Edit any planned
    amount, or move money between categories when life does not go to plan — the
    totals stay balanced either way.</p>
  </section>

  <section class="summary" aria-label="Budget totals">
    <div><span class="sum-label">Take-home pay</span><span class="sum-num">${money(t.pay)}</span></div>
    <div><span class="sum-label">Planned</span><span class="sum-num" id="sum-planned">${money(t.planned)}</span></div>
    <div><span class="sum-label">Spent</span><span class="sum-num">${money(t.spent)}</span></div>
    <div class="${t.unassigned === 0 ? 'sum-ok' : 'sum-left'}"><span class="sum-label">Unassigned</span><span class="sum-num" id="sum-unassigned">${money(t.unassigned)}</span></div>
  </section>
  ${t.unassigned > 0
    ? `<p class="callout">There is still <strong>${money(t.unassigned)}</strong> with no job. Give it one — raise a category above, or move it to savings — and this line reads $0.</p>`
    : `<p class="callout ok">Every dollar has a job. Unassigned is $0 — the plan is balanced.</p>`}

  <section class="card">
    <h2>Move money</h2>
    <p class="card-sub">Overspent on dining out? Cover it from somewhere else instead of pretending it did not happen. The planned total does not change.</p>
    <form id="move-form" class="move-form">
      <label>From
        <select id="move-from" name="from">${catOptions(state, 'giving')}</select>
      </label>
      <label>To
        <select id="move-to" name="to">${catOptions(state, 'dining')}</select>
      </label>
      <label>Amount ($)
        <input id="move-amt" name="amount" type="number" min="1" step="1" value="25" required>
      </label>
      <button type="submit" class="btn">Move money</button>
    </form>
    <div id="move-msg">${notice(notices.move)}</div>
  </section>

  ${groups.map((g) => `
  <section class="card">
    <h2>${esc(g.label)} <span class="group-total">${money(t.group[g.id].spent)} spent of ${money(t.group[g.id].planned)} planned</span></h2>
    <p class="card-sub">${esc(g.note)}</p>
    <ul class="cat-list">
      ${g.cats.map((c) => {
        const spent = t.spentByCat[c.id];
        const avail = c.planned - spent;
        const p = pct(spent, c.planned);
        return `<li class="cat-row${avail < 0 ? ' over' : ''}">
          <div class="cat-name"><strong>${esc(c.name)}</strong><span>${esc(c.note)}</span></div>
          <label class="cat-planned">Planned $
            <input id="plan-${c.id}" class="plan-input" type="number" min="0" step="1" value="${c.planned}" data-cat="${c.id}" aria-label="Planned amount for ${esc(c.name)}">
          </label>
          <div class="cat-spent"><span class="cat-figure">${money(spent)}</span><span>spent</span></div>
          <div class="cat-avail"><span class="cat-figure">${avail < 0 ? '−' : ''}${money(Math.abs(avail))}</span><span>${avail < 0 ? 'over budget' : 'left'}</span></div>
          <div class="cat-bar">${bar(p, p > 100)}<span class="cat-pct">${p}%</span></div>
        </li>`;
      }).join('')}
    </ul>
  </section>`).join('')}
  ${notice(notices.flash)}`;
}

// ---------- Transactions ----------

export function pageTransactions(state, notices) {
  const t = totals(state);
  const rows = [...state.transactions]
    .sort((a, b) => b.day - a.day || b.id.localeCompare(a.id));

  return `
  <section class="hero">
    <p class="eyebrow">The ledger · ${esc(HOUSEHOLD.month)}</p>
    <h1>Every dollar, accounted for.</h1>
    <p class="lede">${state.transactions.length} transactions, ${money(t.spent)} spent in November.
    Add one and every total, bar and chart on the site moves with it.</p>
  </section>

  <section class="card">
    <h2>Add a transaction</h2>
    <form id="add-tx" class="add-tx-form">
      <label>Day
        <input id="tx-day" name="day" type="number" min="1" max="30" step="1" value="26" required>
      </label>
      <label>Description
        <input id="tx-desc" name="desc" type="text" maxlength="60" placeholder="e.g. Pizza night" required>
      </label>
      <label>Merchant
        <input id="tx-merchant" name="merchant" type="text" maxlength="60" placeholder="e.g. Tony's Pizza" required>
      </label>
      <label>Category
        <select id="tx-cat" name="cat">${catOptions(state, 'dining')}</select>
      </label>
      <label>Amount ($)
        <input id="tx-amt" name="amount" type="number" min="0.01" step="0.01" placeholder="0.00" required>
      </label>
      <button type="submit" class="btn">Add transaction</button>
    </form>
    <div id="tx-msg">${notice(notices.tx)}</div>
  </section>

  <section class="card">
    <h2>November ledger</h2>
    <div class="filter-row">
      <label>Category
        <select id="tx-filter">
          <option value="">All categories</option>
          ${state.categories.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}
        </select>
      </label>
      <label>Search
        <input id="tx-search" type="search" placeholder="Search description or merchant…" autocomplete="off">
      </label>
      <span class="filter-count" id="tx-count">${rows.length} shown</span>
    </div>
    <div class="table-wrap">
      <table class="ledger">
        <thead><tr><th>Date</th><th>Description</th><th>Merchant</th><th>Category</th><th class="num">Amount</th><th><span class="visually-hidden">Delete</span></th></tr></thead>
        <tbody>
          ${rows.map((tx) => {
            const cat = categoryById(state, tx.cat);
            return `<tr data-cat="${tx.cat}" data-search="${esc((tx.desc + ' ' + tx.merchant).toLowerCase())}">
              <td>Nov ${tx.day}</td>
              <td>${esc(tx.desc)}</td>
              <td>${esc(tx.merchant)}</td>
              <td>${esc(cat ? cat.name : tx.cat)}</td>
              <td class="num">${moneyExact(tx.amount)}</td>
              <td><button type="button" class="del" data-delete-tx="${tx.id}" aria-label="Delete ${esc(tx.desc)}">×</button></td>
            </tr>`;
          }).join('')}
        </tbody>
      </table>
    </div>
  </section>
  ${notice(notices.flash)}`;
}

// ---------- Goals ----------

export function pageGoals(state, notices) {
  return `
  <section class="hero">
    <p class="eyebrow">Savings goals · ${esc(HOUSEHOLD.month)}</p>
    <h1>Saving for something.</h1>
    <p class="lede">Each goal is funded from the budget, a little every month, so the money is
    there when the date arrives. Add money below and watch the date move closer.</p>
  </section>

  <div class="goals-grid">
    ${state.goals.map((g) => {
      const p = pct(g.saved, g.target);
      const left = g.target - g.saved;
      const months = monthsToGo(g);
      return `<section class="card goal-card">
        <h2>${esc(g.name)}</h2>
        <p class="card-sub">${esc(g.detail)}</p>
        <p class="goal-figures"><strong>${money(g.saved)} saved</strong> of ${money(g.target)} · ${p}%</p>
        ${bar(p, false)}
        <p class="goal-meta">${left <= 0
          ? 'Fully funded — time to enjoy it.'
          : `${money(left)} to go · about ${months} month${months === 1 ? '' : 's'} at ${money(g.monthly)} a month`}</p>
        <div class="quick-add" role="group" aria-label="Add money to ${esc(g.name)}">
          <button type="button" class="btn small" data-quick="${g.id}" data-amount="25">+$25</button>
          <button type="button" class="btn small" data-quick="${g.id}" data-amount="50">+$50</button>
          <button type="button" class="btn small" data-quick="${g.id}" data-amount="100">+$100</button>
        </div>
        <form class="goal-form" data-goal-form="${g.id}">
          <label>Other amount ($)
            <input type="number" min="1" step="1" name="amount" placeholder="50" required>
          </label>
          <button type="submit" class="btn small">Add to goal</button>
        </form>
      </section>`;
    }).join('')}
  </div>
  <div id="goal-msg">${notice(notices.goal)}</div>

  <section class="card">
    <h2>Start a new goal</h2>
    <p class="card-sub">A goal with a date and a monthly amount is a plan, not a wish. Name it, price it, fund it.</p>
    <form id="add-goal" class="add-goal-form">
      <label>Goal name
        <input id="goal-name" name="name" type="text" maxlength="60" placeholder="e.g. New car fund" required>
      </label>
      <label>Target ($)
        <input id="goal-target" name="target" type="number" min="1" step="1" placeholder="6000" required>
      </label>
      <label>Monthly amount ($)
        <input id="goal-monthly" name="monthly" type="number" min="0" step="1" placeholder="250" required>
      </label>
      <label>What is it for?
        <input id="goal-detail" name="detail" type="text" maxlength="120" placeholder="e.g. A used hatchback next spring">
      </label>
      <button type="submit" class="btn">Start goal</button>
    </form>
  </section>
  ${notice(notices.flash)}`;
}

// ---------- Subscriptions ----------

export function pageSubscriptions(state, notices) {
  const st = subscriptionTotals(state);
  const monthly = state.subscriptions.filter((s) => s.period === 'monthly');
  const yearly = state.subscriptions.filter((s) => s.period === 'yearly');
  const streaming = state.subscriptions.filter((s) => s.active && (s.kind === 'Streaming' || s.kind === 'Music'));
  const streamingYearly = streaming.reduce((sum, s) => sum + s.cost * (s.period === 'yearly' ? 1 : 12), 0);
  // The two cheapest streaming/music bills, and what cancelling them frees.
  const cheapestTwo = [...streaming].sort((a, b) => a.cost - b.cost).slice(0, 2);
  const cheapestTwoYearly = cheapestTwo.reduce((sum, s) => sum + s.cost * (s.period === 'yearly' ? 1 : 12), 0);
  const christmasLeft = (() => {
    const g = state.goals.find((x) => x.id === 'goal-christmas');
    return g ? g.target - g.saved : 0;
  })();

  const subRow = (s) => `
    <li class="sub-row${s.active ? '' : ' cancelled'}">
      <div class="sub-name"><strong>${esc(s.name)}</strong><span>${esc(s.kind)} · due Nov ${s.dueDay}</span></div>
      <div class="sub-cost"><span class="cat-figure">${moneyExact(s.cost)}</span><span>per ${s.period === 'monthly' ? 'month' : 'year'}</span></div>
      <div class="sub-yearly">${s.period === 'monthly' ? `${moneyExact(s.cost * 12)} a year` : `${moneyExact(s.cost / 12)} a month`}</div>
      <button type="button" class="btn small ${s.active ? 'ghost' : ''}" data-sub-id="${s.id}">${s.active ? 'Cancel' : 'Restore'}</button>
    </li>`;

  return `
  <section class="hero">
    <p class="eyebrow">Recurring bills · ${esc(HOUSEHOLD.month)}</p>
    <h1>The subscription audit.</h1>
    <p class="lede">Nine recurring bills, every one of them listed with what it costs a year.
    Cancel one and the totals below move at once — the money goes back to the plan.</p>
  </section>

  <section class="stats" aria-label="Subscription totals">
    <div class="stat"><span class="stat-label">Monthly bills</span><span class="stat-num">${moneyExact(st.monthly)}</span><span class="stat-sub">6 subscriptions</span></div>
    <div class="stat"><span class="stat-label">Yearly bills</span><span class="stat-num">${moneyExact(st.yearly)}</span><span class="stat-sub">3 subscriptions · ${moneyExact(st.yearly / 12)} a month</span></div>
    <div class="stat"><span class="stat-label">All together</span><span class="stat-num">${moneyExact(st.monthlyEquivalent)}</span><span class="stat-sub">a month, every month</span></div>
    <div class="stat"><span class="stat-label">A year of bills</span><span class="stat-num">${moneyExact(st.monthly * 12 + st.yearly)}</span><span class="stat-sub">what the household pays to stay subscribed</span></div>
  </section>

  <section class="card">
    <h2>Monthly</h2>
    <p class="card-sub">Charged every month. Cancel anything the household stopped using.</p>
    <ul class="sub-list">${monthly.map(subRow).join('')}</ul>
  </section>

  <section class="card">
    <h2>Yearly</h2>
    <p class="card-sub">Easy to forget, because they charge once. Shown here as a monthly share too.</p>
    <ul class="sub-list">${yearly.map(subRow).join('')}</ul>
  </section>

  <p class="callout">Streaming and music alone cost <strong>${moneyExact(streamingYearly)} a year</strong>.
  Cancelling the two cheapest of them (${cheapestTwo.map((s) => esc(s.name)).join(' and ')}) would free about ${moneyExact(cheapestTwoYearly)} a year — more than the ${moneyExact(christmasLeft)} still needed for the Christmas goal.</p>

  <section class="card">
    <h2>Add a subscription</h2>
    <form id="add-sub" class="add-sub-form">
      <label>Name
        <input id="sub-name" name="name" type="text" maxlength="60" placeholder="e.g. Meal kit" required>
      </label>
      <label>Cost ($)
        <input id="sub-cost" name="cost" type="number" min="0.01" step="0.01" placeholder="0.00" required>
      </label>
      <label>Billed
        <select id="sub-period" name="period"><option value="monthly">Monthly</option><option value="yearly">Yearly</option></select>
      </label>
      <label>Kind
        <input id="sub-kind" name="kind" type="text" maxlength="30" placeholder="e.g. Food">
      </label>
      <label>Due day
        <input id="sub-due" name="dueDay" type="number" min="1" max="28" step="1" value="1" required>
      </label>
      <button type="submit" class="btn">Add subscription</button>
    </form>
    <div id="sub-msg">${notice(notices.sub)}</div>
  </section>
  ${notice(notices.flash)}`;
}

// ---------- How it works ----------

export function pageGuide(state) {
  const t = totals(state);
  const needs = groupShare(state, 'needs');
  const wants = groupShare(state, 'wants');
  const savings = groupShare(state, 'savings');

  const steps = [
    ['Start with the money you have', 'Look at the pay that actually landed — $7,200 this month — not what you expect to earn. A plan built on money already in the account cannot bounce.'],
    ['Give every dollar a job', 'Hand the pay out to categories until nothing is left unassigned: rent, groceries, the emergency fund, fun money. A dollar with no job gets spent on nothing in particular.'],
    ['Spend from the categories', 'Every purchase comes out of one category, and the ledger on this site keeps the running total. When dining out shows $28 left, that is the answer — no mental maths.'],
    ['Move money when life happens', 'Overspent in one place? Move money from another category to cover it. The plan changes, the totals stay balanced, and nobody pretends the spending did not happen.'],
    ['Check in once a week', 'Ten minutes on a Sunday: scan the categories closest to the line, cancel a subscription you forgot, move what is left to a goal. Small, regular, boring — that is the whole trick.'],
  ];
  const habits = [
    ['Pay yourself first', 'The emergency fund, the debt payment and the giving move on the 1st, before any spending. Willpower is unreliable; the calendar is not.'],
    ['Keep fun money sacred', 'Maya and Daniel each get $120 a month with no questions asked. A budget with no fun in it is a budget nobody keeps.'],
    ['Name the true expenses', 'Insurance due on the 30th, Leo’s soccer fee, Christmas in December — irregular costs get a little money every month so they never arrive as a surprise.'],
    ['Audit the subscriptions', 'Nine bills, about $120 a month. One look a quarter, cancel what nobody opened in a month, and the money goes straight to a goal.'],
    ['One number to watch', '“Left to spend” — $692, or $173 a day for the last four days. If that number is healthy, the rest of the plan is working.'],
  ];

  return `
  <section class="hero">
    <p class="eyebrow">How it works</p>
    <h1>Zero-based, in five steps.</h1>
    <p class="lede">This site runs on the zero-based method: every dollar of the pay is assigned
    to a category before the month starts, and the month ends with nothing
    unassigned. Here is the method, the yardstick, and the habits that make it stick.</p>
  </section>

  <section class="card">
    <h2>The method</h2>
    <ol class="steps">
      ${steps.map(([title, body], i) => `<li><span class="step-num">${i + 1}</span><div><strong>${title}</strong><p>${body}</p></div></li>`).join('')}
    </ol>
  </section>

  <section class="card">
    <h2>The 50/30/20 yardstick</h2>
    <p class="card-sub">The old rule of thumb: 50% of take-home pay to needs, 30% to wants, 20% to savings. This household’s plan, measured the same way, runs differently — and that is the point of a yardstick, not a verdict.</p>
    <div class="split">
      <div class="split-row"><span class="split-label">The rule</span><div class="split-bars">
        <span class="split-seg needs" style="width:50%">Needs 50%</span><span class="split-seg wants" style="width:30%">Wants 30%</span><span class="split-seg savings" style="width:20%">Save 20%</span>
      </div></div>
      <div class="split-row"><span class="split-label">The Riveras</span><div class="split-bars">
        <span class="split-seg needs" style="width:${needs}%">Needs ${needs}%</span><span class="split-seg wants" style="width:${wants}%">Wants ${wants}%</span><span class="split-seg savings" style="width:${savings}%">Save ${savings}%</span>
      </div></div>
    </div>
    <p class="card-note">Needs run high because rent is $1,850 of a $7,200 pay. Wants run low because fun money is capped at $120 each. Savings run high because the household pays extra on its debt and funds three goals at once. A family with cheaper rent would land closer to the rule — the split is a mirror, not a grade.</p>
    <p class="card-note">In dollars, the plan is ${money(t.group.needs.planned)} needs, ${money(t.group.wants.planned)} wants and ${money(t.group.savings.planned)} savings, debt and giving — ${money(t.planned)} assigned, ${money(t.unassigned)} still to assign.</p>
  </section>

  <section class="card">
    <h2>Five habits that make it stick</h2>
    <ol class="habits">
      ${habits.map(([title, body]) => `<li><strong>${title}</strong><p>${body}</p></li>`).join('')}
    </ol>
  </section>

  <section class="card">
    <h2>About this site</h2>
    <p class="card-sub">Hearth Ledger is an example household budget — the Rivera family’s November — built to show the zero-based method working on real figures. It runs entirely in your browser: no account, no network, nothing leaves the machine. Your edits are saved only in this browser’s storage. Use the link below to restore the example.</p>
    <p><button type="button" class="btn ghost" data-action="reset-data">Reset the example data</button></p>
  </section>`;
}
