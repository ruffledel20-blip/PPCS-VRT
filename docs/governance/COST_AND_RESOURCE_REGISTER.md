# PPCS Cost and Resource Register

**Policy:** Zero additional cost  
**Last updated:** 2026-12-21

## 1. Binding rule

Do not take any action that may incur a charge, subscription fee, usage fee or other cost. Use free options only. If cost is unclear, stop and ask the user before proceeding.

## 2. Proposed resources

| Resource | Intended use | Current position | Cost control |
|---|---|---|---|
| GitHub repository | Source control and documentation | Existing public repository | Use existing free access; do not enable paid features |
| Google Apps Script | Application runtime | Proposed | Check quotas and account eligibility; no paid upgrade |
| Google Sheets | Initial database | Proposed | Use existing account capabilities; monitor limits |
| Google Drive | Project document storage | Proposed | Use existing free storage allowance; do not purchase extra storage |
| Google Identity Services | Google sign-in | Proposed | Confirm applicable free usage and setup requirements before use |
| clasp | Apps Script source synchronization | Optional | Open-source tool; no paid service required |
| Third-party libraries | UI components and charts | Not selected | Avoid paid dependencies and unnecessary CDN runtime dependencies |

## 3. Cost gates

Before using a new service or enabling a feature:
1. Identify whether it requires a subscription, billing account, paid plan or usage-based charge.
2. Check whether the required capability is available on the user's existing free account.
3. Record relevant quotas and limitations.
4. If uncertain, do not activate or consume the service; ask the user first.

## 4. Prohibited without explicit user approval

- Paid hosting or database services.
- Paid APIs or usage-based API services.
- Google Workspace upgrades or additional storage purchases.
- Paid GitHub plans, add-ons or runners.
- Paid templates, themes, plugins or libraries.
- Any service that requires a billing account where charges may occur.

## 5. Resource constraints to monitor

- Apps Script daily and per-execution quotas.
- Apps Script execution duration.
- Google Sheets row, cell, concurrency and performance constraints.
- Google Drive storage limits and sharing behavior.
- Browser memory and client-side rendering performance.
- GitHub repository and automation limits.

## 6. Current cost position

No paid service has been selected or activated as part of this design work. This register does not guarantee that all proposed Google services will remain free under every account, usage pattern or future policy change. Validate before implementation and again before deployment.



## 7. Research update — platform quotas and capacity

Official Google documentation reviewed for WP-01:
- Apps Script quotas differ by account type and can change; ordinary script executions have a six-minute limit in the current published quota table, and simultaneous execution limits apply. These are constraints, not a capacity guarantee.
- Sheets API has per-minute request quotas and recommends backoff/retry for quota responses. Google states Sheets API use is available at no additional cost, but quotas and account restrictions still apply.
- A personal Google account has up to 15 GB shared across Drive, Gmail and Photos; PPCS does not receive a dedicated 15 GB allocation.

No maximum PPCS users, projects or records has been approved. Capacity must be tested with synthetic data against expected workload. Do not request paid upgrades or quota increases as part of this programme.
