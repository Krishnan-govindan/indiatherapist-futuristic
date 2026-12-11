# Financial Operations

> All transactions are simulated. Historical amounts and currencies are
> immutable; the reporting-currency selector only changes display.

## Revenue vs liabilities (the key distinction)
`financeSnapshot(commissionPct)` derives from `businessOverview().bookingValueUSD`
(GMV):
- **Gross booking value (GMV)** — total client booking value. *Not* revenue.
- **Collected** — successfully charged (≈ 86% of GMV in the demo).
- **Platform commission** — `collected × commissionPct` (the platform's cut).
- **Therapist earnings** — collected − commission − fees. A **liability** until
  paid out, never counted as platform revenue.
- **Processor fees**, **refunds** — deducted.
- **Net platform revenue** — commission − fees − refund share.
- Balances: therapist payable, outstanding payouts, pending settlements, failed.

`/admin/finance` renders these separately with a "where the money goes" donut.

## Modules
| Module | Purpose |
|---|---|
| Transactions (`/admin/payments`) | All payments; original currency preserved |
| Payment Exceptions | Payment-without-booking, duplicate, stuck, mismatch (Workflow E) |
| Refunds | Refund requests + eligibility (Workflow F) |
| Disputes | Simulated provider disputes & evidence deadlines |
| Earnings | Per-therapist net payable after commission |
| Payouts | Payout batches & statuses |
| Commissions | Commission rules |
| Invoices | Receipts; currency/amount immutable |
| Reconciliation | Internal vs provider matching (Workflow E) |
| Financial Reports | Period summaries (grouped in IST), role-restricted export |

## Approvals & separation of duties (Workflow J)
High-value refunds/payouts and sensitive actions enter `/admin/approvals`. The
administrator who **requested** an action cannot approve their own request (the
Approve button is disabled for the requester). Every decision is audited.

## Duplicate prevention
Reconciliation resolves an exception by confirming a booking **or** issuing a
refund — never both — so no duplicate appointments or duplicate refunds are
created.

## Currency
Therapist payout currency is independent of the client's payment currency.
Changing the admin reporting currency never rewrites a stored receipt.
