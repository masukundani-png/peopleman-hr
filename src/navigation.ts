import {
  Users, LayoutDashboard, CalendarDays, Clock3, FolderLock, BriefcaseBusiness,
  ChartNoAxesCombined, Settings, ScrollText,
} from 'lucide-react'

export const navigation = [
  { label: 'Dashboard', path: '/', icon: LayoutDashboard, description: '' },
  { label: 'Employees', path: '/employees', icon: Users, description: 'Employee directory, personal and employment profiles, contracts, reporting lines and employment history.' },
  { label: 'Leave management', path: '/leave', icon: CalendarDays, description: 'Configurable leave policies, employee balances, leave applications, approvals and leave calendar.' },
  { label: 'Attendance', path: '/attendance', icon: Clock3, description: 'Clock-in and clock-out, timesheets, manager verification and attendance summaries.' },
  { label: 'Documents', path: '/documents', icon: FolderLock, description: 'Secure employee document records, contract files, expiry dates and access controls.' },
  { label: 'Recruitment', path: '/recruitment', icon: BriefcaseBusiness, description: 'Vacancies, candidate records, CVs, interview stages and hiring decisions.' },
  { label: 'Performance', path: '/performance', icon: ChartNoAxesCombined, description: 'Performance cycles, objectives, self-assessments, manager feedback and review history.' },
  { label: 'Reports', path: '/reports', icon: ChartNoAxesCombined, description: 'Headcount, leave utilisation, attendance, recruitment and workforce reporting.' },
  { label: 'Audit log', path: '/audit', icon: ScrollText, description: 'Append-only history of approvals, record changes and balance adjustments.' },
  { label: 'Settings', path: '/settings', icon: Settings, description: 'Organisation profile, users, roles, permissions, leave policies and subscription settings.' },
]
