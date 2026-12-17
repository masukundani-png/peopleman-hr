import { publish, type HrShare } from '../lib/kmeSuite'
import { departments, employees, leaveRequests, vacancies } from './data'

// Fictional average monthly cost per employee by department (demo estimate, USD equivalent).
const AVG_MONTHLY_COST: Record<string, number> = {
  Operations: 5200, Finance: 6800, Sales: 7400, Engineering: 9800, 'People & Culture': 6200, 'Customer Success': 4900,
}
const LEADS: Record<string, string> = {
  Operations: 'Thandi Mokoena', Finance: 'Lerato Molefe', Sales: 'Zanele Ndlovu', Engineering: 'Refilwe Mashaba',
  'People & Culture': 'Dineo Radebe', 'Customer Success': 'Palesa Mthembu',
}

/** Publishes headcount, payroll estimate and open vacancies so KME BI can use them (demo data only). */
export function shareHr(): void {
  const open = vacancies.filter(v => v.status === 'Open')
  const share: HrShare = {
    departments: departments.map(d => {
      const staff = employees.filter(e => e.department === d)
      return {
        department: d,
        headcount: staff.length,
        onLeave: staff.filter(e => e.status === 'On leave').length,
        openRequisitions: open.filter(v => v.department === d).length,
        monthlyPayroll: staff.length * (AVG_MONTHLY_COST[d] ?? 5500),
        lead: LEADS[d] ?? 'Department lead',
      }
    }),
    requisitions: open.map(v => ({ id: v.id, role: v.title, department: v.department, daysOpen: Math.abs(v.openedOffset) })),
    pendingLeave: leaveRequests.filter(l => l.status === 'Pending').length,
  }
  publish('hr', share, 'KME HR')
}
