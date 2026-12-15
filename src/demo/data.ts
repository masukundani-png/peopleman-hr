import { brand } from '../brand'
import { generateOrgEmail } from '../lib/email'

// Fictional demo data. Shown only in demo/preview mode; never mixed with live data.
export type Employee = {
  id: string; name: string; title: string; department: string; location: string
  startDate: string; status: 'Active' | 'On leave' | 'Probation'; email: string
}
export type LeaveRequest = {
  id: string; employeeId: string; type: 'Annual' | 'Sick' | 'Family responsibility' | 'Study'
  startOffset: number; days: number; status: 'Pending' | 'Approved' | 'Declined'; note: string
}

export const departments = ['Operations', 'Finance', 'Sales', 'Engineering', 'People & Culture', 'Customer Success'] as const

const raw: [string, string, string, string, string, Employee['status']][] = [
  ['Thandi Mokoena', 'Head of Operations', 'Operations', 'Johannesburg', '2019-03-04', 'Active'],
  ['Sipho Dlamini', 'Logistics Coordinator', 'Operations', 'Durban', '2021-07-12', 'Active'],
  ['Naledi Khumalo', 'Operations Analyst', 'Operations', 'Johannesburg', '2023-02-01', 'Active'],
  ['Bongani Nkosi', 'Depot Supervisor', 'Operations', 'Mbabane', '2020-10-19', 'On leave'],
  ['Lerato Molefe', 'Finance Manager', 'Finance', 'Johannesburg', '2018-05-14', 'Active'],
  ['Pieter van der Merwe', 'Senior Accountant', 'Finance', 'Cape Town', '2020-01-20', 'Active'],
  ['Ayesha Patel', 'Payroll Specialist', 'Finance', 'Johannesburg', '2022-08-08', 'Active'],
  ['Mandla Zwane', 'Credit Controller', 'Finance', 'Mbabane', '2024-09-02', 'Probation'],
  ['Zanele Ndlovu', 'Sales Director', 'Sales', 'Johannesburg', '2017-11-06', 'Active'],
  ['Kagiso Sithole', 'Account Executive', 'Sales', 'Cape Town', '2021-04-26', 'Active'],
  ['Fatima Jacobs', 'Account Executive', 'Sales', 'Durban', '2022-06-13', 'On leave'],
  ['Themba Mahlangu', 'Business Development Rep', 'Sales', 'Johannesburg', '2024-10-14', 'Probation'],
  ['Refilwe Mashaba', 'Engineering Lead', 'Engineering', 'Johannesburg', '2019-09-23', 'Active'],
  ['Nomsa Dube', 'Full-stack Developer', 'Engineering', 'Cape Town', '2021-02-15', 'Active'],
  ['Jabu Simelane', 'Data Engineer', 'Engineering', 'Mbabane', '2022-03-07', 'Active'],
  ['Lwazi Cele', 'QA Analyst', 'Engineering', 'Durban', '2023-05-29', 'Active'],
  ['Karabo Tshabalala', 'DevOps Engineer', 'Engineering', 'Johannesburg', '2024-08-19', 'Probation'],
  ['Dineo Radebe', 'HR Business Partner', 'People & Culture', 'Johannesburg', '2020-06-01', 'Active'],
  ['Sibusiso Maseko', 'Talent Acquisition Partner', 'People & Culture', 'Mbabane', '2022-11-21', 'Active'],
  ['Annelie Botha', 'Learning & Development Lead', 'People & Culture', 'Cape Town', '2021-09-06', 'Active'],
  ['Palesa Mthembu', 'Customer Success Manager', 'Customer Success', 'Johannesburg', '2020-08-17', 'Active'],
  ['Tshepo Mabaso', 'Support Specialist', 'Customer Success', 'Durban', '2023-01-23', 'Active'],
  ['Nandi Hlatshwayo', 'Support Specialist', 'Customer Success', 'Mbabane', '2023-07-10', 'On leave'],
  ['Wandile Gumede', 'Onboarding Specialist', 'Customer Success', 'Cape Town', '2024-06-03', 'Active'],
]

export const locations = ['Johannesburg', 'Cape Town', 'Durban', 'Mbabane'] as const

const usedEmails: string[] = []
// Mutable on purpose: createEmployee() adds to this list for the demo (resets on refresh).
export const employees: Employee[] = raw.map(([name, title, department, location, startDate, status], i) => {
  const [first, ...rest] = name.split(' ')
  const email = generateOrgEmail(first, rest.join(' '), brand.emailDomain, usedEmails)
  usedEmails.push(email)
  return { id: `E${String(i + 1).padStart(3, '0')}`, name, title, department, location, startDate, status, email }
})

export type NewEmployee = { first: string; last: string; title: string; department: string; location: string; startDate: string }
/** Demo-only: appends an employee and auto-creates a unique organisational email. */
export function createEmployee(input: NewEmployee): Employee {
  const email = generateOrgEmail(input.first, input.last, brand.emailDomain, employees.map(e => e.email))
  const emp: Employee = {
    id: `E${String(employees.length + 1).padStart(3, '0')}`, name: `${input.first.trim()} ${input.last.trim()}`,
    title: input.title.trim(), department: input.department, location: input.location, startDate: input.startDate, status: 'Probation', email,
  }
  employees.push(emp)
  return emp
}

// Offsets are in days from today so the demo always looks current.
export const leaveRequests: LeaveRequest[] = [
  { id: 'L001', employeeId: 'E004', type: 'Annual', startOffset: -2, days: 7, status: 'Approved', note: 'Family trip to Hlane' },
  { id: 'L002', employeeId: 'E011', type: 'Sick', startOffset: -1, days: 3, status: 'Approved', note: 'Medical certificate on file' },
  { id: 'L003', employeeId: 'E023', type: 'Family responsibility', startOffset: 0, days: 2, status: 'Approved', note: '' },
  { id: 'L004', employeeId: 'E002', type: 'Annual', startOffset: 6, days: 5, status: 'Pending', note: 'December holiday' },
  { id: 'L005', employeeId: 'E014', type: 'Annual', startOffset: 10, days: 10, status: 'Pending', note: 'Year-end break' },
  { id: 'L006', employeeId: 'E019', type: 'Study', startOffset: 14, days: 3, status: 'Pending', note: 'Exam preparation' },
  { id: 'L007', employeeId: 'E007', type: 'Annual', startOffset: 20, days: 4, status: 'Pending', note: '' },
  { id: 'L008', employeeId: 'E009', type: 'Annual', startOffset: -30, days: 5, status: 'Declined', note: 'Clashed with quarter-end close' },
  { id: 'L009', employeeId: 'E016', type: 'Sick', startOffset: -12, days: 1, status: 'Approved', note: '' },
]

export const activity = [
  'Karabo Tshabalala completed probation review',
  'Leave request L005 submitted by Nomsa Dube',
  'Themba Mahlangu joined Sales (Johannesburg)',
  'Payroll cut-off confirmed for the month-end run',
  'Contract renewal due: Mandla Zwane (probation ends soon)',
]

export function addDays(offset: number, from = new Date()): Date {
  const d = new Date(from); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + offset); return d
}
export const fmtDate = (d: Date | string) =>
  new Intl.DateTimeFormat('en-ZA', { day: '2-digit', month: 'short', year: 'numeric' }).format(typeof d === 'string' ? new Date(d) : d)
export const employeeById = (id: string) => employees.find(e => e.id === id)

// ---- Recruitment (fictional) ----
export const stages = ['Applied', 'Screening', 'Interview', 'Offer'] as const
export type Stage = typeof stages[number]
export type Vacancy = { id: string; title: string; department: string; location: string; openedOffset: number; status: 'Open' | 'On hold' | 'Filled' }
export type Candidate = { id: string; name: string; vacancyId: string; stage: Stage; source: string; rating: number; appliedOffset: number }

export const vacancies: Vacancy[] = [
  { id: 'V01', title: 'Senior Full-stack Developer', department: 'Engineering', location: 'Johannesburg', openedOffset: -21, status: 'Open' },
  { id: 'V02', title: 'Payroll Administrator', department: 'Finance', location: 'Cape Town', openedOffset: -14, status: 'Open' },
  { id: 'V03', title: 'Account Executive', department: 'Sales', location: 'Durban', openedOffset: -30, status: 'Open' },
  { id: 'V04', title: 'Customer Support Lead', department: 'Customer Success', location: 'Mbabane', openedOffset: -9, status: 'Open' },
  { id: 'V05', title: 'Operations Analyst', department: 'Operations', location: 'Johannesburg', openedOffset: -45, status: 'On hold' },
  { id: 'V06', title: 'HR Generalist', department: 'People & Culture', location: 'Johannesburg', openedOffset: -60, status: 'Filled' },
]

const cand: [string, string, Stage, string, number, number][] = [
  ['Mpho Sebola', 'V01', 'Interview', 'LinkedIn', 5, -12],
  ['Chloe Naidoo', 'V01', 'Screening', 'Referral', 4, -8],
  ['Andile Mkhize', 'V01', 'Applied', 'Careers site', 3, -2],
  ['Ruan Steyn', 'V01', 'Offer', 'LinkedIn', 5, -19],
  ['Busisiwe Zulu', 'V02', 'Interview', 'PNet', 4, -10],
  ['Imran Sayed', 'V02', 'Screening', 'Careers site', 3, -6],
  ['Lindiwe Shabangu', 'V02', 'Applied', 'PNet', 3, -1],
  ['Gareth Williams', 'V03', 'Interview', 'Referral', 4, -20],
  ['Nokuthula Vilakazi', 'V03', 'Offer', 'LinkedIn', 5, -26],
  ['Sizwe Mthethwa', 'V03', 'Screening', 'Careers site', 3, -7],
  ['Tumelo Phiri', 'V04', 'Applied', 'Careers site', 3, -3],
  ['Zodwa Magagula', 'V04', 'Screening', 'Referral', 4, -5],
  ['Yusuf Moosa', 'V04', 'Interview', 'LinkedIn', 4, -7],
  ['Hlengiwe Dladla', 'V05', 'Screening', 'PNet', 3, -30],
]
export const candidates: Candidate[] = cand.map(([name, vacancyId, stage, source, rating, appliedOffset], i) => ({
  id: `C${String(i + 1).padStart(3, '0')}`, name, vacancyId, stage, source, rating, appliedOffset,
}))

// ---- Performance (fictional) ----
export const reviewCycle = { name: 'H2 2026 review cycle', dueOffset: 21 }
export type ReviewStage = 'Self-assessment' | 'Manager review' | 'Completed'
export type Review = { employeeId: string; stage: ReviewStage; rating: number | null }
// Deterministic spread so the demo is stable: ids cycle through stages.
export const reviews: Review[] = employees.map((e, i) => {
  const stage: ReviewStage = i % 3 === 0 ? 'Completed' : i % 3 === 1 ? 'Manager review' : 'Self-assessment'
  return { employeeId: e.id, stage, rating: stage === 'Completed' ? [4, 5, 3, 4, 4, 5, 3, 4][(i / 3) | 0] : null }
})
export type Goal = { id: string; employeeId: string; title: string; progress: number; dueOffset: number; status: 'On track' | 'At risk' | 'Complete' }
export const goals: Goal[] = [
  { id: 'G01', employeeId: 'E013', title: 'Ship the multi-tenant billing module', progress: 65, dueOffset: 40, status: 'On track' },
  { id: 'G02', employeeId: 'E014', title: 'Raise unit-test coverage to 80%', progress: 45, dueOffset: 25, status: 'At risk' },
  { id: 'G03', employeeId: 'E005', title: 'Close month-end in 5 working days', progress: 100, dueOffset: -5, status: 'Complete' },
  { id: 'G04', employeeId: 'E009', title: 'Grow enterprise pipeline by 25%', progress: 58, dueOffset: 60, status: 'On track' },
  { id: 'G05', employeeId: 'E021', title: 'Reduce average ticket resolution to under 4 hours', progress: 72, dueOffset: 30, status: 'On track' },
  { id: 'G06', employeeId: 'E018', title: 'Launch graduate onboarding programme', progress: 30, dueOffset: 20, status: 'At risk' },
  { id: 'G07', employeeId: 'E001', title: 'Cut depot stock-outs by 15%', progress: 80, dueOffset: 45, status: 'On track' },
  { id: 'G08', employeeId: 'E020', title: 'Complete leadership short course', progress: 100, dueOffset: -12, status: 'Complete' },
  { id: 'G09', employeeId: 'E015', title: 'Migrate reporting to the data warehouse', progress: 52, dueOffset: 35, status: 'On track' },
]

// ---- Department managers (for the "View as" switcher) ----
export const departmentManagers: Record<string, string> = {
  Operations: 'E001', Finance: 'E005', Sales: 'E009', Engineering: 'E013', 'People & Culture': 'E018', 'Customer Success': 'E021',
}
