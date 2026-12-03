# Security Summary

**Reviewed Files**: 16
**Issues Resolved**: 3

### Issues Resolved
| Area | File | Line | What Was Happening | Impact | Status | How It Was Fixed |
|---|---|---|---|---|---|---|
| URL Scheme Validation in Rules | `firestore.rules` | 52, 72 | `link`, `pendingUrl`, and `screenshots[].dataUrl` checked string lengths without constraining URL schemes at the database boundary. | Medium | Fixed | Added `isSafeHttpOrEmpty` (`^https?://.*` or empty) for `link`/`pendingUrl` and strict safe prefix/MIME matching (`^(/[^/]|https?://|data:image/(png|jpeg|jpg|webp|gif);base64,).*`) on `screenshots` in `firestore.rules`, then re-deployed rules. |
| Unvalidated Anchor `href` Links | `src/components/ShowcaseCatalogSection.tsx`, `src/components/ProjectDetailModal.tsx`, `src/components/AdminProjectInspectModal.tsx` | 250, 417, 174 | `project.link` was rendered directly into `<a href={...}>` without enforcing `http:`/`https:` scheme validation at render time. | Medium | Fixed | Introduced `getSafeExternalUrl` and gated all external link rendering and payload builders (`toShowcasePayload`, `sanitizePublicProject`) on validated `http:`/`https:` URLs. |
| Screenshot URI & Unverified Subscription Guard | `src/data/projects.ts`, `src/components/ProjectEditFormModal.tsx`, `src/App.tsx` | 1131, 92, 113 | Manual screenshot URL input lacked scheme filtering and `subscribePrivateApps` ran even if `user.emailVerified` was false. | Low | Fixed | Added `getSafeImageSrc` to allow only single-slash `/assets/...`, `http(s)://`, and raster `data:image/*;base64,...` URIs, and required `user.emailVerified` before subscribing to `/apps`. |

### Safeguards Verified
| Area | File | How It's Protected |
|---|---|---|
| Global Default-Deny & PII Isolation | `firestore.rules` | Top-level catch-all denies all unpermitted reads/writes; public `/showcase` omits accounts, phone numbers, and private links while `/apps` restricts access to verified admin or matching `ownerUid`. |
| Admin Authentication & Identity | `firestore.rules`, `src/lib/firebase.ts` | Admin writes and `/apps` list access require verified Google Sign-In (`email_verified == true`) matching the configured super admin or `/admins/{uid}` allowlist. |
| Schema & Timestamp Integrity | `firestore.rules`, `src/services/projectRepository.ts` | Document IDs, required/allowed field allowlists (`hasAll`/`hasOnly`), field length caps, immutable `ownerUid`/`createdAt`, and server `request.time` timestamps are enforced on create and update. |
| Architectural Note (Seed Bundle) | `src/data/projects.ts` | `INITIAL_PROJECTS` includes initial seed values in the client bundle for fast first-paint and admin recovery sync (`Needs Follow-Up` only if you want initial seed emails removed from the frontend bundle after `/apps` is fully synced to Firestore). |

## PoC Verification

### 1. Unsafe Link Scheme Rejection (`javascript:` URL in `link`)

#### Summary
| Field | Value |
|---|---|
| Issue Type | Unsafe URL Scheme in Anchor Link / Firestore Write |
| Impact | Medium |
| Affected File | `firestore.rules:52`, `src/data/projects.ts:1125`, `src/components/ProjectDetailModal.tsx:417` |
| Test Scenario | `link: "javascript:alert(1)"` submitted via admin payload or returned in project data |

#### How It Was Fixed
Both Firestore rules (`isSafeHttpOrEmpty`) and client sanitization (`getSafeExternalUrl`) now require `link` and `pendingUrl` to be empty or start with `http://` / `https://`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Test value `"javascript:alert(1)"` enters `toShowcasePayload` (`src/data/projects.ts:1187`) or `ProjectDetailModal` (`src/components/ProjectDetailModal.tsx:40`). | Input enters sanitizer |
| 2 | `getSafeExternalUrl` (`src/data/projects.ts:1125`) tests `/^https?:\/\//i` and returns `''`; simultaneously `firestore.rules:52` rejects any direct write not matching `^https?://.*`. | **Rejected / Stripped** |
| 3 | UI renders the private/no-link fallback notice instead of an `<a href>` link. | **Handled Safely** |

#### Conclusion
**Fix Verified** - Non-HTTP(S) links are blocked both in Firestore rules and before rendering in the browser.

### 2. Unsafe Screenshot Image URI Rejection (`data:image/svg+xml` or `//evil.com`)

#### Summary
| Field | Value |
|---|---|
| Issue Type | Unsafe Image URI Scheme in Screenshot Input |
| Impact | Low |
| Affected File | `firestore.rules:78`, `src/data/projects.ts:1131`, `src/components/ProjectEditFormModal.tsx:94` |
| Test Scenario | `dataUrl: "data:image/svg+xml;base64,PHN2Zz4="` or `"//evil.example/x.png"` entered as screenshot URL |

#### How It Was Fixed
`getSafeImageSrc` and `isScreenshotsList` restrict screenshot sources to root-relative single-slash paths (`/assets/...`), `http(s)://`, or raster base64 data URIs (`png`, `jpeg`, `jpg`, `webp`, `gif`).

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Test URI enters `handleAddShotFromUrl` (`src/components/ProjectEditFormModal.tsx:91`) or `normalizeScreenshots` (`src/data/projects.ts:1149`). | Input enters validation |
| 2 | `getSafeImageSrc` rejects SVG data URIs and protocol-relative `//` URLs, returning `''`; `firestore.rules:78` rejects matching direct Firestore writes. | **Rejected / Stripped** |
| 3 | The edit modal displays an inline validation message and blocks adding the screenshot. | **Handled Safely** |

#### Conclusion
**Fix Verified** - Only safe static paths, HTTP(S) URLs, and raster base64 images are accepted by client forms and Firestore security rules.
