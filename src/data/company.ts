/* Fictional sample records for the prototype stage, as the guide requires.
   Company: Meridian Media Group, Accra. */

export type Department =
  | "Newsroom"
  | "Radio"
  | "Television"
  | "Digital media";

export type EmploymentStatus =
  | "Active"
  | "On leave"
  | "On probation"
  | "Former";

export interface Employee {
  id: string;
  name: string;
  initials: string;
  title: string;
  department: Department;
  location: string;
  status: EmploymentStatus;
  email: string;
  phone: string;
  joined: string;
  serviceLength: string;
  education: string;
  qualification: string;
  jobDescription: string;
  manager: string;
  recordOwner: string;
  lastUpdated: string;
  salaryVisible: boolean;
  salary?: SalaryRecord;
  history: HistoryEvent[];
  documents: string[];
}

export interface SalaryRecord {
  base: number;
  allowances: { label: string; amount: number }[];
  effectiveDate: string;
  approvals: { by: string; on: string; note: string }[];
  changes: { date: string; from: number; to: number; reason: string }[];
}

export interface HistoryEvent {
  date: string;
  type:
    | "Joined"
    | "Promotion"
    | "Transfer"
    | "Review"
    | "Training"
    | "Salary"
    | "Leave"
    | "Exit";
  title: string;
  detail: string;
  by?: string;
}

export const departments: Department[] = [
  "Newsroom",
  "Radio",
  "Television",
  "Digital media",
];

export const departmentColor: Record<Department, string> = {
  Newsroom: "var(--chart-1)",
  Radio: "var(--chart-2)",
  Television: "var(--chart-3)",
  "Digital media": "var(--chart-4)",
};

/* Organisation wide totals shown on the dashboards, from the prototype guide */
export const totals = {
  total: 248,
  active: 216,
  onLeave: 14,
  former: 32,
};

export const departmentDistribution: {
  name: Department;
  headcount: number;
  openRoles: number;
}[] = [
  { name: "Newsroom", headcount: 92, openRoles: 4 },
  { name: "Radio", headcount: 58, openRoles: 2 },
  { name: "Television", headcount: 63, openRoles: 5 },
  { name: "Digital media", headcount: 35, openRoles: 3 },
];

export const headcountTrend = [
  { month: "Dec", value: 231 },
  { month: "Jan", value: 234 },
  { month: "Feb", value: 236 },
  { month: "Mar", value: 238 },
  { month: "Apr", value: 239 },
  { month: "May", value: 241 },
  { month: "Jun", value: 242 },
  { month: "Jul", value: 244 },
  { month: "Aug", value: 244 },
  { month: "Sep", value: 246 },
  { month: "Oct", value: 247 },
  { month: "Nov", value: 248 },
];

export const offices = [
  {
    id: "accra-head",
    name: "Head office",
    area: "Osu, Accra",
    x: 44,
    y: 52,
    department: "Shared",
    staff: 118,
    type: "Office",
  },
  {
    id: "accra-newsroom",
    name: "Newsroom studio",
    area: "Kokorlemle, Accra",
    x: 38,
    y: 41,
    department: "Newsroom",
    staff: 74,
    type: "Studio",
  },
  {
    id: "accra-radio",
    name: "Radio house",
    area: "Labone, Accra",
    x: 26,
    y: 47,
    department: "Radio",
    staff: 46,
    type: "Broadcast",
  },
  {
    id: "accra-tv",
    name: "Television studios",
    area: "Airport Residential, Accra",
    x: 55,
    y: 38,
    department: "Television",
    staff: 51,
    type: "Studio",
  },
  {
    id: "kumasi",
    name: "Kumasi bureau",
    area: "Asokwa, Kumasi",
    x: 31,
    y: 78,
    department: "Digital media",
    staff: 22,
    type: "Bureau",
  },
  {
    id: "takoradi",
    name: "Takoradi bureau",
    area: "Takoradi, Western",
    x: 8,
    y: 62,
    department: "Radio",
    staff: 14,
    type: "Field",
  },
  {
    id: "cape-coast",
    name: "Cape Coast bureau",
    area: "Cape Coast, Central",
    x: 62,
    y: 86,
    department: "Newsroom",
    staff: 11,
    type: "Field",
  },
];
