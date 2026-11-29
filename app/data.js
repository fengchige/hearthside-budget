// Hearthside sample data: one household's November 2026, written for people
// managing a family's money. Every figure is realistic and consistent:
// the dashboard, budgets, charts and insights all read from this one file.

export const HOUSEHOLD = {
  name: 'The Rivera Household',
  members: 'Maya & Jon, with Sofia (9) and Leo (6)',
  home: 'Three-bedroom house, two cars, one dog',
  payday: '6th and 20th of each month',
};

export const CATEGORIES = [
  { id: 'housing', label: 'Housing', color: '#2f6b4f', budget: 1850 },
  { id: 'groceries', label: 'Groceries', color: '#7a9e43', budget: 750 },
  { id: 'utilities', label: 'Utilities', color: '#d9a441', budget: 380 },
  { id: 'transport', label: 'Transport', color: '#4a7fa5', budget: 420 },
  { id: 'dining', label: 'Dining out', color: '#c96f4a', budget: 260 },
  { id: 'kids', label: 'Kids & school', color: '#8a6fb8', budget: 480 },
  { id: 'health', label: 'Health', color: '#4fa08a', budget: 150 },
  { id: 'entertainment', label: 'Entertainment', color: '#b85c7a', budget: 120 },
  { id: 'subscriptions', label: 'Subscriptions', color: '#6b7c93', budget: 60 },
  { id: 'shopping', label: 'Shopping', color: '#a5713f', budget: 200 },
  { id: 'savings', label: 'Savings', color: '#2f6b4f', budget: 700 },
  { id: 'other', label: 'Other', color: '#9a9a8a', budget: 100 },
];

export const categoryById = (id) => CATEGORIES.find((c) => c.id === id) || CATEGORIES[CATEGORIES.length - 1];

// Monthly history: income and spending for June to October 2026 (aggregates).
// November is computed live from TRANSACTIONS below, so the two never disagree.
export const MONTHLY_HISTORY = [
  { month: '2026-06', label: 'Jun', income: 6850, spent: 6010 },
  { month: '2026-07', label: 'Jul', income: 6850, spent: 6180 },
  { month: '2026-08', label: 'Aug', income: 6970, spent: 5940 },
  { month: '2026-09', label: 'Sep', income: 6850, spent: 5875 },
  { month: '2026-10', label: 'Oct', income: 6850, spent: 6020 },
];

// November 2026 transactions. type "income" is money in, "expense" is money out.
// Savings transfers are expenses in the savings category: money moved out of
// the spending account and into a goal.
export const TRANSACTIONS = [
  { id: 't01', date: '2026-11-01', desc: 'Rent — November', category: 'housing', amount: 1850.0, type: 'expense' },
  { id: 't02', date: '2026-11-01', desc: 'Music streaming', category: 'subscriptions', amount: 12.99, type: 'expense' },
  { id: 't03', date: '2026-11-02', desc: 'GreenMart weekly shop', category: 'groceries', amount: 86.4, type: 'expense' },
  { id: 't04', date: '2026-11-02', desc: 'School lunches — Sofia & Leo', category: 'kids', amount: 180.0, type: 'expense' },
  { id: 't05', date: '2026-11-03', desc: 'Fuel — Jon’s car', category: 'transport', amount: 45.0, type: 'expense' },
  { id: 't06', date: '2026-11-03', desc: 'Movie streaming', category: 'entertainment', amount: 15.99, type: 'expense' },
  { id: 't07', date: '2026-11-04', desc: 'Pizza night — La Tavola', category: 'dining', amount: 48.6, type: 'expense' },
  { id: 't08', date: '2026-11-05', desc: 'Electricity bill', category: 'utilities', amount: 142.8, type: 'expense' },
  { id: 't09', date: '2026-11-05', desc: 'Cloud storage', category: 'subscriptions', amount: 9.99, type: 'expense' },
  { id: 't10', date: '2026-11-06', desc: 'Paycheck — Maya', category: 'other', amount: 3425.0, type: 'income' },
  { id: 't11', date: '2026-11-06', desc: 'GreenMart weekly shop', category: 'groceries', amount: 124.75, type: 'expense' },
  { id: 't12', date: '2026-11-06', desc: 'Pharmacy — Leo’s inhaler', category: 'health', amount: 35.0, type: 'expense' },
  { id: 't13', date: '2026-11-06', desc: 'Transfer to emergency fund', category: 'savings', amount: 500.0, type: 'expense' },
  { id: 't14', date: '2026-11-07', desc: 'Swimming lessons — Sofia', category: 'kids', amount: 65.0, type: 'expense' },
  { id: 't15', date: '2026-11-08', desc: 'Water bill', category: 'utilities', amount: 68.0, type: 'expense' },
  { id: 't16', date: '2026-11-08', desc: 'Sunday brunch — Corner Cafe', category: 'dining', amount: 62.3, type: 'expense' },
  { id: 't17', date: '2026-11-09', desc: 'GreenMart weekly shop', category: 'groceries', amount: 92.3, type: 'expense' },
  { id: 't18', date: '2026-11-10', desc: 'Internet bill', category: 'utilities', amount: 79.99, type: 'expense' },
  { id: 't19', date: '2026-11-10', desc: 'Winter coats — Sofia & Leo', category: 'shopping', amount: 84.0, type: 'expense' },
  { id: 't20', date: '2026-11-11', desc: 'Fuel — Maya’s car', category: 'transport', amount: 62.5, type: 'expense' },
  { id: 't21', date: '2026-11-12', desc: 'News subscription', category: 'subscriptions', amount: 14.99, type: 'expense' },
  { id: 't22', date: '2026-11-12', desc: 'School books — Leo', category: 'kids', amount: 42.5, type: 'expense' },
  { id: 't23', date: '2026-11-13', desc: 'GreenMart weekly shop', category: 'groceries', amount: 148.2, type: 'expense' },
  { id: 't24', date: '2026-11-13', desc: 'Dentist copay — Maya', category: 'health', amount: 60.0, type: 'expense' },
  { id: 't25', date: '2026-11-14', desc: 'Weekend market stall', category: 'other', amount: 120.0, type: 'income' },
  { id: 't26', date: '2026-11-14', desc: 'Takeaway — Thai Orchid', category: 'dining', amount: 34.8, type: 'expense' },
  { id: 't27', date: '2026-11-15', desc: 'Car insurance — monthly', category: 'transport', amount: 128.0, type: 'expense' },
  { id: 't28', date: '2026-11-15', desc: 'Cinema — family film', category: 'entertainment', amount: 48.0, type: 'expense' },
  { id: 't29', date: '2026-11-16', desc: 'New school shoes — Leo', category: 'kids', amount: 89.0, type: 'expense' },
  { id: 't30', date: '2026-11-17', desc: 'GreenMart weekly shop', category: 'groceries', amount: 76.55, type: 'expense' },
  { id: 't31', date: '2026-11-18', desc: 'Gas bill', category: 'utilities', amount: 54.2, type: 'expense' },
  { id: 't32', date: '2026-11-19', desc: 'Fuel — Jon’s car', category: 'transport', amount: 38.0, type: 'expense' },
  { id: 't33', date: '2026-11-19', desc: 'Home goods — kitchen towels', category: 'shopping', amount: 46.5, type: 'expense' },
  { id: 't34', date: '2026-11-20', desc: 'Paycheck — Jon', category: 'other', amount: 3425.0, type: 'income' },
  { id: 't35', date: '2026-11-20', desc: 'Dinner — friends visiting', category: 'dining', amount: 57.9, type: 'expense' },
  { id: 't36', date: '2026-11-20', desc: 'Transfer to holiday fund', category: 'savings', amount: 200.0, type: 'expense' },
  { id: 't37', date: '2026-11-21', desc: 'GreenMart weekly shop', category: 'groceries', amount: 132.9, type: 'expense' },
  { id: 't38', date: '2026-11-21', desc: 'Vitamins', category: 'health', amount: 25.0, type: 'expense' },
  { id: 't39', date: '2026-11-22', desc: 'After-school club — November', category: 'kids', amount: 120.0, type: 'expense' },
  { id: 't40', date: '2026-11-23', desc: 'Board game — family night', category: 'entertainment', amount: 22.5, type: 'expense' },
  { id: 't41', date: '2026-11-24', desc: 'Lunch — Maya with colleagues', category: 'dining', amount: 41.2, type: 'expense' },
  { id: 't42', date: '2026-11-25', desc: 'GreenMart weekly shop', category: 'groceries', amount: 58.4, type: 'expense' },
  { id: 't43', date: '2026-11-26', desc: 'Vacuum cleaner — replacement', category: 'shopping', amount: 129.0, type: 'expense' },
  { id: 't44', date: '2026-11-27', desc: 'Birthday gift — Grandma', category: 'other', amount: 28.0, type: 'expense' },
];

// Bills coming up in December, so the household can see what is due next.
export const BILLS = [
  { name: 'Rent', amount: 1850.0, due: '2026-12-01', autopay: true, category: 'housing' },
  { name: 'Music streaming', amount: 12.99, due: '2026-12-01', autopay: true, category: 'subscriptions' },
  { name: 'Electricity', amount: 145.0, due: '2026-12-05', autopay: false, category: 'utilities' },
  { name: 'Internet', amount: 79.99, due: '2026-12-10', autopay: true, category: 'utilities' },
  { name: 'Car insurance', amount: 128.0, due: '2026-12-15', autopay: true, category: 'transport' },
  { name: 'Water', amount: 68.0, due: '2026-12-18', autopay: false, category: 'utilities' },
];

// Savings goals. "saved" moves when the household contributes from the Goals page.
export const GOALS = [
  { id: 'g1', name: 'Emergency fund', target: 10000, saved: 6850, note: 'Six months of essentials — the safety net first.', color: '#2f6b4f' },
  { id: 'g2', name: 'Family holiday — coast trip', target: 2400, saved: 1080, note: 'Two weeks by the sea next July, if we keep $200 a month aside.', color: '#4a7fa5' },
  { id: 'g3', name: 'Replace Jon’s car', target: 8000, saved: 1750, note: 'The old one has 190,000 miles on it. No rush, steady saving.', color: '#c96f4a' },
];
