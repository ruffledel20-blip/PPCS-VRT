# PPCS Native Identity + Shared Database POC — Evidence Log

**Test status:** Not run  
**Date:** Pending  
**Reviewer:** Pending  
**Apps Script project:** Synthetic POC only  
**Dummy spreadsheet:** Synthetic POC only  
**Deployment:** Not created

## Safety confirmation

- [ ] Separate synthetic Apps Script project used.
- [ ] Separate dummy spreadsheet used.
- [ ] No real PPCS database, project, client or document data used.
- [ ] No raw ID token, password, cookie or secret logged or stored.
- [ ] No paid service, billing activation or paid quota used.
- [ ] Test deployment was explicitly authorized.

## Configuration

| Item | Observed value |
|---|---|
| Web App access | Pending |
| Execution identity | Pending |
| OAuth scopes | Pending |
| Synthetic account A | Alias only; do not record email |
| Synthetic account B | Alias only; do not record email |
| Dummy workbook permission for A | Pending |
| Dummy workbook permission for B | Pending |
| Spreadsheet ID property configured | Yes / No |\n| Allowed subject fingerprints configured (A and B only) | Yes / No |
| Consent/revocation behavior | Pending |

## Identity test results

| Test | Expected | Actual | Pass/Fail |
|---|---|---|---|
| Account A token issued | Yes | Pending | Pending |
| Account A sub present | Yes | Pending | Pending |
| Account A fingerprint, first session | Record full SHA-256 fingerprint only | Pending | Pending |
| Account A fingerprint, repeat session | Same as first session | Pending | Pending |
| Account B fingerprint | Different from account A | Pending | Pending |
| Token issuer valid | Yes | Pending | Pending |
| Token expiry valid | Yes | Pending | Pending |
| Effective user matches external accessing user | Yes | Pending | Pending |
| Raw token absent from UI/logs/Sheets | Yes | Pending | Pending |
| Revoked consent fails safely | Yes | Pending | Pending |

## Dummy workbook access results

| Test | Expected | Actual | Pass/Fail |
|---|---|---|---|
| Dummy workbook sharing set to Anyone with the link — Editor | Yes | Pending | Pending |
| Account A receives only Web App URL and opens dummy workbook through app | Allowed | Pending | Pending |
| Account B receives only Web App URL and opens dummy workbook through app | Allowed | Pending | Pending |
| Account A performs bounded write | Allowed | Pending | Pending |
| Write is visible in B2:C2 only | Yes | Pending | Pending |
| Control account C not on server-side POC allowlist | Application access denied | Pending | Pending |
| Direct access by a person given the dummy workbook URL | Record actual Google behavior, including any resource-key requirement | Pending | Pending |
| Workbook title/tab/A1 safety guards | All pass | Pending | Pending |

## Evidence and observations

Do not paste email addresses, workbook IDs, deployment URLs, access tokens, identity tokens, cookies or secrets here.

Record:
- Non-sensitive screenshots or outcome descriptions.
- Exact error categories without tokens or personal data.
- Whether the effective user was the external visitor.
- Whether two synthetic accounts produced distinct stable subject fingerprints.\n- Whether the POC server-side allowlist permits A and B and denies C, even though the Sheet is configured for anyone-with-link Editor access.\n- Whether direct workbook access works when a tester has the spreadsheet URL and any required resource key.
- Any unexpected access or write behavior.

## Conclusion

- Identity feasibility: Pending
- Shared database access feasibility: Pending
- Zero-cost suitability: Pending
- AC-56: Pending
- AC-57: Pending
- Exceptions/risks: Pending
- Reviewer approval: Pending
