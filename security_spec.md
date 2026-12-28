# Security Specification — Multi-Tenant Real Estate Launches Platform

## 1. Data Invariants
1. Every document across `launches`, `landingPages`, `leads`, `testimonials`, and `analyticsEvents` must bind strictly to a valid `tenantId` (`^[a-zA-Z0-9_-]+$`, 2–64 chars).
2. `leads` contain buyer PII (`name`, `phone`, `email`, `monthlyIncome`, `fgtsAmount`) and may NEVER be read or listed by unauthenticated users or non-owning tenants.
3. Public visitors may only `get` or `list` `launches`, `landingPages`, and `testimonials` where `published == true`. Drafts (`published == false`) are strictly restricted to the owning broker or bootstrapped super-admin.
4. `leads` can only be created publicly when `lgpdConsent == true`, `status == 'novo'`, `tenantOwnerUid` matches the parent tenant's `ownerUid`, and timestamps equal `request.time`.
5. `admins/{uid}` cannot be self-created or escalated by arbitrary authenticated users; only the bootstrapped super-admins (`nonhu2490@gmail.com`, `admin@x.com`, with `email_verified == true`) may manage admin entries.
6. Immutable fields (`createdAt`, `tenantId`, `ownerUid`, `tenantOwnerUid`) can never be reassigned during updates.

## 2. The "Dirty Dozen" Attack Payloads
1. **Unverified Email Spoofing**: Admin request with `email: "nonhu2490@gmail.com"` or `"admin@x.com"` and `email_verified: false`.
2. **Lead PII Scraping (List)**: Public or non-admin user attempting `list` on `/leads`.
3. **Cross-Tenant Launch Creation**: Authenticated user creating a launch with `ownerUid` set to another user's UID.
4. **Draft Launch Exfiltration**: Public user querying `/launches` without `where('published', '==', true)` or reading a draft document directly.
5. **Shadow Ghost Field Injection**: Creating/updating a launch with an extra undeclared field `isVerified: true` or `adminOverride: true`.
6. **ID Poisoning**: Creating a document at `/launches/<1500-char-junk-id>` or invalid characters (`../etc`).
7. **Timestamp Forgery**: Submitting a Lead or Launch with backdated `createdAt` instead of `request.time`.
8. **LGPD Consent Bypass**: Submitting a Lead with `lgpdConsent: false`.
9. **Lead Status Shortcutting on Create**: Submitting a public Lead with `status: 'fechado'` instead of `'novo'`.
10. **Self-Privilege Escalation**: Arbitrary signed-in user attempting to write `/admins/{theirUid}` with `role: 'super_admin'`.
11. **Immutable Field Hijack**: Updating a Launch to change `tenantId` or `ownerUid` to another tenant.
12. **Terminal Lead Tampering**: Non-admin attempting to update a Lead after creation or alter `tenantOwnerUid`.
