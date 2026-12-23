import { describe, expect, it } from "vitest";
import { calculateAccountBalances, calculateSnapshot } from "./finance";
import type { Account, Reserve, Transaction } from "./finance";

const accounts: Account[] = [
  { id: "bml", name: "BML", type: "bank", openingBalance: 1000, confidence: "confirmed" },
  { id: "cash", name: "Cash", type: "cash", openingBalance: 200, confidence: "confirmed" }
];

describe("financial calculations", () => {
  it("does not count pending income as cash", () => {
    const transactions: Transaction[] = [
      { id: "p", kind: "income", amount: 500, date: "2026-12-23", accountId: "bml", status: "pending" }
    ];
    expect(calculateAccountBalances(accounts, transactions).bml).toBe(1000);
    expect(calculateSnapshot(accounts, transactions, []).pendingIncome).toBe(500);
  });

  it("moves transfers without creating income or expenses", () => {
    const transactions: Transaction[] = [
      { id: "t", kind: "transfer", amount: 300, date: "2026-12-23", accountId: "bml", transferToAccountId: "cash" }
    ];
    expect(calculateAccountBalances(accounts, transactions)).toEqual({ bml: 700, cash: 500 });
    expect(calculateSnapshot(accounts, transactions, []).actualBalance).toBe(1200);
  });

  it("subtracts only the unfunded portion of virtual reserves", () => {
    const reserves: Reserve[] = [
      { id: "rent", name: "Rent", target: 1000, funded: 400, priority: "essential" },
      { id: "savings", name: "Savings", target: 300, funded: 300, priority: "savings" }
    ];
    const snapshot = calculateSnapshot(accounts, [], reserves);
    expect(snapshot.reserveShortfall).toBe(600);
    expect(snapshot.safeToSpend).toBe(600);
  });

  it("records expenses against the selected account", () => {
    const transactions: Transaction[] = [
      { id: "e", kind: "expense", amount: 125, date: "2026-12-23", accountId: "cash" }
    ];
    expect(calculateAccountBalances(accounts, transactions).cash).toBe(75);
  });
});
