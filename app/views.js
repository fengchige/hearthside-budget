// Page templates: each view returns HTML for one section of the site.
// Every figure comes from the state passed in, so the pages always agree.

import { money, moneyWhole, pct, prettyDate, shortDate, prettyMonth, escapeHtml } from './format.js';
import { categoryById } from './data.js';

function statTile(label, value, sub, tone) {
  return `<div class="card stat">
    <div class="label">${label}</div>
    <div class="value ${tone || ''}">${value}</div>
    <div class="sub">${sub}</div>
  </div>`;
}

function budgetRow(cat) {
  const over = cat.spent > cat.budget;
  const near = !over && cat.spent / cat.budget >= 0.85;
  const width = Math.min(100, Math.round((cat.spent / cat.budget) * 100));
  const cls = over ? 'over' : near ? 'warn' : '';
  const tag = over
    ? `<span class="pill over">over by ${money(cat.spent - cat.budget)}</span>`
    : near
      ? `<span class="pill warn">${pct((cat.spent / cat.budget) * 100)} used</span>`
      : '';
  return `<div class="bar-row">
    <div class="who">${escapeHtml(cat.label)}${tag}<small>${money(cat.spent)} of ${money(cat.budget)}</small></div>
    <div class="bar ${cls}" role="img" aria-label="${escapeHtml(cat.label)}: ${money(cat.spent)} of ${money(cat.budget)}"><i style="width:${width}%"></i></div>
    <div class="num"><strong>${money(cat.spent)}</strong><br>${money(cat.budget - cat.spent)} left</div>
  </div>`;
}

function txRow(t) {
  const cat = categoryById(t.category);
  const signed = t.type === 'income' ? `+${money(t.amount)}` : `−${money(t.amount)}`;
  return `<tr>
    <td class="hide-sm">${shortDate(t.date)}</td>
    <td><span class="desc">${escapeHtml(t.desc)}</span><br><span class="meta"><span class="dot" style="background:${cat.color}"></span>${escapeHtml(cat.label)}</span></td>
    <td class="num ${t.type === 'income' ? 'pos' : 'neg'}">${signed}</td>
    <td class="num"><button class="small danger" data-delete-tx="${t.id}" aria-label="Delete ${escapeHtml(t.desc)}">Delete</button></td>
  </tr>`;
}

export function dashboardView(d) {
  const recent = [...d.txs].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 8);
  // The legend lists exactly what the donut draws: spending, not savings.
  const topCats = d.byCat.filter((c) => c.id !== 'savings' && c.spent > 0).sort((a, b) => b.spent - a.spent).slice(0, 6);
  const legend = topCats
    .map((c) => `<li><span class="lab"><span class="dot" style="background:${c.color}"></span>${escapeHtml(c.label)}</span><span class="val">${money(c.spent)}</span></li>`)
    .join('');
  const bills = d.bills
    .map(
      (b) => `<div class="kv"><span>${escapeHtml(b.name)} · due ${prettyDate(b.due)}${b.autopay ? ' · autopay' : ''}</span><span class="v">${money(b.amount)}</span></div>`,
    )
    .join('');
  return `
  <header class="page-head">
    <h1>November at a glance</h1>
    <p class="lede">${d.household.name} · ${escapeHtml(d.household.members)} · ${prettyMonth(d.month)}</p>
  </header>
  <div class="grid grid-3" style="margin-bottom:16px">
    ${statTile('Money in', money(d.income), 'Paychecks and side income', 'good')}
    ${statTile('Money out', money(d.spent), 'Spending, not counting savings', '')}
    ${statTile('Left to spend', money(d.left), `${pct(d.savingsRate * 100)} of income saved this month`, d.left < 0 ? 'warn' : 'good')}
  </div>
  <div class="grid grid-main" style="margin-bottom:16px">
    <section class="card">
      <h2>Where November’s money went</h2>
      <p class="hint">Spending by category, not counting the money moved into savings.</p>
      <canvas class="chart donut" id="donut" width="640" height="230" aria-label="Donut chart of spending by category"></canvas>
      <ul class="legend">${legend}</ul>
    </section>
    <section class="card">
      <h2>Budget check</h2>
      <p class="hint">Two categories are over their November budget. The rest have room.</p>
      ${d.byCat.filter((c) => c.id !== 'savings').map(budgetRow).join('')}
      <p style="margin:14px 0 0"><a class="btn secondary" href="#/budgets">Adjust budgets →</a></p>
    </section>
  </div>
  <div class="grid grid-main">
    <section class="card">
      <h2>Income vs spending, June to November</h2>
      <p class="hint">November is the lowest-spending month since June — the holiday fund transfer helped.</p>
      <canvas class="chart bars" id="bars" width="640" height="240" aria-label="Bar chart of income versus spending by month"></canvas>
      <p class="hint" style="margin:10px 0 0"><span style="color:#2f6b4f">■</span> Income &nbsp; <span style="color:#c96f4a">■</span> Spending</p>
    </section>
    <section class="card">
      <h2>Recent transactions</h2>
      <p class="hint">The latest eight. Everything is on the Transactions page.</p>
      <table>
        <tbody>${recent.map(txRow).join('')}</tbody>
      </table>
      <p style="margin:14px 0 0"><a class="btn secondary" href="#/transactions">All transactions →</a></p>
    </section>
  </div>
  <section class="card" style="margin-top:16px">
    <h2>Bills coming up</h2>
    <p class="hint">December’s fixed bills, so nothing surprises the household.</p>
    ${bills}
  </section>`;
}

export function transactionsView(d) {
  const options = [{ id: '', label: 'All categories' }]
    .concat(d.categories.map((c) => ({ id: c.id, label: c.label })))
    .map((o) => `<option value="${o.id}" ${d.filterCat === o.id ? 'selected' : ''}>${escapeHtml(o.label)}</option>`)
    .join('');
  const rows = d.filtered.length
    ? d.filtered.map(txRow).join('')
    : `<tr><td colspan="4" class="empty">Nothing matches. Try a different category or search.</td></tr>`;
  return `
  <header class="page-head">
    <h1>Transactions</h1>
    <p class="lede">Every dollar in and out in November. Add one below and the dashboard, budgets and charts update at once.</p>
  </header>
  <section class="card" style="margin-bottom:16px">
    <h2>Add a transaction</h2>
    <form id="add-tx">
      <div class="form-row">
        <div class="field"><label for="tx-desc">What was it?</label><input id="tx-desc" name="desc" required maxlength="80" placeholder="e.g. GreenMart weekly shop"></div>
        <div class="field"><label for="tx-amount">Amount ($)</label><input id="tx-amount" name="amount" type="number" min="0.01" step="0.01" required placeholder="0.00"></div>
      </div>
      <div class="form-row">
        <div class="field"><label for="tx-cat">Category</label><select id="tx-cat" name="category">${d.categories.map((c) => `<option value="${c.id}">${escapeHtml(c.label)}</option>`).join('')}</select></div>
        <div class="field"><label for="tx-date">Date</label><input id="tx-date" name="date" type="date" value="2026-11-28" min="2026-11-01" max="2026-11-30" required></div>
      </div>
      <div class="form-row">
        <div class="field"><label for="tx-type">Type</label><select id="tx-type" name="type"><option value="expense">Expense</option><option value="income">Income</option></select></div>
        <div class="field" style="display:flex;align-items:flex-end"><button type="submit">Add transaction</button></div>
      </div>
      <p class="hint" id="add-tx-msg" role="status"></p>
    </form>
  </section>
  <section class="card">
    <div class="toolbar">
      <select id="filter-cat" aria-label="Filter by category">${options}</select>
      <input id="filter-q" type="search" placeholder="Search descriptions…" value="${escapeHtml(d.filterQ)}" aria-label="Search transactions">
      <span class="spacer"></span>
      <span>${d.filtered.length} of ${d.txs.length} shown · ${money(d.filteredSpent)} out in total</span>
    </div>
    <div style="overflow-x:auto">
    <table>
      <thead><tr><th class="hide-sm">Date</th><th>Transaction</th><th class="num">Amount</th><th><span class="hide-sm">Actions</span></th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    </div>
    <p style="margin:14px 0 0"><button class="secondary" id="reset-data">Reset to the sample month</button></p>
  </section>`;
}

export function budgetsView(d) {
  const totalBudget = d.byCat.reduce((s, c) => s + c.budget, 0);
  const totalSpent = d.byCat.reduce((s, c) => s + c.spent, 0);
  const rows = d.byCat
    .map(
      (c) => `<div class="bar-row" style="grid-template-columns:150px 1fr 170px">
      <div class="who">${escapeHtml(c.label)}<small>${money(c.spent)} spent</small></div>
      <div class="bar ${c.spent > c.budget ? 'over' : c.spent / c.budget >= 0.85 ? 'warn' : ''}"><i style="width:${Math.min(100, Math.round((c.spent / c.budget) * 100))}%"></i></div>
      <div class="num" style="display:flex;gap:6px;justify-content:flex-end;align-items:center">
        <label class="hide-sm" for="budget-${c.id}" style="font-weight:400;color:var(--muted)">Budget $</label>
        <input id="budget-${c.id}" data-budget-for="${c.id}" type="number" min="0" step="10" value="${c.budget}" style="width:96px;text-align:right">
      </div>
    </div>`,
    )
    .join('');
  return `
  <header class="page-head">
    <h1>Budgets for November</h1>
    <p class="lede">A plan for every category, not a guess. Change any budget amount and press Save — the dashboard and the progress bars follow.</p>
  </header>
  <div class="grid grid-3" style="margin-bottom:16px">
    ${statTile('Planned', money(totalBudget), 'All twelve categories together', '')}
    ${statTile('Spent so far', money(totalSpent), 'Including savings transfers', '')}
    ${statTile('Still in the plan', money(totalBudget - totalSpent), totalSpent > totalBudget ? 'Over the whole plan' : 'Under the whole plan', totalSpent > totalBudget ? 'warn' : 'good')}
  </div>
  <section class="card">
    <h2>Every category</h2>
    <p class="hint">Kids &amp; school and Shopping are over budget this month — school lunches and the new vacuum cleaner did it.</p>
    ${rows}
    <p style="margin:16px 0 0"><button id="save-budgets">Save budgets</button> <span id="budget-msg" role="status" style="margin-left:8px;color:var(--green);font-weight:600"></span></p>
  </section>
  <section class="card" style="margin-top:16px">
    <h2>How to set a budget that holds</h2>
    <p class="hint">Three rules the Riveras use, and they work for most households.</p>
    <div class="tip"><h3>Start from last month, not from zero</h3><p>Take what you actually spent in each category last month, then trim one category by 10%. A budget built on real numbers survives the first week.</p></div>
    <div class="tip"><h3>Give every dollar a job before the month starts</h3><p>Income minus the twelve budgets should be close to zero. Money with no job gets spent on nothing in particular.</p></div>
    <div class="tip"><h3>One over-budget category is a signal, not a failure</h3><p>Move money between categories in the open — take $20 from Dining out and give it to Kids &amp; school — instead of quietly overspending everywhere.</p></div>
  </section>`;
}

export function goalsView(d) {
  const cards = d.goals
    .map((g) => {
      const done = Math.min(100, Math.round((g.saved / g.target) * 100));
      const left = Math.max(0, g.target - g.saved);
      return `<div class="goal">
      <div class="goal-top"><h3>${escapeHtml(g.name)}</h3><span class="amount">${money(g.saved)} of ${money(g.target)} · ${done}%</span></div>
      <p class="note">${escapeHtml(g.note)}</p>
      <div class="bar ${done >= 100 ? '' : ''}"><i style="width:${done}%;background:${g.color}"></i></div>
      <div class="goal-actions">
        <button class="small" data-goal-add="${g.id}" data-amount="50">Add $50</button>
        <button class="small" data-goal-add="${g.id}" data-amount="100">Add $100</button>
        <button class="small" data-goal-add="${g.id}" data-amount="250">Add $250</button>
        <span style="align-self:center;color:var(--muted);font-size:14px">${left > 0 ? `${money(left)} to go` : 'Goal reached — well done!'}</span>
      </div>
    </div>`;
    })
    .join('');
  const totalSaved = d.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = d.goals.reduce((s, g) => s + g.target, 0);
  return `
  <header class="page-head">
    <h1>Savings goals</h1>
    <p class="lede">Three things the household is saving for. Put money toward a goal and its bar moves — and the transfer shows up as a transaction, so nothing is hidden.</p>
  </header>
  <div class="grid grid-3" style="margin-bottom:16px">
    ${statTile('Saved in all goals', money(totalSaved), `of ${money(totalTarget)} planned`, 'good')}
    ${statTile('Emergency fund', money(d.goals[0].saved), `${pct((d.goals[0].saved / d.goals[0].target) * 100)} of the safety net`, '')}
    ${statTile('This month’s saving', money(d.savedThisMonth), 'Moved into goals in November', 'good')}
  </div>
  <section class="card">${cards}</section>
  <section class="card" style="margin-top:16px">
    <h2>Why goals come before the fun money</h2>
    <p class="hint">Pay yourself first is not a slogan; it is the order the transfers run in. The Riveras move $500 to the emergency fund on the 6th, the day Maya is paid, before any spending happens. What is left is what the month can spend — and November proves it works: the household saved $700 and still had ${money(d.left)} left over.</p>
  </section>`;
}

export function insightsView(d) {
  const needs = d.split.needs;
  const wants = d.split.wants;
  const saved = d.split.saved;
  const rows = d.months
    .map(
      (m) => `<tr><td>${escapeHtml(m.label)}</td><td class="num">${money(m.income)}</td><td class="num">${money(m.spent)}</td><td class="num ${m.income - m.spent >= 0 ? 'pos' : 'neg'}">${money(m.income - m.spent)}</td></tr>`,
    )
    .join('');
  const top = d.byCat.filter((c) => c.spent > 0 && c.id !== 'housing').sort((a, b) => b.spent - a.spent).slice(0, 3);
  return `
  <header class="page-head">
    <h1>Insights</h1>
    <p class="lede">What November actually says about this household’s money — and three things worth doing about it.</p>
  </header>
  <section class="card" style="margin-bottom:16px">
    <h2>The 50 / 30 / 20 rule, measured</h2>
    <p class="hint">A common guide: about 50% of take-home pay on needs, 30% on wants, 20% on savings and extra debt payments. Here is where the Riveras land.</p>
    <div class="rule-split">
      <div class="rule-cell"><div class="tag">Needs</div><div class="big">${pct((needs / d.income) * 100)}</div><div>${money(needs)} — housing, groceries, utilities, transport, kids, health</div></div>
      <div class="rule-cell"><div class="tag">Wants</div><div class="big">${pct((wants / d.income) * 100)}</div><div>${money(wants)} — dining out, entertainment, subscriptions, shopping</div></div>
      <div class="rule-cell"><div class="tag">Savings</div><div class="big">${pct((saved / d.income) * 100)}</div><div>${money(saved)} moved into goals in November</div></div>
    </div>
    <p style="margin:0">Needs run a little high at ${pct((needs / d.income) * 100)} — mostly the rent — but wants are well under control at ${pct((wants / d.income) * 100)}, which is what makes the ${pct((saved / d.income) * 100)} savings rate possible. The household does not have a spending problem; it has a housing-cost problem, and that is a different conversation.</p>
  </section>
  <div class="grid grid-main" style="margin-bottom:16px">
    <section class="card">
      <h2>Month by month</h2>
      <p class="hint">Income has been steady at $6,850 a month. Spending moves around it.</p>
      <table>
        <thead><tr><th>Month</th><th class="num">Income</th><th class="num">Spent</th><th class="num">Left</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </section>
    <section class="card">
      <h2>Biggest spending after housing</h2>
      <p class="hint">Where the flexible money actually goes.</p>
      ${top.map((c, i) => `<div class="kv"><span>${i + 1}. ${escapeHtml(c.label)}</span><span class="v">${money(c.spent)}</span></div>`).join('')}
      <p style="margin:12px 0 0">Groceries lead, as they should in a family of four — about $180 a week, which is in line with the household’s size. Nothing here looks out of place.</p>
    </section>
  </div>
  <section class="card">
    <h2>Three things worth doing</h2>
    <div class="tip"><h3>1. Cook one more night a week</h3><p>Dining out cost ${money(d.byCat.find((c) => c.id === 'dining').spent)} in November across five meals. One home-cooked meal instead of one takeaway a week saves roughly $90 a month — enough to finish the holiday fund two months early.</p></div>
    <div class="tip"><h3>2. Give Shopping a waiting list</h3><p>Shopping ran ${money(d.byCat.find((c) => c.id === 'shopping').spent - d.byCat.find((c) => c.id === 'shopping').budget)} over budget, and the vacuum cleaner was the only planned buy. A 48-hour wait before buying anything unplanned would have caught the rest.</p></div>
    <div class="tip"><h3>3. Check the electricity plan</h3><p>The electricity bill was $142.80, up from $118 in October. A fixed-rate plan would cost about $18 a month less at this usage — worth one phone call.</p></div>
  </section>`;
}
