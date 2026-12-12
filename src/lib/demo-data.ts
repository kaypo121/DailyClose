import { formatTime } from "@/lib/format";

export type TransactionType =
  | "sale"
  | "operating_expense"
  | "stock_purchase"
  | "owner_withdrawal";

export type Transaction = {
  id: string;
  type: TransactionType;
  description: string;
  category: string;
  /**
   * Signed cash impact for display in the recent list (GH₵).
   * Positive = money in, negative = money out.
   */
  amount: number;
  time: string;
  /** Displayed in the UI so the source is always clear. */
  note: "Demo record";
};

export type SaleLine = {
  id: string;
  item: string;
  quantity: number;
  sellingPrice: number;
  purchaseCost: number;
};

export type OperatingExpense = {
  id: string;
  description: string;
  amount: number;
};

/**
 * Demo data for UI preview only.
 * These are sample records and do not represent real business transactions.
 * All amounts are sample Ghana cedi (GH₵) values.
 */
export const demoBusiness = {
  name: "Ama's Footwear Shop (demo)",
  location: "Accra, Ghana",
} as const;

/**
 * The "today" shown on the dashboard (Africa/Accra business day).
 * Fixed so the demo is stable and clearly not live data.
 */
export const demoDate = new Date("2026-12-12T08:30:00Z");

export const demoSales: SaleLine[] = [
  {
    id: "demo-sale-1",
    item: "Men's sandals (demo)",
    quantity: 2,
    sellingPrice: 150,
    purchaseCost: 90,
  },
  {
    id: "demo-sale-2",
    item: "School shoes (demo)",
    quantity: 3,
    sellingPrice: 220,
    purchaseCost: 140,
  },
  {
    id: "demo-sale-3",
    item: "Ladies' slippers (demo)",
    quantity: 4,
    sellingPrice: 80,
    purchaseCost: 45,
  },
  {
    id: "demo-sale-4",
    item: "Sneakers (demo)",
    quantity: 2,
    sellingPrice: 300,
    purchaseCost: 190,
  },
  {
    id: "demo-sale-5",
    item: "Children's shoes (demo)",
    quantity: 5,
    sellingPrice: 120,
    purchaseCost: 75,
  },
];

/**
 * Operating expenses only (day-to-day running costs).
 * Stock purchases and owner withdrawals are tracked separately below and are
 * NOT included here.
 */
export const demoOperatingExpenses: OperatingExpense[] = [
  {
    id: "demo-exp-1",
    description: "Shop supplies (demo)",
    amount: 120,
  },
  {
    id: "demo-exp-2",
    description: "Delivery / transport (demo)",
    amount: 200,
  },
];

export const demoExcludedCashMovements = {
  // Money spent to buy stock (affects stock/cash, not operating expense).
  stockPurchases: 600,
  // Owner taking money out (not a business operating expense).
  ownerWithdrawals: 150,
} as const;

// ---- Calculations (demo) ----
// Sales revenue = quantity × selling price
// COGS = quantity × historical purchase cost
// Gross profit = revenue - COGS
// Operating profit = gross profit - operating expenses
export const salesRevenue = demoSales.reduce(
  (sum, line) => sum + line.quantity * line.sellingPrice,
  0,
);

export const costOfGoodsSold = demoSales.reduce(
  (sum, line) => sum + line.quantity * line.purchaseCost,
  0,
);

export const grossProfit = salesRevenue - costOfGoodsSold;

export const operatingExpensesTotal = demoOperatingExpenses.reduce(
  (sum, item) => sum + item.amount,
  0,
);

export const operatingProfit = grossProfit - operatingExpensesTotal;

export const demoSummary = {
  date: demoDate,
  salesRevenue,
  costOfGoodsSold,
  grossProfit,
  operatingExpenses: operatingExpensesTotal,
  operatingProfit,
  // Kept visible so the distinction is explicit in the demo.
  stockPurchases: demoExcludedCashMovements.stockPurchases,
  ownerWithdrawals: demoExcludedCashMovements.ownerWithdrawals,
} as const;

/**
 * Recent activity list (demo). Includes a sale, operating expenses, and
 * non-operating cash movements to make the categories clear.
 * Times are shown in Africa/Accra.
 */
export const demoTransactions: Transaction[] = [
  {
    id: "demo-tx-1",
    type: "sale",
    description: "Footwear sales (sample)",
    category: "Sales revenue (2 sandals, 3 school shoes)",
    amount: 960,
    time: formatTime(new Date("2026-12-12T09:15:00Z")),
    note: "Demo record",
  },
  {
    id: "demo-tx-2",
    type: "operating_expense",
    description: "Shop supplies (sample)",
    category: "Operating expense",
    amount: -120,
    time: formatTime(new Date("2026-12-12T10:05:00Z")),
    note: "Demo record",
  },
  {
    id: "demo-tx-3",
    type: "sale",
    description: "Footwear sales (sample)",
    category: "Sales revenue (4 slippers, 2 sneakers)",
    amount: 920,
    time: formatTime(new Date("2026-12-12T12:40:00Z")),
    note: "Demo record",
  },
  {
    id: "demo-tx-4",
    type: "operating_expense",
    description: "Delivery / transport (sample)",
    category: "Operating expense",
    amount: -200,
    time: formatTime(new Date("2026-12-12T14:20:00Z")),
    note: "Demo record",
  },
  {
    id: "demo-tx-5",
    type: "stock_purchase",
    description: "New stock purchase (sample)",
    category: "Stock purchase (not an operating expense)",
    amount: -600,
    time: formatTime(new Date("2026-12-12T15:00:00Z")),
    note: "Demo record",
  },
  {
    id: "demo-tx-6",
    type: "owner_withdrawal",
    description: "Owner withdrawal (sample)",
    category: "Owner withdrawal (not an operating expense)",
    amount: -150,
    time: formatTime(new Date("2026-12-12T16:30:00Z")),
    note: "Demo record",
  },
];
