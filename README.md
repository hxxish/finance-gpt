# Finance

A private, phone-first money manager designed around irregular, trip-based income in the Maldives.

## Run locally

```bash
npm install
npm run dev
```

## Current foundation

- React + TypeScript + Vite
- Responsive dashboard shell and navigation
- MVR formatting and Maldives time-zone context
- Deterministic financial calculation module
- Pending income excluded from actual cash
- Transfers move money between accounts without becoming income or spending
- Virtual reserves reduce safe-to-spend only by their unfunded amount
- No invented account balances or transaction history

## Financial data rules

1. Actual cash is the sum of recorded liquid account balances.
2. Pending trip payments are receivables, not available cash.
3. Transfers between owned accounts are not income or expenses.
4. Virtual reserves are allocations of existing cash, not extra money.
5. Estimated commitments must remain visibly estimated until confirmed.
6. Assets and money owed to the user are not liquid cash.
7. No financial record is silently created or changed by an assistant.

## Known starting estimates

Monthly essentials currently shown as editable estimates totalling MVR 27,720:
- Pickup rental: MVR 10,000
- Apartment rent: MVR 10,000
- Pickup fuel: MVR 1,800
- Food and groceries: MVR 4,000
- Phone and internet: MVR 1,400
- Motorcycle fuel: approximately MVR 520

Informal debt estimate: MVR 19,800. Current savings balance and all account balances are unknown until entered.

## Next

1. Complete tested financial ledger and allocation workflows.
2. Add editable account setup, trip income, expenses, debt and savings.
3. Add persistence, authentication, backup/export and sync.
4. Add reporting, calendar and forecast tools.
5. Add optional conversational assistant only after core calculations and records are reliable.

## Important prototype limitation

The current build stores account starting balances and transaction entries in this browser's local storage. It does not yet have sign-in, encrypted cloud sync, multi-device backup, or secure recovery. Do not treat this prototype as the protected production finance vault yet. The backend and authentication layer are the next implementation stage.
