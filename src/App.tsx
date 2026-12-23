import { type ReactNode, useEffect, useMemo, useState } from "react";
import {
  ArrowDownLeft, ArrowLeftRight, ArrowUpRight, Bell, CalendarDays, ChevronDown,
  CircleHelp, CreditCard, LayoutDashboard, Menu, Plus, Settings2, ShieldCheck,
  Sparkles, Wallet, X
} from "lucide-react";
import { calculateSnapshot, formatMvr } from "./lib/finance";
import type { Account, Reserve, Transaction } from "./lib/finance";

type View = "Overview" | "Activity" | "Accounts" | "Plan";

const initialAccounts: Account[] = [
  { id: "bml", name: "Bank of Maldives", type: "bank", openingBalance: 0, confidence: "unknown" },
  { id: "mib-one", name: "MIB · Main", type: "bank", openingBalance: 0, confidence: "unknown" },
  { id: "mib-two", name: "MIB · Savings", type: "bank", openingBalance: 0, confidence: "unknown" },
  { id: "cash", name: "Cash in hand", type: "cash", openingBalance: 0, confidence: "unknown" }
];

const reserves: Reserve[] = [
  { id: "rent", name: "Apartment rent", target: 10000, funded: 0, priority: "essential" },
  { id: "pickup", name: "Pickup instalment", target: 10000, funded: 0, priority: "essential" },
  { id: "fuel", name: "Pickup fuel", target: 1800, funded: 0, priority: "essential" },
  { id: "food", name: "Food & groceries", target: 4000, funded: 0, priority: "essential" },
  { id: "phone", name: "Phone & internet", target: 1400, funded: 0, priority: "essential" },
  { id: "bike", name: "Motorcycle fuel", target: 520, funded: 0, priority: "essential" }
];

const navItems: { label: View; icon: typeof LayoutDashboard }[] = [
  { label: "Overview", icon: LayoutDashboard },
  { label: "Activity", icon: ArrowLeftRight },
  { label: "Accounts", icon: Wallet },
  { label: "Plan", icon: CalendarDays }
];

function App() {
  const [view, setView] = useState<View>("Overview");
  const [accountList, setAccountList] = useState<Account[]>(() => {
    try {
      const saved = localStorage.getItem("finance-gpt:accounts");
      return saved ? JSON.parse(saved) as Account[] : initialAccounts;
    } catch { return initialAccounts; }
  });
  const [menuOpen, setMenuOpen] = useState(false);
  const [showBalances, setShowBalances] = useState(true);
  const [entries, setEntries] = useState<Transaction[]>(() => {
    try {
      const saved = localStorage.getItem("finance-gpt:transactions");
      return saved ? JSON.parse(saved) as Transaction[] : [];
    } catch { return []; }
  });
  const [entryKind, setEntryKind] = useState<"income" | "expense">("income");
  const [entryAmount, setEntryAmount] = useState("");
  const [entryAccount, setEntryAccount] = useState("bml");
  const [entryStatus, setEntryStatus] = useState<"pending" | "received">("received");
  const [entryCategory, setEntryCategory] = useState("Trip income");
  const [entryDate, setEntryDate] = useState(new Date(Date.now() + 5 * 60 * 60 * 1000).toISOString().slice(0, 10));
  const [entryError, setEntryError] = useState("");
  useEffect(() => { localStorage.setItem("finance-gpt:transactions", JSON.stringify(entries)); }, [entries]);
  useEffect(() => { localStorage.setItem("finance-gpt:accounts", JSON.stringify(accountList)); }, [accountList]);
  const snapshot = useMemo(() => calculateSnapshot(accountList, entries, reserves), [accountList, entries]);
  const estimatedMonthly = 27720;
  const money = (value: number) => showBalances ? formatMvr(value) : "••••••";

  return (
    <div className="app-shell">
      <aside className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}>
        <div className="brand"><div className="brand-mark">f<span>.</span></div><span>fin<span className="brand-light">ance</span></span></div>
        <div className="workspace-label">YOUR SPACE</div>
        <nav>
          {navItems.map(({ label, icon: Icon }) => (
            <button key={label} className={`nav-item ${view === label ? "active" : ""}`} onClick={() => { setView(label); setMenuOpen(false); }}>
              <Icon size={18} strokeWidth={1.8} /><span>{label}</span>
              {label === "Activity" && <span className="nav-count">{entries.length}</span>}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="privacy-card"><ShieldCheck size={17} /><div><strong>Your data stays yours</strong><span>Private by design</span></div></div>
          <button className="nav-item muted"><Settings2 size={18} /><span>Settings</span></button>
          <div className="profile-row"><div className="avatar">Y</div><div><strong>Your finances</strong><span>Personal workspace</span></div><ChevronDown size={15} /></div>
        </div>
      </aside>

      {menuOpen && <button className="scrim" aria-label="Close navigation" onClick={() => setMenuOpen(false)} />}
      <main className="main-area">
        <header className="topbar">
          <button className="icon-button mobile-menu" onClick={() => setMenuOpen(true)} aria-label="Open navigation"><Menu size={20} /></button>
          <div className="breadcrumb"><span>Workspace</span><span className="crumb-slash">/</span><strong>{view}</strong></div>
          <div className="top-actions">
            <span className="timezone">MVT · UTC+5</span>
            <button className="icon-button" onClick={() => setShowBalances(!showBalances)} aria-label="Toggle balance visibility"><EyeIcon hidden={!showBalances} /></button>
            <button className="icon-button notification-button" aria-label="Notifications"><Bell size={18} /><i /></button>
          </div>
        </header>

        {view === "Overview" ? (
          <div className="page-content">
            <section className="welcome-row">
              <div><div className="eyebrow"><span className="live-dot" /> YOUR MONEY, IN CONTEXT</div><h1>A clearer picture<br className="mobile-break" /> of your money.</h1><p>Built around how you earn, spend and plan.</p></div>
              <button className="primary-button" onClick={() => setView("Activity")}><Plus size={17} /> Add transaction</button>
            </section>

            <section className="hero-balance">
              <div className="balance-top"><span>ACTUAL MONEY AVAILABLE</span><span className="balance-status"><span /> No balances added yet</span></div>
              <div className="balance-value">{money(snapshot.actualBalance)}</div>
              <div className="balance-foot"><span>Across 4 accounts</span><span className="balance-divider" /><span>Pending income excluded</span></div>
              <div className="balance-decoration"><div /><div /><div /></div>
            </section>

            <section className="metric-grid">
              <Metric icon={<ArrowDownLeft size={17} />} label="Received this month" value={money(snapshot.receivedIncome)} tone="green" detail="Only payments received" />
              <Metric icon={<ArrowUpRight size={17} />} label="Spent this month" value={money(snapshot.expenses)} tone="orange" detail="Recorded expenses" />
              <Metric icon={<CalendarDays size={17} />} label="Pending income" value={money(snapshot.pendingIncome)} tone="blue" detail="Not counted as available" />
              <Metric icon={<ShieldCheck size={17} />} label="Safe to spend" value={money(snapshot.safeToSpend)} tone="green" detail="After estimated reserves" />
            </section>

            <div className="section-heading"><div><span className="eyebrow">THE BIG PICTURE</span><h2>Your financial plan</h2></div><button className="text-button" onClick={() => setView("Plan")}>View plan <ArrowUpRight size={15} /></button></div>
            <section className="plan-grid">
              <div className="panel reserve-panel">
                <div className="panel-heading"><div className="panel-icon purple"><Wallet size={18} /></div><div><h3>Monthly essentials</h3><p>Estimated commitments · editable</p></div><button className="more-button" aria-label="More about essentials"><CircleHelp size={17} /></button></div>
                <div className="reserve-total"><strong>{formatMvr(estimatedMonthly)}</strong><span>estimated monthly baseline</span></div>
                <div className="reserve-list">{reserves.map((reserve) => <div className="reserve-row" key={reserve.id}><span>{reserve.name}</span><strong>{formatMvr(reserve.target)}</strong></div>)}</div>
                <div className="panel-note"><span className="note-dot" /> Estimates only. Nothing has been paid or reserved automatically.</div>
              </div>
              <div className="right-stack">
                <div className="panel debt-panel"><div className="panel-heading"><div className="panel-icon amber"><CreditCard size={18} /></div><div><h3>Debt to repay</h3><p>Personal loans</p></div></div><div className="large-number">{formatMvr(19800)}</div><div className="debt-caption">Outstanding · estimated from your setup</div><div className="thin-progress"><span /></div><div className="panel-bottom-line"><span>Repayment progress</span><strong>Not started</strong></div></div>
                <div className="panel savings-panel"><div className="panel-heading"><div className="panel-icon mint"><Sparkles size={18} /></div><div><h3>Savings</h3><p>Build a buffer while repaying debt</p></div></div><div className="large-number">{formatMvr(0)}</div><div className="savings-caption">Current savings balance not entered</div><button className="subtle-button" onClick={() => setView("Plan")}>Set a savings goal <ArrowUpRight size={14} /></button></div>
              </div>
            </section>
            <section className="bottom-note"><div className="note-symbol">i</div><p><strong>Start with what you know.</strong> Add your real account balances when you're ready. Your estimates are kept separate from confirmed money, so the dashboard won't pretend you have cash you haven't recorded.</p></section>
          </div>
        ) : (
          <div className="page-content secondary-page">
            <div className="eyebrow"><span className="live-dot" /> YOUR FINANCIAL WORKSPACE</div>
            <h1>{view}</h1>
            <p className="secondary-intro">{view === "Activity" ? "Keep track of money moving in and out, including trip earnings that are still waiting to be paid." : view === "Accounts" ? "See your bank accounts and cash together without mixing transfers up with income or spending." : "Plan around your real payment cycle, essential commitments, debt and savings goals."}</p>
            {view === "Accounts" ? (
              <div className="panel entry-panel account-panel"><div className="panel-heading"><div className="panel-icon purple"><Wallet size={18} /></div><div><h3>Account balances</h3><p>Enter the current amount in each account. Leave unknown balances at zero.</p></div></div><div className="account-edit-list">{accountList.map((account) => <label className="account-edit-row" key={account.id}><span><strong>{account.name}</strong><small>{account.type === "cash" ? "Cash balance" : "Bank balance"}</small></span><input aria-label={account.name + " balance"} type="number" min="0" step="0.01" value={account.openingBalance} onChange={(e) => { const value = Number(e.target.value); setAccountList((current) => current.map((item) => item.id === account.id ? { ...item, openingBalance: Number.isFinite(value) ? value : 0, confidence: "confirmed" } : item)); }} /></label>)}</div><p className="account-hint">These are starting balances, not income. You can correct them any time.</p><button className="primary-button" onClick={() => setView("Overview")}>Save balances <ArrowUpRight size={15} /></button></div>
            ) : view === "Activity" ? (
              <div className="panel entry-panel">
                <div className="panel-heading"><div className="panel-icon mint"><Plus size={18} /></div><div><h3>Record money movement</h3><p>Income can be marked pending until the payment arrives.</p></div></div>
                <form className="entry-form" onSubmit={(event) => {
                  event.preventDefault();
                  const amount = Number(entryAmount);
                  if (!Number.isFinite(amount) || amount <= 0) { setEntryError("Enter an amount greater than zero."); return; }
                  const next: Transaction = { id: crypto.randomUUID(), kind: entryKind, amount, date: entryDate, accountId: entryAccount, category: entryCategory, ...(entryKind === "income" ? { status: entryStatus } : {}) };
                  setEntries((current) => [next, ...current]);
                  setEntryAmount(""); setEntryError("");
                }}>
                  <div className="entry-toggle"><button type="button" className={entryKind === "income" ? "selected" : ""} onClick={() => { setEntryKind("income"); setEntryCategory("Trip income"); }}>Money in</button><button type="button" className={entryKind === "expense" ? "selected" : ""} onClick={() => { setEntryKind("expense"); setEntryCategory("Personal spending"); }}>Money out</button></div>
                  <label>Amount (MVR)<input inputMode="decimal" type="number" min="0.01" step="0.01" placeholder="0.00" value={entryAmount} onChange={(e) => setEntryAmount(e.target.value)} required /></label>
                  <div className="entry-two">
                    <label>Account<select value={entryAccount} onChange={(e) => setEntryAccount(e.target.value)}>{accountList.map((account) => <option key={account.id} value={account.id}>{account.name}</option>)}</select></label>
                    <label>Date<input type="date" value={entryDate} onChange={(e) => setEntryDate(e.target.value)} required /></label>
                  </div>
                  <label>Category<input value={entryCategory} onChange={(e) => setEntryCategory(e.target.value)} required /></label>
                  {entryKind === "income" && <label>Payment status<select value={entryStatus} onChange={(e) => setEntryStatus(e.target.value as "pending" | "received")}><option value="received">Received</option><option value="pending">Earned · waiting for payment</option></select></label>}
                  {entryError && <p className="form-error">{entryError}</p>}
                  <button className="primary-button" type="submit"><Plus size={16} /> Save entry</button>
                </form>
                <div className="entry-history"><h3>Recent activity <span>{entries.length}</span></h3>{entries.length === 0 ? <p className="no-entries">No entries yet. Your records will appear here.</p> : entries.map((entry) => <div className="entry-row" key={entry.id}><div className={`entry-type ${entry.kind}`}>{entry.kind === "income" ? <ArrowDownLeft size={16} /> : <ArrowUpRight size={16} />}</div><div className="entry-description"><strong>{entry.category || (entry.kind === "income" ? "Income" : "Expense")}</strong><span>{entry.date} · {accountList.find((account) => account.id === entry.accountId)?.name ?? "Account"}{entry.status === "pending" ? " · Pending" : ""}</span></div><strong className={entry.kind === "income" ? "positive" : "negative"}>{entry.kind === "income" ? "+" : "−"}{formatMvr(entry.amount)}</strong></div>)}</div>
              </div>
            ) : <div className="empty-state panel"><div className="empty-icon">{<CalendarDays />}</div><h3>{"Your plan is ready to shape"}</h3><p>{"Your known monthly estimates are listed separately from confirmed payments and balances."}</p><button className="primary-button" onClick={() => setView("Overview")}>Back to overview <ArrowUpRight size={15} /></button></div>}
          </div>
        )}
        <footer><span>Made for real life, not perfect spreadsheets.</span><span>Private workspace <span className="footer-dot">·</span> Maldives</span></footer>
      </main>
    </div>
  );
}

function Metric({ icon, label, value, tone, detail }: { icon: ReactNode; label: string; value: string; tone: string; detail: string }) {
  return <div className="metric-card"><div className={`metric-icon ${tone}`}>{icon}</div><div className="metric-label">{label}</div><div className="metric-value">{value}</div><div className="metric-detail">{detail}</div></div>;
}

function EyeIcon({ hidden }: { hidden: boolean }) {
  return hidden ? <X size={18} /> : <span className="eye-glyph">◉</span>;
}

export default App;
