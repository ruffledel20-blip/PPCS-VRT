# PPCS WP-01 Security Probe — Evidence Log

**Status:** Template only; no test has been run  
**Environment:** Isolated synthetic Apps Script project only

> Never record passwords, Google ID tokens, cookies, OAuth secrets, private deployment URLs, real user identifiers, production IDs or private data here. Use labels such as Tester-A and Project-SYN-01.

## 1. Authorization and cost gate

| Check | Record |
|---|---|
| User authorization for creating the isolated test resource | Pending |
| Exact setup confirmed to require no billing activation or paid service | Pending |
| Test project is separate from production | Pending |
| No production Sheets/Drive/OAuth resource connected | Pending |
| Date and reviewer | Pending |

**Stop rule:** If any cost is unclear, billing activation is requested, or a paid service/quota is required, stop and obtain the user's decision before proceeding.

## 2. Deployment configuration

| Setting | Observed value |
|---|---|
| Web App access gate | Not configured |
| Execution identity | Not configured |
| Google account sign-in required by entry gate? | Not tested |
| Apps Script project ownership/account type | Not recorded |
| Consent or authorization prompts | Not tested |
| Deployment version and test date | Not applicable |

Do not paste the Web App URL into this repository.

## 3. Static shell and server-call check

| Test ID | Action | Expected safe result | Actual result | Evidence/reference | Status |
|---|---|---|---|---|---|
| SHELL-01 | Open isolated test URL | Static shell only; no protected data | Not run | | Pending |
| SHELL-02 | Invoke fixed `getProbeInfo()` function | Fixed capability flags; no visitor identity or data | Not run | | Pending |
| SHELL-03 | Open from signed-out visitor, only if anonymous gate is being tested | Entry behavior recorded; no protected data | Not run | | Pending |
| SHELL-04 | Open from signed-in Google visitor | Entry behavior recorded; no PPCS identity inferred | Not run | | Pending |

## 4. Harmless POST request-shape check

Use only a dummy form body such as:

```text
probe=synthetic&g_csrf_token=NOT_A_REAL_TOKEN
```

This is not a real token and must never be treated as CSRF evidence.

| Test ID | Request content type | Body format | Observed bodyReceived | Observed length | csrfFieldInEventParameters | Actual response/reference | Status |
|---|---|---|---|---|---|---|---|
| POST-01 | application/x-www-form-urlencoded | Dummy form body | Not run | Not run | Not run | | Pending |
| POST-02 | application/json | Dummy JSON body without credentials | Not run | Not run | Not run | | Pending |
| POST-03 | Empty body | None | Not run | Not run | Not run | | Pending |

Record only response fields and non-sensitive diagnostics. Do not record full request URLs if they contain sensitive query values.

**Interpretation restriction:** The event parameter map may represent request parameters; this probe does not establish that a named field originated in the POST body. The probe cannot read request headers/cookies and always reports CSRF verification as false. These checks do not prove GIS CSRF protection.

## 5. Findings and limitations

- Observed facts:
- Reproducible steps:
- Errors or access prompts:
- Account-type or deployment restrictions:
- Unresolved questions:
- Does any step require billing or paid setup? If yes or unclear, stop.

## 6. Decision

| Gate | Result |
|---|---|
| Static shell feasibility | Not assessed |
| Server-call feasibility | Not assessed |
| Request metadata visibility | Not assessed |
| GIS token verification | Not tested |
| GIS CSRF protection | Not tested |
| Secure session and revocation | Not tested |
| Server-side authorization | Not tested |
| Private Drive delivery | Not tested |
| Production suitability | Not approved |

**Reviewer conclusion:** Pending. This probe alone can never approve authentication or production use.
