export type AccountType = "bank" | "cash";
export type TransactionKind = "income" | "expense" | "transfer";
export type PaymentStatus = "pending" | "received";
export type Confidence = "confirmed" | "estimated" | "unknown";

export interface Account {
  id: string;
  name: string;
  type: AccountType;
  openingBalance: number;
  confidence: Confidence;
}

export interface Transaction {
  id: string;
  kind: TransactionKind;
  amount: number;
  date: string;
  accountId: string;
  category?: string;
  status?: PaymentStatus;
  transferToAccountId?: string;
}

export interface Reserve {
  id: string;
  name: string;
  target: number;
  funded: number;
  priority: "essential" | "debt" | "savings" | "flexible";
}

export interface FinanceSnapshot {
  actualBalance: number;
  pendingIncome: number;
  receivedIncome: number;
  expenses: number;
  safeToSpend: number;
  reserveShortfall: number;
}

const validAmount = (amount: number) => Number.isFinite(amount) && amount >= 0;

/** Computes actual liquid balances. Pending income and virtual reserves are never cash. */
export function calculateAccountBalances(
  accounts: Account[],
  transactions: Transaction[]
): Record<string, number> {
  const balances: Record<string, number> = {};
  for (const account of accounts) balances[account.id] = account.openingBalance;

  for (const tx of transactions) {
    if (!validAmount(tx.amount)) continue;
    if (tx.kind === "income" && tx.status === "received") {
      balances[tx.accountId] = (balances[tx.accountId] ?? 0) + tx.amount;
    } else if (tx.kind === "expense") {
      balances[tx.accountId] = (balances[tx.accountId] ?? 0) - tx.amount;
    } else if (tx.kind === "transfer" && tx.transferToAccountId) {
      balances[tx.accountId] = (balances[tx.accountId] ?? 0) - tx.amount;
      balances[tx.transferToAccountId] = (balances[tx.transferToAccountId] ?? 0) + tx.amount;
    }
  }
  return balances;
}

export function calculateSnapshot(
  accounts: Account[],
  transactions: Transaction[],
  reserves: Reserve[]
): FinanceSnapshot {
  const balances = calculateAccountBalances(accounts, transactions);
  const actualBalance = Object.values(balances).reduce((sum, value) => sum + value, 0);
  const pendingIncome = transactions
    .filter((tx) => tx.kind === "income" && tx.status === "pending" && validAmount(tx.amount))
    .reduce((sum, tx) => sum + tx.amount, 0);
  const receivedIncome = transactions
    .filter((tx) => tx.kind === "income" && tx.status === "received" && validAmount(tx.amount))
    .reduce((sum, tx) => sum + tx.amount, 0);
  const expenses = transactions
    .filter((tx) => tx.kind === "expense" && validAmount(tx.amount))
    .reduce((sum, tx) => sum + tx.amount, 0);

  // Each reserve represents an allocation of the same actual cash, not additional money.
  const reserveShortfall = reserves.reduce(
    (sum, reserve) => sum + Math.max(0, reserve.target - reserve.funded),
    0
  );
  return {
    actualBalance,
    pendingIncome,
    receivedIncome,
    expenses,
    reserveShortfall,
    safeToSpend: actualBalance - reserveShortfall
  };
}

export function formatMvr(amount: number, maximumFractionDigits = 0): string {
  return new Intl.NumberFormat("en-MV", {
    style: "currency",
    currency: "MVR",
    maximumFractionDigits
  }).format(amount);
}
