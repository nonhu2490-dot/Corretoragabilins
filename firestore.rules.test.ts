/**
 * Dirty Dozen Adversarial Security Test Suite for firestore.rules
 * Validates that identity spoofing, PII scraping, shadow fields, ID poisoning,
 * LGPD bypass, and cross-tenant writes are rejected by Firestore Security Rules.
 */
export const dirtyDozenSecurityCases = [
  {
    id: 1,
    name: 'Unverified Email Spoofing',
    operation: 'create /tenants/mcmvpravc',
    auth: { uid: 'attacker', email: 'nonhu2490@gmail.com', email_verified: false },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Lead PII Scraping (List)',
    operation: 'list /leads',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Cross-Tenant Launch Creation',
    operation: 'create /launches/launch-1 with ownerUid !== auth.uid',
    auth: { uid: 'user-b', email: 'b@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Draft Launch Exfiltration',
    operation: 'get /launches/draft-1 where published == false',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Shadow Ghost Field Injection',
    operation: 'create /launches/launch-2 with extra key isVerified: true',
    auth: { uid: 'admin', email: 'nonhu2490@gmail.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'ID Poisoning',
    operation: 'create /launches/' + 'a'.repeat(300),
    auth: { uid: 'admin', email: 'nonhu2490@gmail.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Timestamp Forgery',
    operation: 'create /leads/lead-1 with createdAt !== request.time',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'LGPD Consent Bypass',
    operation: 'create /leads/lead-2 with lgpdConsent: false',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Lead Status Shortcutting on Create',
    operation: 'create /leads/lead-3 with status: "fechado"',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Self-Privilege Escalation',
    operation: 'create /admins/attacker with role: "super_admin"',
    auth: { uid: 'attacker', email: 'attacker@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Immutable Field Hijack',
    operation: 'update /launches/launch-1 changing tenantId',
    auth: { uid: 'admin', email: 'nonhu2490@gmail.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Terminal Lead Tampering',
    operation: 'update /leads/lead-closed where status == "fechado"',
    auth: { uid: 'admin', email: 'nonhu2490@gmail.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
];
