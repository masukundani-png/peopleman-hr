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

export const employees: Employee[] = raw.map(([name, title, department, location, startDate, status], i) => ({
  id: `E${String(i + 1).padStart(3, '0')}`, name, title, department, location, startDate, status,
  email: name.toLowerCase().replace(/[^a-z ]/g, '').replace(/ /g, '.') + '@kme.example',
}))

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
