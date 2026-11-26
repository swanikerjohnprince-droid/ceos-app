/* Leave requests, workforce reports, alerts, recruitment and archive records */

export type LeaveType = "Annual" | "Sick" | "Maternity" | "Study" | "Unpaid";
export type LeaveStatus = "Pending" | "Approved" | "Declined" | "Cancelled";

export interface LeaveRequest {
  id: string;
  employeeId: string;
  employee: string;
  initials: string;
  department: string;
  type: LeaveType;
  from: string;
  to: string;
  days: number;
  status: LeaveStatus;
  reason: string;
  submitted: string;
  approver: string;
  balance: number;
  /* The first working day back. Fixed for long absences, derived from the
     end date for shorter breaks. */
  returnToWork: string;
}

export const leaveRequests: LeaveRequest[] = [
  {
    id: "LV-2041",
    employeeId: "MM-EMP-0522",
    employee: "Naa Ashitey Koomson",
    initials: "AK",
    department: "Television",
    type: "Maternity",
    from: "2026-10-20",
    to: "2027-01-20",
    days: 93,
    status: "Approved",
    reason: "Parental leave following the birth of a second child.",
    submitted: "2026-09-02",
    approver: "Selorm Agbeko",
    balance: 120,
    returnToWork: "2027-01-21",
  },
  {
    id: "LV-2055",
    employeeId: "MM-EMP-1044",
    employee: "Priscilla Adjei",
    initials: "PA",
    department: "Radio",
    type: "Study",
    from: "2026-12-01",
    to: "2027-02-28",
    days: 90,
    status: "Approved",
    reason: "Study leave to complete the CIM certification.",
    submitted: "2026-10-18",
    approver: "Yaw Osei",
    balance: 45,
    returnToWork: "2027-03-01",
  },
  {
    id: "LV-2063",
    employeeId: "MM-EMP-1088",
    employee: "Daniel Mensimah",
    initials: "DM",
    department: "Television",
    type: "Annual",
    from: "2026-12-14",
    to: "2026-12-23",
    days: 8,
    status: "Pending",
    reason: "Family holiday and end of year break.",
    submitted: "2026-11-22",
    approver: "Selorm Agbeko",
    balance: 18,
    returnToWork: "2026-12-24",
  },
  {
    id: "LV-2064",
    employeeId: "MM-EMP-1101",
    employee: "Mawulife Kofi",
    initials: "MK",
    department: "Digital media",
    type: "Annual",
    from: "2026-12-24",
    to: "2027-01-02",
    days: 8,
    status: "Pending",
    reason: "End of year holiday with family.",
    submitted: "2026-11-23",
    approver: "Efua Naa Dankwa",
    balance: 21,
    returnToWork: "2027-01-04",
  },
  {
    id: "LV-2065",
    employeeId: "MM-EMP-1188",
    employee: "Abdul-Rahman Alhassan",
    initials: "AA",
    department: "Digital media",
    type: "Sick",
    from: "2026-11-24",
    to: "2026-11-28",
    days: 5,
    status: "Pending",
    reason: "Medical certification filed with the bureau.",
    submitted: "2026-11-24",
    approver: "Efua Naa Dankwa",
    balance: 12,
    returnToWork: "2026-11-30",
  },
  {
    id: "LV-2066",
    employeeId: "MM-EMP-0902",
    employee: "Gifty Owusu-Ansah",
    initials: "GO",
    department: "Digital media",
    type: "Annual",
    from: "2026-12-28",
    to: "2027-01-01",
    days: 5,
    status: "Pending",
    reason: "Short break over the holidays.",
    submitted: "2026-11-25",
    approver: "Kwesi Mensah",
    balance: 14,
    returnToWork: "2027-01-04",
  },
  {
    id: "LV-2032",
    employeeId: "MM-EMP-0834",
    employee: "Ibrahim Tanko",
    initials: "IT",
    department: "Newsroom",
    type: "Unpaid",
    from: "2026-11-02",
    to: "2026-11-16",
    days: 15,
    status: "Declined",
    reason: "Requested unpaid leave to travel abroad.",
    submitted: "2026-10-12",
    approver: "Efua Naa Dankwa",
    balance: 10,
    returnToWork: "2026-11-16",
  },
  {
    id: "LV-2018",
    employeeId: "MM-EMP-0603",
    employee: "Selorm Agbeko",
    initials: "SA",
    department: "Television",
    type: "Annual",
    from: "2026-08-17",
    to: "2026-08-28",
    days: 10,
    status: "Approved",
    reason: "Annual leave.",
    submitted: "2026-07-30",
    approver: "Ama Serwaa Boateng",
    balance: 24,
    returnToWork: "2026-08-31",
  },
];

export type ReportStatus = "Draft" | "In review" | "Published";

export interface WorkforceReport {
  id: string;
  title: string;
  period: string;
  author: string;
  status: ReportStatus;
  summary: string;
  sections: { heading: string; body: string }[];
  publishedOn?: string;
  readTime: string;
}

export const workforceReports: WorkforceReport[] = [
  {
    id: "RPT-2026-11",
    title: "November workforce brief",
    period: "November 2026",
    author: "Kwesi Mensah",
    status: "Published",
    summary:
      "Headcount reached 248. Two new hires joined People Operations and the Newsroom, and fourteen staff remain on leave across the group.",
    sections: [
      {
        heading: "Headcount",
        body: "The group closed the month at 248 employees, three more than October. Growth came from the Newsroom and Digital media, partly offset by one exit in Radio.",
      },
      {
        heading: "Leave and absence",
        body: "Fourteen staff are on leave, the highest month this year, driven by parental leave and study leave. No department is below the coverage floor set in the rota policy.",
      },
      {
        heading: "Recruitment",
        body: "Fourteen roles are open across the four divisions. Six candidates are at offer stage, which should close most of the Digital media and Radio vacancies before the festive period.",
      },
      {
        heading: "Attention",
        body: "Probation reviews for three employees fall due in December. Salary review recommendations for the Radio division remain outstanding.",
      },
    ],
    publishedOn: "24 Nov 2026",
    readTime: "4 min read",
  },
  {
    id: "RPT-2026-10",
    title: "Quarter three workforce review",
    period: "July to September 2026",
    author: "Kwesi Mensah",
    status: "Published",
    summary:
      "Quarter three showed steady growth in Digital media while Radio absorbed two contract ends. Turnover ran below the annual target.",
    sections: [
      {
        heading: "Growth by division",
        body: "Digital media added four employees, mostly in product and audience roles. Newsroom was flat after two internal transfers.",
      },
      {
        heading: "Turnover",
        body: "Five employees left the group during the quarter, all of them voluntary. The rolling twelve month figure of 6.1 percent sits below the 8 percent target.",
      },
      {
        heading: "Recommendations",
        body: "Bring the Radio salary recommendations forward before the budget lock, and begin a probation review cycle in November rather than December.",
      },
    ],
    publishedOn: "08 Oct 2026",
    readTime: "6 min read",
  },
  {
    id: "RPT-2026-09",
    title: "Probation and onboarding review",
    period: "September 2026",
    author: "Akosua Frimpong",
    status: "In review",
    summary:
      "A review of the twelve employees who joined in the previous twelve months and how their probation is progressing.",
    sections: [
      {
        heading: "Scope",
        body: "Twelve employees joined between October 2025 and September 2026. Nine have completed at least one probation checkpoint.",
      },
      {
        heading: "Findings",
        body: "Onboarding quality is uneven between the head office and the regional bureaus. Three bureau hires had no assigned mentor for their first ninety days.",
      },
    ],
    readTime: "3 min read",
  },
  {
    id: "RPT-2026-12",
    title: "December workforce outlook",
    period: "December 2026",
    author: "Kwesi Mensah",
    status: "Draft",
    summary:
      "A working draft covering holiday coverage, leave liability and the probation reviews falling due before the year closes.",
    sections: [
      {
        heading: "Holiday coverage",
        body: "Coverage plans are in place for all four divisions across the festive period. The Newsroom roster is the tightest, with three reporters away at the same time.",
      },
      {
        heading: "Open items",
        body: "Three probation reviews, two salary recommendations and one outstanding records correction.",
      },
    ],
    readTime: "2 min read",
  },
];

/* Departmental monthly reporting.
   HR enters or uploads a monthly summary for their division; the CEO reviews
   the status and trends. This is departmental reporting, not individual task
   surveillance, so no individual performance data is captured here. */

export type DepartmentReportStatus =
  | "Draft"
  | "Submitted"
  | "Reviewed"
  | "Returned";

export interface DepartmentReport {
  id: string;
  department: string;
  period: string;
  lead: string;
  status: DepartmentReportStatus;
  submittedOn?: string;
  reviewedOn?: string;
  reviewedBy?: string;
  objectives: string[];
  activities: string[];
  completed: string[];
  outstanding: string[];
  challenges: string[];
  supportRequired: string[];
  headcount: number;
  movement: number;
}

export const departmentReports: DepartmentReport[] = [
  {
    id: "DR-NEWS-2026-11",
    department: "Newsroom",
    period: "November 2026",
    lead: "Efua Naa Dankwa",
    status: "Submitted",
    submittedOn: "21 Nov 2026",
    objectives: [
      "Deliver eight live bulletins a week from the Accra bureau.",
      "Rebuild the field reporting roster across the three regional bureaus.",
    ],
    activities: [
      "Daily rota covering the morning and evening bulletins.",
      "Two bureau workshops on source verification.",
      "Monthly editorial review with the head of news.",
    ],
    completed: [
      "Eight bulletins delivered every week without a missed slot.",
      "Verification workshop run in Kumasi and Takoradi.",
      "Two interns converted to full contract.",
    ],
    outstanding: [
      "Takoradi bureau still awaiting a dedicated vehicle.",
      "Two candidate correspondents in screening.",
    ],
    challenges: [
      "Fuel costs for the Kumasi bureau rose sharply in the quarter.",
    ],
    supportRequired: [
      "Approval for a shared vehicle allocation for Takoradi.",
    ],
    headcount: 68,
    movement: 3,
  },
  {
    id: "DR-RAD-2026-11",
    department: "Radio",
    period: "November 2026",
    lead: "Yaw Osei",
    status: "Returned",
    submittedOn: "20 Nov 2026",
    reviewedOn: "23 Nov 2026",
    reviewedBy: "Kwesi Mensah",
    objectives: [
      "Hold the morning drive slot audience through the festive period.",
      "Complete the transmitter upgrade at the Kumasi relay.",
    ],
    activities: [
      "Drive-time programming review across all four stations.",
      "Transmitter upgrade planning with engineering.",
      "Presenter training on audience analytics.",
    ],
    completed: [
      "Audience held above the agreed benchmark in October.",
      "Relay survey completed and a supplier appointed.",
    ],
    outstanding: [
      "Transmitter upgrade still not scheduled.",
      "Salary recommendations for four staff remain outstanding.",
    ],
    challenges: [
      "The upgrade slipped because the engineering supplier had no December slot.",
    ],
    supportRequired: [
      "Written confirmation of the budget line before the month closes.",
    ],
    headcount: 54,
    movement: -2,
  },
  {
    id: "DR-TV-2026-11",
    department: "Television",
    period: "November 2026",
    lead: "Selorm Agbeko",
    status: "Reviewed",
    submittedOn: "18 Nov 2026",
    reviewedOn: "22 Nov 2026",
    reviewedBy: "Kwesi Mensah",
    objectives: [
      "Complete the studio lighting rebuild before the new season.",
      "Grow the mid-morning schedule audience by five percent.",
    ],
    activities: [
      "Lighting rebuild across studios one and two.",
      "Audience research panel for the mid-morning block.",
      "Production planning for the December season launch.",
    ],
    completed: [
      "Studio one lighting rebuild finished on schedule.",
      "Audience panel completed with 120 participants.",
    ],
    outstanding: [
      "Studio two rebuild is due to finish in the first week of December.",
      "One senior producer vacancy still open.",
    ],
    challenges: [
      "The research panel clashed with the studio rebuild schedule.",
    ],
    supportRequired: [
      "Two additional technical crew for the December launch.",
    ],
    headcount: 76,
    movement: 2,
  },
  {
    id: "DR-DIG-2026-11",
    department: "Digital media",
    period: "November 2026",
    lead: "Efua Naa Dankwa",
    status: "Draft",
    objectives: [
      "Reach one million monthly listeners on the audio product.",
      "Ship the audience analytics dashboard for advertisers.",
    ],
    activities: [
      "Weekly product experiment cycle.",
      "Advertiser analytics discovery sessions.",
      "Social publishing across the three main channels.",
    ],
    completed: [
      "Listener growth of twelve percent since September.",
      "First advertiser discovery round completed.",
    ],
    outstanding: [
      "Analytics dashboard build is behind the November plan.",
      "Offer stage for the audience analyst role is unresolved.",
    ],
    challenges: [
      "Developer time was pulled onto the sports site rebuild.",
    ],
    supportRequired: [
      "Two weeks of protected engineering time for the dashboard.",
    ],
    headcount: 50,
    movement: 4,
  },
];

export type AlertTone = "info" | "warning" | "critical" | "success";

export interface AlertItem {
  id: string;
  title: string;
  detail: string;
  tone: AlertTone;
  time: string;
  audience: ("ceo" | "hr")[];
  action?: { label: string; to: string };
}

export const alerts: AlertItem[] = [
  {
    id: "AL-01",
    title: "Three leave requests await your decision",
    detail: "Annual and sick leave from Television and Digital media.",
    tone: "warning",
    time: "2 hours ago",
    audience: ["ceo", "hr"],
    action: { label: "Review requests", to: "/leave" },
  },
  {
    id: "AL-02",
    title: "Salary recommendations overdue for Radio",
    detail: "Four employees have passed their review date without a recommendation.",
    tone: "critical",
    time: "Yesterday",
    audience: ["ceo"],
    action: { label: "Open salary intelligence", to: "/salary" },
  },
  {
    id: "AL-03",
    title: "Six candidates are at offer stage",
    detail: "Offers expire within the next seven days. Three are for Digital media roles.",
    tone: "info",
    time: "Yesterday",
    audience: ["hr"],
    action: { label: "Open recruitment", to: "/recruitment" },
  },
  {
    id: "AL-04",
    title: "Probation reviews due in December",
    detail: "Three employees reach the end of their probation period next month.",
    tone: "info",
    time: "3 days ago",
    audience: ["hr"],
  },
  {
    id: "AL-05",
    title: "Records correction filed",
    detail: "A qualification was found to be recorded incorrectly on one employee record.",
    tone: "warning",
    time: "4 days ago",
    audience: ["hr"],
    action: { label: "Open records", to: "/records" },
  },
  {
    id: "AL-06",
    title: "November workforce brief published",
    detail: "The monthly brief is available to all managers across the group.",
    tone: "success",
    time: "5 days ago",
    audience: ["ceo", "hr"],
    action: { label: "Read the brief", to: "/reports" },
  },
  {
    id: "AL-07",
    title: "Contract renewals fall due in December",
    detail:
      "Three contracts expire at the end of December. Renewal decisions are due before 8 December.",
    tone: "warning",
    time: "Yesterday",
    audience: ["hr"],
    action: { label: "Review records", to: "/records" },
  },
  {
    id: "AL-08",
    title: "Radio monthly report was returned for revision",
    detail:
      "The November Radio summary needs the budget line confirmed before it can be reviewed again.",
    tone: "warning",
    time: "2 days ago",
    audience: ["ceo", "hr"],
    action: { label: "Open reports", to: "/reports" },
  },
  {
    id: "AL-09",
    title: "Digital media monthly report is still a draft",
    detail:
      "The November Digital media summary is due on 28 November and has not been submitted yet.",
    tone: "info",
    time: "3 days ago",
    audience: ["ceo", "hr"],
    action: { label: "Open reports", to: "/reports" },
  },
];

export interface Candidate {
  id: string;
  name: string;
  initials: string;
  role: string;
  department: string;
  stage: "Applied" | "Screening" | "Interview" | "Offer" | "Hired";
  applied: string;
  source: string;
  note: string;
  /* Interview schedule and outcome. Empty until an interview is booked. */
  interview?: {
    date: string;
    time: string;
    panel: string[];
    outcome?: "Pending" | "Passed" | "Not selected";
  };
  /* Offer and appointment status. */
  offer?: {
    status: "Draft" | "Issued" | "Accepted" | "Declined" | "Withdrawn";
    issuedOn?: string;
    expiresOn?: string;
    appointmentDate?: string;
    appointmentStatus?: "Awaiting checks" | "Checks complete" | "Confirmed";
  };
  /* Onboarding checklist. Completed items are ticked once the offer is
     accepted and the checks are cleared. */
  onboarding: { task: string; done: boolean }[];
  probationEnd?: string;
  employmentConfirmed: boolean;
}

export const candidates: Candidate[] = [
  {
    id: "CN-441",
    name: "Rita Quaye",
    initials: "RQ",
    role: "Audience Analyst",
    department: "Digital media",
    stage: "Offer",
    applied: "2026-10-02",
    source: "Referral",
    note: "Strong analytics background. Offer expires 28 Nov.",
    interview: {
      date: "2026-11-12",
      time: "10:00",
      panel: ["Ama Serwaa Boateng", "Daniel Otieno"],
      outcome: "Passed",
    },
    offer: {
      status: "Issued",
      issuedOn: "2026-11-14",
      expiresOn: "2026-11-28",
      appointmentDate: "2027-01-04",
      appointmentStatus: "Awaiting checks",
    },
    onboarding: [
      { task: "Signed offer accepted", done: true },
      { task: "Right to work checked", done: true },
      { task: "Reference checks cleared", done: false },
      { task: "Payroll and benefits record opened", done: false },
    ],
    probationEnd: "2027-07-04",
    employmentConfirmed: false,
  },
  {
    id: "CN-452",
    name: "Bright Adu",
    initials: "BA",
    role: "Sport Producer",
    department: "Television",
    stage: "Offer",
    applied: "2026-10-11",
    source: "Careers site",
    note: "Two years at a sports network. Offer expires 30 Nov.",
    interview: {
      date: "2026-11-10",
      time: "14:30",
      panel: ["Selorm Agbeko", "Naa Ashitey Koomson"],
      outcome: "Passed",
    },
    offer: {
      status: "Accepted",
      issuedOn: "2026-11-13",
      expiresOn: "2026-11-30",
      appointmentDate: "2026-12-01",
      appointmentStatus: "Confirmed",
    },
    onboarding: [
      { task: "Signed offer accepted", done: true },
      { task: "Right to work checked", done: true },
      { task: "Reference checks cleared", done: true },
      { task: "Payroll and benefits record opened", done: true },
    ],
    probationEnd: "2027-06-01",
    employmentConfirmed: true,
  },
  {
    id: "CN-458",
    name: "Lydia Bonsu",
    initials: "LB",
    role: "Radio Presenter",
    department: "Radio",
    stage: "Interview",
    applied: "2026-10-19",
    source: "Careers site",
    note: "Panel interview booked for 27 Nov.",
    interview: {
      date: "2026-11-27",
      time: "09:30",
      panel: ["Yaw Osei", "Priscilla Adjei"],
      outcome: "Pending",
    },
    offer: {
      status: "Draft",
    },
    onboarding: [
      { task: "Signed offer accepted", done: false },
      { task: "Right to work checked", done: false },
      { task: "Reference checks cleared", done: false },
      { task: "Payroll and benefits record opened", done: false },
    ],
    employmentConfirmed: false,
  },
  {
    id: "CN-461",
    name: "Nana Kwesi Asante",
    initials: "NA",
    role: "Video Editor",
    department: "Digital media",
    stage: "Interview",
    applied: "2026-10-24",
    source: "Portfolio review",
    note: "Portfolio strong on short form news edits.",
    interview: {
      date: "2026-11-25",
      time: "11:00",
      panel: ["Kwesi Mensah"],
      outcome: "Pending",
    },
    offer: {
      status: "Draft",
    },
    onboarding: [
      { task: "Signed offer accepted", done: false },
      { task: "Right to work checked", done: false },
      { task: "Reference checks cleared", done: false },
      { task: "Payroll and benefits record opened", done: false },
    ],
    employmentConfirmed: false,
  },
  {
    id: "CN-466",
    name: "Felicia Ansah",
    initials: "FA",
    role: "Compliance Officer",
    department: "Television",
    stage: "Screening",
    applied: "2026-11-02",
    source: "Referral",
    note: "Regulatory affairs experience confirmed.",
    onboarding: [
      { task: "Signed offer accepted", done: false },
      { task: "Right to work checked", done: false },
      { task: "Reference checks cleared", done: false },
      { task: "Payroll and benefits record opened", done: false },
    ],
    employmentConfirmed: false,
  },
  {
    id: "CN-470",
    name: "Ernest Boateng",
    initials: "EB",
    role: "Studio Technician",
    department: "Television",
    stage: "Screening",
    applied: "2026-11-06",
    source: "Careers site",
    note: "Technical test scheduled for 28 Nov.",
    onboarding: [
      { task: "Signed offer accepted", done: false },
      { task: "Right to work checked", done: false },
      { task: "Reference checks cleared", done: false },
      { task: "Payroll and benefits record opened", done: false },
    ],
    employmentConfirmed: false,
  },
  {
    id: "CN-475",
    name: "Hawa Osman",
    initials: "HO",
    role: "HR Intern",
    department: "Digital media",
    stage: "Applied",
    applied: "2026-11-14",
    source: "Careers site",
    note: "Final year student, available from January.",
    onboarding: [
      { task: "Signed offer accepted", done: false },
      { task: "Right to work checked", done: false },
      { task: "Reference checks cleared", done: false },
      { task: "Payroll and benefits record opened", done: false },
    ],
    employmentConfirmed: false,
  },
  {
    id: "CN-479",
    name: "Peter Nkrumah",
    initials: "PN",
    role: "Correspondent",
    department: "Newsroom",
    stage: "Applied",
    applied: "2026-11-20",
    source: "Careers site",
    note: "Writes in English and Twi. Review next week.",
    onboarding: [
      { task: "Signed offer accepted", done: false },
      { task: "Right to work checked", done: false },
      { task: "Reference checks cleared", done: false },
      { task: "Payroll and benefits record opened", done: false },
    ],
    employmentConfirmed: false,
  },
];

export interface ArchiveRecord {
  id: string;
  employee: string;
  initials: string;
  department: string;
  lastRole: string;
  left: string;
  reason: string;
  documents: string[];
  retainedUntil: string;
  /* Exit details. The exit interview note and the reason for leaving are
     restricted to People Operations and the legal officer. */
  exitInterview?: {
    conductedBy: string;
    date: string;
    summary: string;
  };
  retentionPolicy: string;
  eligibleForDeletion: boolean;
}

export const archiveRecords: ArchiveRecord[] = [
  {
    id: "MM-EMP-1210",
    employee: "Vivian Addo",
    initials: "VA",
    department: "Radio",
    lastRole: "Monitor and Standards Officer",
    left: "2022-09-30",
    reason: "Resigned",
    documents: ["Exit report", "Final settlement"],
    retainedUntil: "2029-09-30",
    exitInterview: {
      conductedBy: "Esther Abla Adjaye",
      date: "2022-09-30",
      summary:
        "Left after eleven years in Radio. Sightings were on reporting and verification standards.",
    },
    retentionPolicy:
      "Seven years from the exit date, then reviewed by the legal officer.",
    eligibleForDeletion: false,
  },
  {
    id: "MM-EMP-1244",
    employee: "Joseph Nana Kofi",
    initials: "JN",
    department: "Television",
    lastRole: "Producer, Current Affairs",
    left: "2023-09-08",
    reason: "Contract ended",
    documents: ["Exit report"],
    retainedUntil: "2030-09-08",
    exitInterview: {
      conductedBy: "Esther Abla Adjaye",
      date: "2023-09-08",
      summary:
        "Fixed-term contract completed. Requested a reference for overseas work.",
    },
    retentionPolicy:
      "Seven years from the exit date, then reviewed by the legal officer.",
    eligibleForDeletion: false,
  },
  {
    id: "MM-EMP-0907",
    employee: "Grace Opoku",
    initials: "GO",
    department: "Newsroom",
    lastRole: "Sub editor",
    left: "2024-04-19",
    reason: "Resigned",
    documents: ["Exit report", "Reference letter"],
    retainedUntil: "2031-04-19",
    exitInterview: {
      conductedBy: "Esther Abla Adjaye",
      date: "2024-04-19",
      summary:
        "Resigned to take a post outside broadcasting. Editorially sound handover.",
    },
    retentionPolicy:
      "Seven years from the exit date, then reviewed by the legal officer.",
    eligibleForDeletion: false,
  },
  {
    id: "MM-EMP-0762",
    employee: "Michael Owusu",
    initials: "MO",
    department: "Television",
    lastRole: "Lighting Technician",
    left: "2025-01-10",
    reason: "Retired",
    documents: ["Exit report", "Service letter"],
    retainedUntil: "2032-01-10",
    exitInterview: {
      conductedBy: "Esther Abla Adjaye",
      date: "2025-01-10",
      summary:
        "Retired after twenty two years in the television workshop.",
    },
    retentionPolicy:
      "Seven years from the exit date, then reviewed by the legal officer.",
    eligibleForDeletion: false,
  },
];

/* Audit trail for restricted records and exports */

export interface AuditEvent {
  id: string;
  actor: string;
  initials: string;
  action: string;
  target: string;
  when: string;
  outcome: "Granted" | "Denied" | "Logged";
}

export const auditLog: AuditEvent[] = [
  {
    id: "AU-901",
    actor: "Ama Serwaa Boateng",
    initials: "AB",
    action: "Requested salary visibility for the Radio division",
    target: "4 employee records",
    when: "22 Nov 2026, 09:14",
    outcome: "Logged",
  },
  {
    id: "AU-902",
    actor: "Kwesi Mensah",
    initials: "KM",
    action: "Viewed salary record",
    target: "MM-EMP-0207",
    when: "21 Nov 2026, 16:02",
    outcome: "Granted",
  },
  {
    id: "AU-903",
    actor: "Ama Serwaa Boateng",
    initials: "AB",
    action: "Attempted to export the employee register",
    target: "248 records",
    when: "20 Nov 2026, 11:38",
    outcome: "Denied",
  },
  {
    id: "AU-904",
    actor: "Esther Abla Adjaye",
    initials: "EA",
    action: "Reviewed the data protection register",
    target: "Employee personal data",
    when: "18 Nov 2026, 14:47",
    outcome: "Logged",
  },
];

export const leaveBalances = {
  pending: 4,
  approvedThisMonth: 11,
  declinedThisMonth: 2,
  onLeaveNow: 14,
};
