/* ============================================================
   NAVIGATION TREE
   Mirrors the product module map. Foundation screens are fully
   built (see app.js render functions). Every other screen is
   listed for real — same nav, same role scoping — and renders
   as a labelled scaffold using its real spec line from the
   module map, so the architecture is provable end to end even
   before that screen's logic is written.
   ============================================================ */
const LAYERS = [
  {
    id: 'foundation', label: 'Foundation', accent: 'var(--clay)', tint: 'var(--clay-tint)',
    roles: ['committee', 'super_admin'],
    modules: [
      {
        id: 'society-units', label: 'Society & Units', built: true,
        screens: [
          { id: 'society-profile', label: 'Society Profile' },
          { id: 'towers', label: 'Tower / Block Management' },
          { id: 'flats', label: 'Flat / Unit Catalogue' },
          { id: 'ownership', label: 'Ownership Records' },
          { id: 'society-settings', label: 'Society Settings' },
          { id: 'role-assignment', label: 'Admin Role Assignment' }
        ]
      },
      {
        id: 'residents', label: 'Residents & Users', built: true,
        screens: [
          { id: 'owners', label: 'Owner Profiles' },
          { id: 'tenants', label: 'Tenant Profiles' },
          { id: 'family', label: 'Family Member Records' },
          { id: 'vehicles', label: 'Vehicle Registry' },
          { id: 'kyc', label: 'KYC Approval Workflow' },
          { id: 'move-inout', label: 'Move-in / Move-out' }
        ]
      },
      {
        id: 'staff', label: 'Guards & Staff', built: true,
        screens: [
          { id: 'guard-profiles', label: 'Guard Profiles' },
          { id: 'shift-roster', label: 'Shift Roster' },
          { id: 'clock-logs', label: 'Clock-in / Clock-out Logs' },
          { id: 'domestic-staff', label: 'Domestic Staff Registry' },
          { id: 'attendance-reports', label: 'Attendance Reports' },
          { id: 'agency-management', label: 'Agency Management' }
        ]
      }
    ]
  },
  {
    id: 'operational', label: 'Operational', accent: 'var(--navy)', tint: 'var(--navy-tint)',
    roles: ['security_admin', 'super_admin'],
    modules: [
      {
        id: 'visitor-management', label: 'Visitor Management',
        screens: [
          { id: 'pre-approval', label: 'Pre-approval Review', desc: 'View all resident pre-approvals; override or cancel.' },
          { id: 'entry-exit-log', label: 'Entry / Exit Audit Log', desc: 'Searchable log with photo, time, flat visited, guard name.' },
          { id: 'frequent-whitelist', label: 'Frequent Visitor Whitelist', desc: 'Manage society-level whitelist (milk, newspaper, cab services).' },
          { id: 'cab-delivery-overrides', label: 'Cab / Delivery Overrides', desc: 'Configure known services that skip the resident call workflow.' },
          { id: 'visitor-analytics', label: 'Visitor Analytics', desc: 'Daily entry count, peak hours, flat-wise visitor frequency.' },
          { id: 'flagged-entries', label: 'Flagged Entries', desc: 'Entries manually flagged by guards; admin review and action.' }
        ]
      },
      {
        id: 'package-delivery', label: 'Package & Delivery',
        screens: [
          { id: 'package-intake', label: 'Package Intake Log', desc: 'All received packages with photo, timestamp, flat, courier partner.' },
          { id: 'smart-locker', label: 'Smart Locker Config', desc: 'Assign locker banks, set OTP expiry, view occupancy status.' },
          { id: 'delivery-status', label: 'Delivery Status Board', desc: 'Live view of received → stored → collected pipeline.' },
          { id: 'uncollected-alerts', label: 'Uncollected Alerts Config', desc: 'Set 24 / 48 / 72 hr reminder thresholds; view pending pickups.' },
          { id: 'courier-whitelist', label: 'Courier Whitelist', desc: 'Add/remove known delivery partners who skip call workflow.' },
          { id: 'handover-audit', label: 'Handover Audit', desc: 'Digital sign-off records per package; exportable.' }
        ]
      },
      {
        id: 'parking', label: 'Parking Management',
        screens: [
          { id: 'slot-catalogue', label: 'Slot Catalogue', desc: 'Add/edit basement levels, slot numbers, type (2W/4W), status.' },
          { id: 'slot-allocation', label: 'Slot Allocation', desc: 'Assign permanent slots to flats; initiate transfer workflow.' },
          { id: 'visitor-parking', label: 'Visitor Parking', desc: 'Issue/revoke time-limited passes; view occupied vs free temp slots.' },
          { id: 'multi-vehicle', label: 'Multi-vehicle Management', desc: 'View all vehicles per flat; approve additional vehicle requests.' },
          { id: 'parking-dues', label: 'Parking Dues Config', desc: 'Set monthly charge per slot type; link to payments module.' },
          { id: 'anpr-log', label: 'ANPR Log', desc: 'Camera-captured plate entries/exits; mismatch alerts.' }
        ]
      },
      {
        id: 'access-control', label: 'Smart Access Control',
        screens: [
          { id: 'qr-gate-pass', label: 'QR Gate Pass Management', desc: 'View all active/expired passes; revoke or extend.' },
          { id: 'boom-barrier', label: 'Boom Barrier Config', desc: 'Map RFID / QR triggers to physical barriers; test connection.' },
          { id: 'video-intercom', label: 'Video Intercom Settings', desc: 'Flat-to-guard pairing, call routing rules, recording retention.' },
          { id: 'face-recognition', label: 'Face Recognition Enrolment', desc: 'View enrolled residents; approve/remove face data.' },
          { id: 'multi-gate-log', label: 'Multi-gate Log', desc: 'Entry/exit per gate (main, rear, pedestrian) — unified timeline.' },
          { id: 'access-anomaly', label: 'Access Anomaly Alerts', desc: 'Repeated failed OTPs, off-hours entries, unrecognised plates.' }
        ]
      }
    ]
  },
  {
    id: 'community', label: 'Community', accent: 'var(--sage)', tint: 'var(--sage-tint)',
    roles: ['committee', 'super_admin'],
    modules: [
      {
        id: 'amenity-booking', label: 'Amenity Booking',
        screens: [
          { id: 'amenity-catalogue', label: 'Amenity Catalogue', desc: 'Add/edit club house, gym, pool, courts, party hall with capacity rules.' },
          { id: 'booking-calendar', label: 'Booking Calendar', desc: 'Admin view of all bookings across facilities; override or cancel.' },
          { id: 'approval-queue', label: 'Approval Queue', desc: 'High-demand bookings pending committee sign-off.' },
          { id: 'booking-fee-config', label: 'Booking Fee Config', desc: 'Set per-amenity charge, refundable deposit rules.' },
          { id: 'maintenance-closure', label: 'Maintenance Closure', desc: 'Mark facility unavailable for a date range with reason.' },
          { id: 'utilisation-reports', label: 'Utilisation Reports', desc: 'Most/least booked slots, no-show rates, peak day/time heatmap.' }
        ]
      },
      {
        id: 'notices-communication', label: 'Notices & Communication',
        screens: [
          { id: 'notice-composer', label: 'Notice Composer', desc: 'Create society-wide or tower-specific announcements with attachments.' },
          { id: 'sos-dashboard', label: 'SOS Alert Dashboard', desc: 'Live feed of panic triggers with flat, timestamp, guard assigned.' },
          { id: 'complaint-ticketing', label: 'Complaint Ticketing', desc: 'View all raised tickets, assign to staff, update status, close with resolution.' },
          { id: 'lost-found', label: 'Lost & Found Board', desc: 'Admin moderation of posted items; mark as claimed/resolved.' },
          { id: 'event-notices', label: 'Event Notices', desc: 'Create event reminders, AGM notices, deadline nudges.' },
          { id: 'notification-log', label: 'Notification Delivery Log', desc: 'Push / SMS / WhatsApp delivery status per notice.' }
        ]
      },
      {
        id: 'polls-voting', label: 'Polls & Voting',
        screens: [
          { id: 'poll-creator', label: 'Poll Creator', desc: 'Single / multi-choice polls, set audience (all flats / tower / committee).' },
          { id: 'agm-resolution', label: 'AGM Resolution Manager', desc: 'Formal resolution drafting, quorum tracking, voting window.' },
          { id: 'election-setup', label: 'Committee Election Setup', desc: 'Candidate nominations, anonymous ballot config, election schedule.' },
          { id: 'live-tally', label: 'Live Tally Dashboard', desc: 'Real-time vote count; one-vote-per-flat enforcement log.' },
          { id: 'result-archival', label: 'Result Archival', desc: 'PDF export of final results with timestamps and audit trail.' },
          { id: 'voter-participation', label: 'Voter Participation Report', desc: 'Flats voted vs total eligible; send reminders to non-voters.' }
        ]
      },
      {
        id: 'society-documents', label: 'Society Documents',
        screens: [
          { id: 'document-repository', label: 'Document Repository', desc: 'Upload bylaws, registration docs, property tax records; set visibility.' },
          { id: 'noc-generator', label: 'NOC Generator', desc: 'Auto-generate NOC for tenants / banks with society letterhead.' },
          { id: 'receipt-archive', label: 'Receipt Archive', desc: 'All payment receipts per flat; downloadable; searchable by date/flat.' },
          { id: 'maintenance-logs-doc', label: 'Maintenance Logs', desc: 'AMC records, warranty documents, vendor invoices.' },
          { id: 'doc-access-control', label: 'Access Control', desc: 'Toggle doc visibility: public (all residents) vs committee-only.' },
          { id: 'version-history', label: 'Version History', desc: 'Track edits to bylaws and policy documents with change log.' }
        ]
      }
    ]
  },
  {
    id: 'finance', label: 'Finance', accent: 'var(--amber)', tint: 'var(--amber-tint)',
    roles: ['treasurer', 'super_admin'],
    modules: [
      {
        id: 'payments-dues', label: 'Payments & Maintenance Dues',
        screens: [
          { id: 'invoice-generator', label: 'Maintenance Invoice Generator', desc: 'Auto-generate monthly bills per flat; bulk generate for all.' },
          { id: 'gateway-config', label: 'Payment Gateway Config', desc: 'Connect Razorpay / PayU; manage API keys, webhook endpoints.' },
          { id: 'collection-dashboard', label: 'Collection Dashboard', desc: 'Paid / pending / overdue by flat, tower, or society-wide.' },
          { id: 'penalty-engine', label: 'Penalty & Interest Engine', desc: 'Configure late fee %, grace period, compounding rules.' },
          { id: 'reminder-scheduler', label: 'Reminder Scheduler', desc: 'Set push / SMS / WhatsApp nudge timelines before and after due date.' },
          { id: 'sinking-fund', label: 'Advance & Sinking Fund Ledger', desc: 'Per-flat corpus fund balance; deposit and withdrawal records.' }
        ]
      },
      {
        id: 'accounting-erp', label: 'Accounting & ERP',
        screens: [
          { id: 'chart-of-accounts', label: 'Chart of Accounts', desc: 'Create and manage income, expense, asset, liability heads.' },
          { id: 'expense-entry', label: 'Expense Entry & Approval', desc: 'Log vendor bills, utility costs, AMC; multi-level approval workflow.' },
          { id: 'budget-management', label: 'Budget Management', desc: 'Set annual budget per head; monthly budget vs actual variance report.' },
          { id: 'gst-compliance', label: 'GST Compliance', desc: 'Configure RCM / forward charge; generate GSTR-1, GSTR-3B ready reports.' },
          { id: 'bank-reconciliation', label: 'Bank Reconciliation', desc: 'Import bank statement CSV; auto-match or manually reconcile transactions.' },
          { id: 'audit-reports', label: 'Audit Reports', desc: 'Balance sheet, P&L, trial balance; export to PDF / Excel.' }
        ]
      }
    ]
  },
  {
    id: 'intelligence', label: 'Intelligence', accent: 'var(--plum)', tint: 'var(--plum-tint)',
    roles: ['super_admin'],
    modules: [
      {
        id: 'analytics-bi', label: 'Analytics & BI',
        screens: [
          { id: 'health-score', label: 'Society Health Score', desc: 'Composite score: collection %, security incidents, app engagement.' },
          { id: 'payment-analytics', label: 'Payment Analytics', desc: 'Defaulter heatmap, collection trend by month, aging analysis.' },
          { id: 'security-reports', label: 'Security Reports', desc: 'Daily entry count, peak hours, anomaly incidents, guard attendance correlation.' },
          { id: 'amenity-utilisation', label: 'Amenity Utilisation', desc: 'Booking rates per facility, no-show trends, revenue from booking fees.' },
          { id: 'resident-engagement', label: 'Resident Engagement', desc: 'App login frequency, notice read rates, poll participation trends.' },
          { id: 'export-api', label: 'Export & API', desc: 'CSV / PDF export for all reports; webhook config for external BI tools.' }
        ]
      },
      {
        id: 'marketing-growth', label: 'Marketing & Growth',
        screens: [
          { id: 'acquisition-pipeline', label: 'Society Acquisition Pipeline', desc: 'Lead list, demo booking status, onboarding progress tracker.' },
          { id: 'referral-program', label: 'Referral Program Manager', desc: 'View referrals, credit/discount issuance, fraud detection flags.' },
          { id: 'marketplace-listings', label: 'Marketplace Listings', desc: 'Approve/reject local vendor ads; manage classifieds shown to residents.' },
          { id: 'service-partnerships', label: 'Service Partnerships', desc: 'Verified vendor directory (plumbers, electricians, cleaners); rating management.' },
          { id: 'push-campaign', label: 'Push Campaign Manager', desc: 'Create targeted notification campaigns by resident segment.' },
          { id: 'nps-reviews', label: 'NPS & Reviews', desc: 'Monthly satisfaction score per society; flag low-NPS societies for follow-up.' }
        ]
      },
      {
        id: 'ai-assistance', label: 'AI Assistance',
        screens: [
          { id: 'chatbot-management', label: 'Chatbot Management', desc: 'View resident chatbot queries, unresolved threads, handoff-to-human triggers.' },
          { id: 'guard-assist-monitor', label: 'Guard Assist Monitor', desc: 'Live feed of AI-flagged suspicious entry patterns; guard acknowledgement log.' },
          { id: 'defaulter-predictions', label: 'Payment Defaulter Predictions', desc: 'Pre-due flagged flats with risk score; one-click reminder dispatch.' },
          { id: 'smart-reminder-config', label: 'Smart Reminder Config', desc: 'Set rules for context-aware nudges (unpaid bill, unread notice, unbooked amenity).' },
          { id: 'doc-qa-logs', label: 'Document Q&A Logs', desc: 'Queries residents asked about bylaws via AI; unanswered question tracking.' },
          { id: 'anomaly-alert-rules', label: 'Anomaly Alert Rules', desc: 'Configure thresholds for unusual access times, repeated failed OTPs, off-hours entries.' }
        ]
      }
    ]
  },
  {
    id: 'system', label: 'System / Platform', accent: 'var(--graphite)', tint: 'var(--graphite-tint)',
    roles: ['super_admin'],
    modules: [
      {
        id: 'integrations-apis', label: 'Integrations & APIs',
        screens: [
          { id: 'payment-gateway-int', label: 'Payment Gateway', desc: 'Razorpay / PayU API keys, webhook config, test/live toggle.' },
          { id: 'sms-whatsapp', label: 'SMS & WhatsApp', desc: 'Twilio / MSG91 / Gupshup sender config, template approval status.' },
          { id: 'push-notifications', label: 'Push Notifications', desc: 'FCM (Android) and APNs (iOS) credential management.' },
          { id: 'hardware-sdk', label: 'Hardware SDK Config', desc: 'Boom barrier, ANPR camera, intercom vendor SDK settings.' },
          { id: 'webhook-manager', label: 'Webhook Manager', desc: 'Outbound webhook endpoints for BI tools, ERP integrations.' },
          { id: 'api-key-management', label: 'API Key Management', desc: 'Issued API keys per society / integration partner; revoke/rotate.' }
        ]
      },
      {
        id: 'roles-permissions', label: 'Roles & Permissions',
        screens: [
          { id: 'role-definitions', label: 'Role Definitions', desc: 'Create and edit roles: super-admin, committee, treasurer, security-admin.' },
          { id: 'module-permissions', label: 'Module-level Permissions', desc: 'Toggle read / write / export per module per role.' },
          { id: 'staff-accounts', label: 'Staff Account Management', desc: 'Create/deactivate admin accounts; password reset; MFA enforcement.' },
          { id: 'permission-audit', label: 'Permission Audit Log', desc: 'Who changed what permission and when.' },
          { id: 'ip-allowlist', label: 'IP Allowlist', desc: 'Restrict admin panel access to approved IP ranges per society.' },
          { id: 'session-management', label: 'Session Management', desc: 'Active session list; force logout; session timeout config.' }
        ]
      },
      {
        id: 'audit-system-logs', label: 'Audit & System Logs',
        screens: [
          { id: 'admin-action-log', label: 'Admin Action Log', desc: 'Every create / edit / delete by every admin user with timestamp.' },
          { id: 'login-history', label: 'Login History', desc: 'Successful and failed login attempts; device, IP, time.' },
          { id: 'data-export-log', label: 'Data Export Log', desc: 'Who exported what data and when; download trail.' },
          { id: 'system-error-log', label: 'System Error Log', desc: 'API failures, webhook errors, integration downtime events.' },
          { id: 'retention-policy', label: 'Retention Policy Config', desc: 'Set log and data retention periods per data type.' },
          { id: 'dpdp-compliance', label: 'DPDP / Compliance Flags', desc: 'Data privacy checklist status; consent record tracker.' }
        ]
      },
      {
        id: 'billing-plans', label: 'Billing & Plans',
        screens: [
          { id: 'society-plan-mgmt', label: 'Society Plan Management', desc: 'Assign Free / Starter / Pro / Enterprise plan per society.' },
          { id: 'subscription-billing', label: 'Subscription Billing', desc: 'Monthly/annual invoices to society admins; payment status.' },
          { id: 'feature-flags', label: 'Feature Flag Config', desc: 'Enable/disable modules per plan tier (e.g. AI only on Pro+).' },
          { id: 'trial-management', label: 'Trial Management', desc: 'Trial period tracker, auto-expiry, upgrade nudge config.' },
          { id: 'revenue-dashboard', label: 'Revenue Dashboard', desc: 'MRR, ARR, churn rate, plan distribution across societies.' },
          { id: 'coupon-manager', label: 'Coupon & Discount Manager', desc: 'Create discount codes; link to referral or campaign programs.' }
        ]
      }
    ]
  }
];

const ROLE_LABELS = {
  committee: 'Committee',
  treasurer: 'Treasurer',
  security_admin: 'Security Admin',
  super_admin: 'Super Admin'
};

/* ============================================================
   MOCK DATA — Foundation layer
   ============================================================ */
const DB = {
  society: {
    name: 'Sunrise Residency Phase II',
    address: '14 Kondapur Main Road, Hyderabad, Telangana 500084',
    regNo: 'TS/HYD/RWA/2014/0931',
    logo: null,
    workingHoursStart: '09:00',
    workingHoursEnd: '18:00',
    bylawsNote: 'Last amended at AGM, March 2025.'
  },

  towers: [
    { id: 'T1', name: 'Tower A — Jasmine', wings: 2, floors: 14, convention: 'A-<floor><unit>', flats: 56 },
    { id: 'T2', name: 'Tower B — Marigold', wings: 2, floors: 14, convention: 'B-<floor><unit>', flats: 56 },
    { id: 'T3', name: 'Tower C — Lotus', wings: 1, floors: 12, convention: 'C-<floor><unit>', flats: 24 },
    { id: 'T4', name: 'Tower D — Tulip', wings: 1, floors: 10, convention: 'D-<floor><unit>', flats: 20 }
  ],

  flats: [
    { id: 'A-101', tower: 'Tower A', floor: 1, bhk: '2BHK', area: 1180, status: 'Occupied' },
    { id: 'A-102', tower: 'Tower A', floor: 1, bhk: '3BHK', area: 1480, status: 'Occupied' },
    { id: 'A-203', tower: 'Tower A', floor: 2, bhk: '2BHK', area: 1180, status: 'Vacant' },
    { id: 'A-304', tower: 'Tower A', floor: 3, bhk: '3BHK', area: 1480, status: 'Occupied' },
    { id: 'B-101', tower: 'Tower B', floor: 1, bhk: '2BHK', area: 1150, status: 'Occupied' },
    { id: 'B-205', tower: 'Tower B', floor: 2, bhk: '2BHK', area: 1150, status: 'Locked' },
    { id: 'B-306', tower: 'Tower B', floor: 3, bhk: '3BHK', area: 1520, status: 'Occupied' },
    { id: 'C-104', tower: 'Tower C', floor: 1, bhk: '1BHK', area: 720, status: 'Vacant' },
    { id: 'C-207', tower: 'Tower C', floor: 2, bhk: '2BHK', area: 1100, status: 'Occupied' },
    { id: 'D-103', tower: 'Tower D', floor: 1, bhk: '3BHK', area: 1550, status: 'Occupied' }
  ],

  ownership: [
    { unit: 'A-101', owner: 'Ramesh Pillai', coOwners: 'Sunita Pillai', possession: '2016-04-12', status: 'Self-occupied' },
    { unit: 'A-102', owner: 'Vikram Shah', coOwners: '—', possession: '2015-11-02', status: 'Rented out' },
    { unit: 'A-304', owner: 'Lakshmi Narayan', coOwners: 'Gopal Narayan', possession: '2017-01-20', status: 'Self-occupied' },
    { unit: 'B-101', owner: 'Farida Sheikh', coOwners: '—', possession: '2016-07-09', status: 'Self-occupied' },
    { unit: 'B-306', owner: 'Arjun Reddy', coOwners: 'Priya Reddy', possession: '2018-03-15', status: 'Rented out' },
    { unit: 'C-207', owner: 'Manoj Kumar', coOwners: '—', possession: '2019-09-01', status: 'Self-occupied' },
    { unit: 'D-103', owner: 'Sneha Iyer', coOwners: 'Karthik Iyer', possession: '2020-02-28', status: 'Self-occupied' }
  ],

  settings: { dueDay: 5, penaltyType: 'Percentage', latePct: 2, gracePeriod: 7, noticePeriod: 30 },

  adminRoles: [
    { user: 'Ramesh Pillai', role: 'treasurer', modules: 'Finance', status: 'Active' },
    { user: 'Farida Sheikh', role: 'committee', modules: 'Community, Foundation', status: 'Active' },
    { user: 'G. Suresh (Agency)', role: 'security_admin', modules: 'Operational', status: 'Active' },
    { user: 'Platform Ops', role: 'super_admin', modules: 'All layers', status: 'Active' }
  ],

  owners: [
    { name: 'Ramesh Pillai', unit: 'A-101', phone: '+91 98480 11223', email: 'ramesh.pillai@example.com', status: 'Active' },
    { name: 'Vikram Shah', unit: 'A-102', phone: '+91 99080 33445', email: 'vikram.shah@example.com', status: 'Active' },
    { name: 'Lakshmi Narayan', unit: 'A-304', phone: '+91 96760 55667', email: 'lakshmi.n@example.com', status: 'Active' },
    { name: 'Farida Sheikh', unit: 'B-101', phone: '+91 90520 77889', email: 'farida.sheikh@example.com', status: 'Active' },
    { name: 'Arjun Reddy', unit: 'B-306', phone: '+91 91000 22114', email: 'arjun.reddy@example.com', status: 'Active' },
    { name: 'Manoj Kumar', unit: 'C-207', phone: '+91 93460 90011', email: 'manoj.kumar@example.com', status: 'Inactive' },
    { name: 'Sneha Iyer', unit: 'D-103', phone: '+91 98765 44321', email: 'sneha.iyer@example.com', status: 'Active' }
  ],

  tenants: [
    { name: 'Aditya Menon', unit: 'A-102', owner: 'Vikram Shah', leaseStart: '2025-06-01', leaseEnd: '2026-05-31', active: true },
    { name: 'Pooja Verma', unit: 'B-306', owner: 'Arjun Reddy', leaseStart: '2025-09-15', leaseEnd: '2026-09-14', active: true },
    { name: 'Imran Qureshi', unit: 'C-104', owner: 'NRI Owner Trust', leaseStart: '2024-01-10', leaseEnd: '2025-01-09', active: false }
  ],

  family: [
    { unit: 'A-101', members: [{ name: 'Sunita Pillai', relation: 'Spouse', ageGroup: 'Adult' }, { name: 'Rohan Pillai', relation: 'Son', ageGroup: 'Minor' }] },
    { unit: 'A-304', members: [{ name: 'Gopal Narayan', relation: 'Spouse', ageGroup: 'Adult' }, { name: 'Kamala Narayan', relation: 'Mother', ageGroup: 'Elderly' }] },
    { unit: 'D-103', members: [{ name: 'Karthik Iyer', relation: 'Spouse', ageGroup: 'Adult' }] }
  ],

  vehicles: [
    { plate: 'TS 09 EA 4471', unit: 'A-101', type: '4W', slot: 'B1-014', status: 'Approved' },
    { plate: 'TS 07 KX 8821', unit: 'B-306', type: '2W', slot: 'B2-051', status: 'Approved' },
    { plate: 'TS 10 JZ 1190', unit: 'C-207', type: '4W', slot: '—', status: 'Pending' },
    { plate: 'TS 09 DD 0034', unit: 'A-304', type: '2W', slot: 'B1-077', status: 'Approved' },
    { plate: 'KA 05 MN 9921', unit: 'D-103', type: '4W', slot: '—', status: 'Pending' }
  ],

  kyc: [
    { name: 'Pooja Verma', unit: 'B-306', docType: 'Aadhaar', submitted: '2026-06-09', status: 'Pending' },
    { name: 'Imran Qureshi', unit: 'C-104', docType: 'PAN', submitted: '2026-06-11', status: 'Pending' },
    { name: 'Aditya Menon', unit: 'A-102', docType: 'Aadhaar', submitted: '2026-05-28', status: 'Approved' },
    { name: 'Manoj Kumar', unit: 'C-207', docType: 'PAN', submitted: '2026-05-20', status: 'Rejected' }
  ],

  moveInOut: [
    { unit: 'C-104', type: 'Move-out', resident: 'Imran Qureshi', date: '2026-07-01', stage: 1 },
    { unit: 'B-306', type: 'Move-in', resident: 'Pooja Verma', date: '2026-06-20', stage: 2 },
    { unit: 'A-203', type: 'Move-in', resident: 'New Owner — Deepa Joshi', date: '2026-06-25', stage: 0 }
  ],

  guards: [
    { name: 'Suresh Gowda', gate: 'Main Gate', shift: 'Day (8am–8pm)', idProof: 'Verified', active: true },
    { name: 'Naveen Babu', gate: 'Rear Gate', shift: 'Night (8pm–8am)', idProof: 'Verified', active: true },
    { name: 'Ramu Yadav', gate: 'Pedestrian Gate', shift: 'Day (8am–8pm)', idProof: 'Pending', active: true },
    { name: 'Krishna Murthy', gate: 'Main Gate', shift: 'Night (8pm–8am)', idProof: 'Verified', active: false }
  ],

  roster: {
    gates: ['Main Gate', 'Rear Gate', 'Pedestrian'],
    days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    cells: {
      'Main Gate': ['Suresh D', 'Suresh D', 'Suresh D', 'Krishna N', 'Suresh D', 'Suresh D', '—'],
      'Rear Gate': ['Naveen N', 'Naveen N', '—', 'Naveen N', 'Naveen N', 'Naveen N', 'Naveen N'],
      'Pedestrian': ['Ramu D', '—', 'Ramu D', 'Ramu D', 'Ramu D', '—', 'Ramu D']
    }
  },

  clockLogs: [
    { guard: 'Suresh Gowda', date: '2026-06-16', clockIn: '07:58', clockOut: '20:04', hours: 12.1, flag: 'OK' },
    { guard: 'Naveen Babu', date: '2026-06-16', clockIn: '20:02', clockOut: '08:01', hours: 12.0, flag: 'OK' },
    { guard: 'Ramu Yadav', date: '2026-06-16', clockIn: '08:31', clockOut: '20:00', hours: 11.5, flag: 'Late' },
    { guard: 'Krishna Murthy', date: '2026-06-15', clockIn: '—', clockOut: '—', hours: 0, flag: 'Absent' }
  ],

  domesticStaff: [
    { name: 'Lakshmi Bai', type: 'Maid', flats: 'A-101, A-304', entries: 248, status: 'Active' },
    { name: 'Hari Prasad', type: 'Driver', flats: 'B-306', entries: 132, status: 'Active' },
    { name: 'Geeta Devi', type: 'Cook', flats: 'D-103', entries: 96, status: 'Active' },
    { name: 'Mohammed Yasin', type: 'Driver', flats: 'A-102', entries: 41, status: 'Inactive' }
  ],

  attendanceTrend: [
    { label: 'Mon', value: 4 }, { label: 'Tue', value: 4 }, { label: 'Wed', value: 3 },
    { label: 'Thu', value: 4 }, { label: 'Fri', value: 4 }, { label: 'Sat', value: 3 }, { label: 'Sun', value: 4 }
  ],

  agencies: [
    { name: 'Shield Security Services', service: 'Guarding', contract: 'Jan 2026 – Dec 2026', billing: 'Monthly', rating: 4 },
    { name: 'CleanCo Facility Mgmt', service: 'Housekeeping', contract: 'Apr 2025 – Mar 2027', billing: 'Quarterly', rating: 5 },
    { name: 'GreenScape Gardens', service: 'Landscaping', contract: 'Jun 2026 – May 2027', billing: 'Monthly', rating: 3 }
  ]
};
