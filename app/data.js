// Hearth Ledger — the Rivera family's November budget, as example data.
//
// One file drives every figure on the site. A category's "spent" is always
// the sum of its own transactions, so the dashboard, the budget page and the
// ledger can never drift apart. Work the headline numbers out from here:
//
//   take-home pay        $7,200
//   planned (17 cats)    $6,508   (needs $3,839 + wants $781 + savings $1,888)
//   spent (53 entries)   $4,808
//   moved to savings /
//     debt / giving      $1,700
//   left unassigned      $7,200 - $6,508 = $692
//   savings rate         ($7,200 - $4,808) / $7,200 = 33%
//   safe to spend        $692 / 4 days left = $173 a day
//   50/30/20 split       $3,839 / $781 / $1,888 of $6,508 = 59 / 12 / 29
//
// November is shown as of the 26th, with 4 days left in the month.

export const HOUSEHOLD = {
  name: 'The Rivera family',
  members: 'Maya & Daniel, and Leo (9)',
  month: 'November 2026',
  monthShort: 'November',
  daysInMonth: 30,
  dayOfMonth: 26,
  takeHome: 7200,
};

// Monthly spending for the last six months, against the same $7,200 pay line.
export const MONTHS = [
  { label: 'Jun', spent: 4512 },
  { label: 'Jul', spent: 4930 },
  { label: 'Aug', spent: 4655 },
  { label: 'Sep', spent: 5120 },
  { label: 'Oct', spent: 4764 },
  { label: 'Nov', spent: 4808 },
];

export const GROUPS = [
  { id: 'needs', label: 'Needs', note: 'The bills that keep the house running.' },
  { id: 'wants', label: 'Wants', note: 'The fun that makes the month worth it.' },
  { id: 'savings', label: 'Savings, debt & giving', note: 'Money moved on purpose, before it can be spent.' },
];

// Planned amounts per group: needs $3,839, wants $781, savings $1,888.
// Total planned $6,508 — every dollar of the $7,200 pay has a job except
// the $692 still unassigned. As shares of the $6,508 plan that is
// 59 / 12 / 29, the household's real split against the 50/30/20 rule.
export const CATEGORIES = [
  { id: 'rent', group: 'needs', name: 'Rent', planned: 1850, note: 'Riverbend Apartments, due the 1st' },
  { id: 'groceries', group: 'needs', name: 'Groceries', planned: 640, note: 'Weekly shop plus a Costco run' },
  { id: 'utilities', group: 'needs', name: 'Utilities & phone', planned: 330, note: 'Power, water, internet, phones' },
  { id: 'transport', group: 'needs', name: 'Transport', planned: 260, note: 'Gas, parking and the bus' },
  { id: 'insurance', group: 'needs', name: 'Insurance', planned: 180, note: 'Due Nov 30 — not paid yet' },
  { id: 'health', group: 'needs', name: 'Health & pharmacy', planned: 120, note: 'Prescriptions and copays' },
  { id: 'household', group: 'needs', name: 'Household supplies', planned: 95, note: 'Cleaning, paper goods, fixes' },
  { id: 'leo', group: 'needs', name: 'Leo — school & activities', planned: 364, note: 'Lunches, soccer, books' },
  { id: 'dining', group: 'wants', name: 'Dining out', planned: 240, note: 'Pizza nights, brunch, takeout' },
  { id: 'entertainment', group: 'wants', name: 'Entertainment', planned: 85, note: 'Movies, games, rentals' },
  { id: 'fun-maya', group: 'wants', name: 'Fun money · Maya', planned: 120, note: 'Maya’s no-questions-asked money' },
  { id: 'fun-daniel', group: 'wants', name: 'Fun money · Daniel', planned: 120, note: 'Daniel’s no-questions-asked money' },
  { id: 'clothing', group: 'wants', name: 'Clothing & gifts', planned: 216, note: 'Winter clothes and small gifts' },
  { id: 'emergency', group: 'savings', name: 'Emergency fund', planned: 700, note: 'Moved to savings on the 1st' },
  { id: 'vacation', group: 'savings', name: 'Vacation fund', planned: 388, note: 'Japan trip, next summer' },
  { id: 'debt', group: 'savings', name: 'Extra debt payment', planned: 600, note: 'On top of the minimum' },
  { id: 'giving', group: 'savings', name: 'Giving', planned: 200, note: 'Community Food Bank' },
];

// The full November ledger: 53 entries, $4,808 in all.
// Needs $2,630 · wants $478 · savings, debt & giving $1,700.
export const TRANSACTIONS = [
  { id: 't01', day: 1, desc: 'Monthly rent', merchant: 'Riverbend Apartments', cat: 'rent', amount: 1850.00 },
  { id: 't02', day: 1, desc: 'Emergency fund transfer', merchant: 'Riverbend Savings', cat: 'emergency', amount: 700.00 },
  { id: 't03', day: 1, desc: 'Extra debt payment', merchant: 'Credit Union Loan', cat: 'debt', amount: 600.00 },
  { id: 't04', day: 1, desc: 'Monthly giving', merchant: 'Community Food Bank', cat: 'giving', amount: 200.00 },
  { id: 't05', day: 2, desc: 'Weekly shop', merchant: 'Whole Foods Market', cat: 'groceries', amount: 68.40 },
  { id: 't06', day: 2, desc: 'Pizza night', merchant: "Tony's Pizza", cat: 'dining', amount: 32.50 },
  { id: 't07', day: 3, desc: 'Electric bill', merchant: 'City Power & Light', cat: 'utilities', amount: 58.20 },
  { id: 't08', day: 3, desc: 'School lunch', merchant: 'Riverside Elementary', cat: 'leo', amount: 15.00 },
  { id: 't09', day: 4, desc: 'Gas', merchant: 'Shell', cat: 'transport', amount: 32.10 },
  { id: 't10', day: 4, desc: 'Coffee & pastry', merchant: 'Blue Bottle Cafe', cat: 'dining', amount: 12.60 },
  { id: 't11', day: 5, desc: 'Water bill', merchant: 'City Water', cat: 'utilities', amount: 24.50 },
  { id: 't12', day: 5, desc: 'Video game', merchant: 'Steam', cat: 'fun-daniel', amount: 49.99 },
  { id: 't13', day: 5, desc: 'Socks & tee', merchant: 'Old Navy', cat: 'clothing', amount: 12.00 },
  { id: 't14', day: 6, desc: 'Weekly shop', merchant: "Trader Joe's", cat: 'groceries', amount: 54.15 },
  { id: 't15', day: 6, desc: 'Movie tickets', merchant: 'Regal Cinema', cat: 'entertainment', amount: 28.00 },
  { id: 't16', day: 7, desc: 'Cleaning & paper goods', merchant: 'Target', cat: 'household', amount: 16.45 },
  { id: 't17', day: 7, desc: 'Sushi dinner', merchant: 'Sakura Sushi', cat: 'dining', amount: 48.20 },
  { id: 't18', day: 8, desc: 'Parking', merchant: 'Downtown Garage', cat: 'transport', amount: 8.50 },
  { id: 't19', day: 8, desc: 'Prescriptions', merchant: 'CVS Pharmacy', cat: 'health', amount: 18.60 },
  { id: 't20', day: 9, desc: 'Farmers market', merchant: 'Riverside Farmers Market', cat: 'groceries', amount: 18.75 },
  { id: 't21', day: 9, desc: 'School lunch', merchant: 'Riverside Elementary', cat: 'leo', amount: 15.00 },
  { id: 't22', day: 9, desc: 'Snacks', merchant: 'Corner Grocery', cat: 'fun-daniel', amount: 6.00 },
  { id: 't23', day: 10, desc: 'Internet', merchant: 'FiberNet', cat: 'utilities', amount: 30.00 },
  { id: 't24', day: 10, desc: 'Coffee & a novel', merchant: 'Blue Bottle Cafe', cat: 'fun-maya', amount: 24.00 },
  { id: 't25', day: 11, desc: 'Bulk shop', merchant: 'Costco', cat: 'groceries', amount: 72.30 },
  { id: 't26', day: 12, desc: 'Gas', merchant: 'Chevron', cat: 'transport', amount: 28.75 },
  { id: 't27', day: 12, desc: "Leo's winter jacket", merchant: 'Old Navy', cat: 'clothing', amount: 22.00 },
  { id: 't28', day: 13, desc: 'Taco Tuesday', merchant: 'El Camino', cat: 'dining', amount: 27.80 },
  { id: 't29', day: 14, desc: 'Cleaning supplies', merchant: 'Target', cat: 'household', amount: 9.80 },
  { id: 't30', day: 14, desc: 'Soccer league fee', merchant: 'Youth Soccer Club', cat: 'leo', amount: 40.00 },
  { id: 't31', day: 15, desc: 'Phone plan', merchant: 'T-Mobile', cat: 'utilities', amount: 37.30 },
  { id: 't32', day: 15, desc: 'Vacation fund transfer', merchant: 'Riverbend Savings', cat: 'vacation', amount: 200.00 },
  { id: 't33', day: 15, desc: 'Coffee with Ana', merchant: 'Blue Bottle Cafe', cat: 'fun-maya', amount: 8.50 },
  { id: 't34', day: 16, desc: 'Weekly shop', merchant: "Trader Joe's", cat: 'groceries', amount: 31.20 },
  { id: 't35', day: 16, desc: 'Coffee beans', merchant: 'Roast House', cat: 'fun-daniel', amount: 20.01 },
  { id: 't36', day: 17, desc: 'Board game', merchant: 'Game Night Store', cat: 'entertainment', amount: 28.00 },
  { id: 't37', day: 18, desc: 'Top-up shop', merchant: 'Whole Foods Market', cat: 'groceries', amount: 22.10 },
  { id: 't38', day: 18, desc: 'Sunday brunch', merchant: 'The Sunny Side', cat: 'dining', amount: 36.25 },
  { id: 't39', day: 19, desc: 'Dentist copay', merchant: 'Bright Smile Dental', cat: 'health', amount: 29.40 },
  { id: 't40', day: 19, desc: 'Gift wrap & card', merchant: 'Target', cat: 'clothing', amount: 6.00 },
  { id: 't41', day: 20, desc: 'Bus fare', merchant: 'City Transit', cat: 'transport', amount: 4.30 },
  { id: 't42', day: 20, desc: 'Art supplies', merchant: 'Craft Corner', cat: 'leo', amount: 15.00 },
  { id: 't43', day: 21, desc: 'Screws & hooks', merchant: 'Ace Hardware', cat: 'household', amount: 7.55 },
  { id: 't44', day: 21, desc: 'Lunch out', merchant: 'Green Bowl', cat: 'dining', amount: 18.90 },
  { id: 't45', day: 22, desc: 'Manicure', merchant: 'Polished Nails', cat: 'fun-maya', amount: 55.50 },
  { id: 't46', day: 23, desc: 'Weekly shop', merchant: 'Whole Foods Market', cat: 'groceries', amount: 40.70 },
  { id: 't47', day: 23, desc: 'Movie rental', merchant: 'StreamRent', cat: 'entertainment', amount: 6.00 },
  { id: 't48', day: 24, desc: 'Gas', merchant: 'Shell', cat: 'transport', amount: 21.35 },
  { id: 't49', day: 24, desc: 'Thai takeout', merchant: 'Bangkok Kitchen', cat: 'dining', amount: 35.75 },
  { id: 't50', day: 25, desc: 'Milk & bread', merchant: 'Corner Grocery', cat: 'groceries', amount: 12.40 },
  { id: 't51', day: 25, desc: 'Library books', merchant: 'Book Nook', cat: 'leo', amount: 30.00 },
  { id: 't52', day: 26, desc: 'Vitamins', merchant: 'CVS Pharmacy', cat: 'health', amount: 12.00 },
  { id: 't53', day: 26, desc: 'Light bulbs', merchant: 'Ace Hardware', cat: 'household', amount: 6.20 },
];

// Three savings goals. The monthly amounts match the budget categories
// where they exist: $700 emergency, $388 vacation, $120 a month set aside
// for Christmas inside the clothing & gifts category.
export const GOALS = [
  {
    id: 'goal-emergency',
    name: 'Emergency fund',
    detail: 'Six months of essentials, kept in a separate savings account.',
    target: 12000,
    saved: 8400,
    monthly: 700,
  },
  {
    id: 'goal-vacation',
    name: 'Japan family trip',
    detail: 'Two weeks in Japan next summer — flights, a ryokan, Leo’s first bullet train.',
    target: 4500,
    saved: 2300,
    monthly: 388,
  },
  {
    id: 'goal-christmas',
    name: 'Christmas fund',
    detail: 'Gifts, the tree and a proper Christmas dinner, paid for in advance.',
    target: 900,
    saved: 540,
    monthly: 120,
  },
];

// Recurring bills. Monthly $100.41 · yearly $235.00 ($19.58 a month) ·
// all together about $119.99 a month.
export const SUBSCRIPTIONS = [
  { id: 'sub-netflix', name: 'Netflix', kind: 'Streaming', cost: 15.49, period: 'monthly', dueDay: 3, active: true },
  { id: 'sub-spotify', name: 'Spotify Family', kind: 'Music', cost: 16.99, period: 'monthly', dueDay: 7, active: true },
  { id: 'sub-disney', name: 'Disney+', kind: 'Streaming', cost: 13.99, period: 'monthly', dueDay: 12, active: true },
  { id: 'sub-gym', name: 'Anytime Fitness', kind: 'Health', cost: 29.00, period: 'monthly', dueDay: 5, active: true },
  { id: 'sub-icloud', name: 'iCloud+', kind: 'Storage', cost: 9.99, period: 'monthly', dueDay: 9, active: true },
  { id: 'sub-audible', name: 'Audible', kind: 'Books', cost: 14.95, period: 'monthly', dueDay: 20, active: true },
  { id: 'sub-prime', name: 'Amazon Prime', kind: 'Shopping', cost: 139.00, period: 'yearly', dueDay: 2, active: true },
  { id: 'sub-costco', name: 'Costco membership', kind: 'Shopping', cost: 60.00, period: 'yearly', dueDay: 1, active: true },
  { id: 'sub-1password', name: '1Password', kind: 'Security', cost: 36.00, period: 'yearly', dueDay: 18, active: true },
];
