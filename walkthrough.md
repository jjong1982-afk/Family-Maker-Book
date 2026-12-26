# Security Summary

**Reviewed Files**: 22
**Issues Resolved**: 8 (3 items noted as Needs Follow-Up / Info)

### Issues Resolved
| Area | File | Line | What Was Happening | Impact | Status | How It Was Fixed |
|---|---|---|---|---|---|---|
| Revoked Ex-Admin Read Access on `/apps` | `firestore.rules` | 213 | `/apps/{appId}` `get` and `list` allowed `resource.data.ownerUid == request.auth.uid` for any verified user, meaning a removed ex-admin who had created docs could continue reading private app records. | Medium | Fixed | Restricted `/apps` `get` and `list` strictly to `isAdmin()` (verified super admin or active `/admins/{uid}` entry). |
| Backslash Check in Local Screenshot Rule | `firestore.rules` | 53 | `isSafeShotUrl` blocked `//` and `..` in root-relative paths, but did not mirror the client's backslash (`\`) check. | Low | Fixed | Added `!u.matches('.*\\\\.*')` to `isSafeShotUrl` so server-side rules match client-side `getSafeImageSrc`. |
| Missing HTTP Security Headers & CSP | `vercel.json` | 14 | Production responses only set asset caching and lacked browser hardening headers (`nosniff`, `Referrer-Policy`, `Permissions-Policy`, `Content-Security-Policy`). | Medium | Fixed | Added global security response headers and a scoped CSP permitting Firebase Auth, Firestore, Google Fonts, safe images, and framing only on the same origin (`frame-ancestors 'self'`). |
| Private Fields Retained in Public State | `src/data/projects.ts` | 1756 | `sanitizePublicProject` cleared private links for restricted apps, yet returned the full object for other apps—keeping private account/note properties on public React state objects. | Medium | Fixed | Rebuilt `sanitizePublicProject` to return an explicit allowlist of public showcase fields only, stripping all account, phone, repository, and memo properties from public memory state. |
| URL & Image Path Validation Gaps | `src/data/projects.ts`, `src/utils/adminHelpers.tsx`, `src/App.tsx` | 1670, 23, 67 | External URLs and `?app=` deep-link IDs relied on basic prefix checks; image upload didn't verify MIME/file-size/output length; local image paths didn't block `..` traversal; oversized screenshot URIs were silently truncated. | Medium | Fixed | Enforced `new URL()` host/scheme checks in `getSafeExternalUrl` and `renderTextWithClickableUrls`, blocked `..`/`\` in root-relative image paths, rejected oversized screenshot URIs instead of truncating, enforced raster MIME (PNG/JPEG/WebP/GIF), 15 MB, and 700 KB output limits on upload, and validated `?app=` IDs against `^[a-zA-Z0-9_-]{1,128}$`. |
| Incomplete Multi-Item & Cache Error Handling | `src/services/projectRepository.ts`, `src/services/accountRepository.ts` | 499, 541, 30, 99 | Client preflight validation inspected only index `[0]` of string arrays and screenshots, and `getDocPreferServer` silently fell back to stale cache even on permission errors. | Medium | Fixed | Updated `validatePayloadAgainstRules` to inspect every element of `highlights`, `tags`, `tools`, and `screenshots`; added strict email validation for `email`/`recoveryEmail` in `saveAccountRecord`; and restricted cache fallback strictly to `unavailable`/offline errors. |
| Firestore Rules Input Tightening | `firestore.rules` | 38, 43, 51, 243, 260 | URL checks allowed empty hosts/whitespace (`https://`), local screenshot regex didn't block `..`, and `/admins` and `/accounts` emails lacked email format validation. | Low | Fixed | Added `sEmail` validation on `/admins` and `/accounts` (`email` and non-empty `recoveryEmail`), tightened HTTP(S) regexes to `^https?://[^\s]+$`, blocked `..` and `\` in local screenshot paths, and verified/redeployed rules. |
| Account Label in Public Error Banner | `src/App.tsx` | 452 | The unauthorized-domain banner visible to anonymous visitors printed an internal account identifier inside the console link text. | Low | Fixed | Removed the account identifier from the public error link label while preserving the Firebase console link. |
| Seed Data in Frontend Bundle | `src/data/projects.ts` | 1 | `INITIAL_PROJECTS` keeps initial account emails and private live URLs in the client JavaScript bundle for first-time `/apps` recovery seeding. | High | Needs Follow-Up | Kept intact temporarily to avoid data loss while syncing. Once all 19 apps sync cleanly to Firestore `/apps`, export a private JSON backup and strip private metadata/URLs from `src/data/projects.ts`, `src/services/projectRepository.ts`, and form placeholders. |
| Public Company Email in `jinan-fresh` | `src/data/projects.ts` | 880 | `jinan-fresh` highlights mention its public company email (`bizjy82@naver.com`). | Low | Needs Follow-Up | Intentional public contact email for the company site (not an admin/login account); keep as-is or remove from the highlight text if desired. |
| Transitive Package Advisories | `package.json` | 14, 18 | Read-only `bun audit` reported 5 transitive advisories: `@grpc/grpc-js@1.9.16` (2), `websocket-driver@0.8.2` (2), and `minimatch@11.0.9` (1). | Low | Needs Follow-Up | None of these execute in the browser app (Node gRPC transport, unused Realtime Database package, and dev-only ESLint matcher). Keep dependencies aligned and upgrade `firebase`/`eslint` when patched upstream versions are released. |

### Safeguards Verified
| Area | File | How It's Protected |
|---|---|---|
| Global Default-Deny & Collection Isolation | `firestore.rules` | Top-level catch-all denies all unpermitted reads/writes; `/showcase` exposes only public non-PII fields while `/apps` and `/accounts` block anonymous and non-admin access. |
| Verified Admin Authentication | `firestore.rules`, `src/lib/firebase.ts` | Admin access requires verified Google Sign-In (`email_verified == true`) matching `jjong1982@gmail.com` or an explicit `/admins/{uid}` entry created only by the super admin. |
| Schema, Ownership & Timestamp Integrity | `firestore.rules`, `src/services/projectRepository.ts` | Document IDs, required/allowed field allowlists (`hasAll`/`hasOnly`), length caps, immutable `ownerUid`/`createdAt`, and server `request.time` timestamps are enforced on every write. |
| Safe Rendering & External Links | `src/components/`, `src/utils/adminHelpers.tsx` | Zero raw HTML sinks (`dangerouslySetInnerHTML`, `innerHTML`, `eval`, `window.open`); all `target="_blank"` anchors include `rel="noopener noreferrer"` and use validated HTTP(S) URLs. |
| Secrets & Key Boundaries | `.gitignore`, `.env.example`, `firebase-applet-config.json` | No private server secrets, Admin SDK keys, or hardcoded API tokens exist in the repository; `.env*` files are excluded from Git and Firebase web config contains only standard public client identifiers. |

## PoC Verification

### 1. Public Showcase State Stripping (`sanitizePublicProject`)

#### Summary
| Field | Value |
|---|---|
| Issue Type | Private Metadata Retained in Public React State |
| Impact | Medium |
| Affected File | `src/data/projects.ts:1532` |
| Test Scenario | Public app object with `aiStudioAccount`, `githubAccount`, `vercelAccount`, `firebaseAccount`, `googleAccount`, `phoneNumber`, and `architectureNote` passed into `sanitizePublicProject` |

#### How It Was Fixed
`sanitizePublicProject` now constructs a fresh `PortfolioProject` containing only approved public showcase fields and clears `safetyOrCheckNote`, stripping all private fields before storing items in `showcaseProjects` or `projects`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | A full `ManagedProject` record enters `sanitizePublicProject` (`src/App.tsx:50`, `src/services/projectRepository.ts:256`). | Input enters sanitizer |
| 2 | `sanitizePublicProject` (`src/data/projects.ts:1532`) copies only public allowlisted properties and omits private account/note fields. | Private properties excluded |
| 3 | Automated verification across all 17 `INITIAL_PROJECTS` confirmed zero private keys (`aiStudioAccount`, `githubAccount`, `vercelAccount`, `firebaseAccount`, `googleAccount`, `phoneNumber`, `architectureNote`) remain in sanitized output. | **Handled Safely** |

#### Conclusion
**Fix Verified** - Public exhibition React state never holds private account emails, phone numbers, or internal operational notes.

### 2. Malformed URL, SVG Upload, and Path Traversal Rejection

#### Summary
| Field | Value |
|---|---|
| Issue Type | Unsafe URL Scheme, Image Upload, and Local Path Validation |
| Impact | Medium |
| Affected File | `src/data/projects.ts:1452`, `src/utils/adminHelpers.tsx:121`, `firestore.rules:62` |
| Test Scenario | `javascript:alert(1)`, `https://`, `http://bad url.com`, `data:image/svg+xml;base64,PHN2Zz4=`, `//evil.com/a.png`, `/assets/../secret.png`, and `/assets/\\evil.png` |

#### How It Was Fixed
`getSafeExternalUrl` parses URLs with `new URL()` and blocks whitespace/control characters or empty hostnames; `getSafeImageSrc` and `firestore.rules` block `..` traversal and non-raster data URIs; `compressImageToDataUrl` validates MIME type, 15 MB input cap, and 700 KB output cap.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Test URLs/paths enter `getSafeExternalUrl`, `getSafeImageSrc`, `compressImageToDataUrl`, or direct Firestore writes. | Input enters validator |
| 2 | Client checks return `''` (or throw a clear Korean validation message on upload) and `firestore.rules` rejects non-matching writes with `permission-denied`. | **Rejected / Blocked** |
| 3 | Automated check returned `VERIFIED_PROJECTS: 17 FAILS: 0` with every malicious probe rejected. | **Handled Safely** |

#### Conclusion
**Fix Verified** - Unsafe link schemes, SVG data URIs, whitespace URLs, and traversal paths are blocked across both browser UI and Firestore rules.

### 3. Production HTTP Security Headers & CSP

#### Summary
| Field | Value |
|---|---|
| Issue Type | Missing Browser Hardening Headers |
| Impact | Medium |
| Affected File | `vercel.json:14` |
| Test Scenario | Production HTTP response from Vercel for `/` or `/index.html` |

#### How It Was Fixed
Added global response headers in `vercel.json` including `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `X-XSS-Protection: 0`, and a scoped `Content-Security-Policy` with `object-src 'none'`, `base-uri 'self'`, and `frame-ancestors 'self'`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Browser requests any route matching `/(.*)` on Vercel production. | Response header block matches |
| 2 | Vercel attaches CSP and hardening headers before returning the document. | Script, object, base-tag, and clickjacking surfaces restricted |
| 3 | Firebase Auth/Firestore, Google Fonts, and safe raster images remain allowlisted so app behavior is preserved. | **Handled Safely** |

#### Conclusion
**Fix Verified** - Production responses enforce modern browser security boundaries without breaking sign-in or data sync.

### 4. Multi-Item Preflight Validation & Strict Permission Handling

#### Summary
| Field | Value |
|---|---|
| Issue Type | Partial Array Validation & Silent Cache Fallback on Permission Errors |
| Impact | Medium |
| Affected File | `src/services/projectRepository.ts:499`, `src/services/accountRepository.ts:30`, `firestore.rules:188` |
| Test Scenario | Malformed screenshot at `screenshots[1]` or non-email string in `/accounts.recoveryEmail`, or a `permission-denied` response on `getDocFromServer` |

#### How It Was Fixed
`validatePayloadAgainstRules` now validates every element in string lists and `screenshots`; `saveAccountRecord` and `firestore.rules` enforce email format on `/accounts` and `/admins`; and `getDocPreferServer` only falls back to cache on `unavailable`/offline errors rather than hiding permission rejections.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | A malformed entry at `screenshots[1]` or invalid email enters preflight validation or `saveAccountRecord`. | Input enters full-array/format check |
| 2 | Client validator flags `screenshots[1]` or throws an email validation error before writing; `firestore.rules` rejects invalid `/accounts` or `/admins` emails server-side. | **Rejected / Reported Accurately** |
| 3 | If `getDocFromServer` returns `permission-denied`, the error propagates instead of falsely returning stale/empty cache data. | **Handled Safely** |

#### Conclusion
**Fix Verified** - Invalid array entries, malformed emails, and permission rejections are caught and surfaced accurately rather than bypassed or masked.

### 5. Revoked Ex-Admin Read Isolation on `/apps`

#### Summary
| Field | Value |
|---|---|
| Issue Type | Overly Broad Owner Read Access on Admin Collection |
| Impact | Medium |
| Affected File | `firestore.rules:213` |
| Test Scenario | A verified user whose `/admins/{uid}` entry was removed attempts `get` or `list` on `/apps` documents they previously created |

#### How It Was Fixed
Removed the `resource.data.ownerUid == request.auth.uid` fallback from `/apps/{appId}` `allow get` and `allow list` so only currently active, email-verified admins (`isAdmin()`) can read private management records.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Removed ex-admin calls `getDoc` or `getDocs` on `/apps`. | Request enters `/apps/{appId}` match block |
| 2 | Rules evaluate `isAdmin()` (`isSuperAdmin()` or `exists(/admins/{uid})`). | Returns `false` |
| 3 | Firestore rejects the read immediately. | **Blocked (`permission-denied`)** |

#### Conclusion
**Fix Verified** - Only active verified admins can read private `/apps` records, preventing access retention after admin revocation.

### 6. Backslash Rejection in Local Screenshot Paths (`firestore.rules`)

#### Summary
| Field | Value |
|---|---|
| Issue Type | Path Normalization Parity Gap in Security Rules |
| Impact | Low |
| Affected File | `firestore.rules:53` |
| Test Scenario | Admin write attempt with `screenshots[0].dataUrl = "/assets/\\evil.png"` |

#### How It Was Fixed
Added `!u.matches('.*\\\\.*')` to `isSafeShotUrl` in `firestore.rules` so server-side validation mirrors client-side `getSafeImageSrc`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Write payload with backslash path arrives at `/apps` or `/showcase`. | Request enters `isValidShot` → `isSafeShotUrl` |
| 2 | Local-path branch checks `!u.matches('.*\\\\.*')`. | Returns `false` |
| 3 | HTTP(S) and base64 raster branches do not match. | **Blocked (`permission-denied`)** |

#### Conclusion
**Fix Verified** - Backslashes in root-relative screenshot paths are rejected both in the browser and in Firestore security rules.
