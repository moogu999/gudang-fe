import type { EmployeeTypeKey } from '@/constants/employeeTypes'

export type EmploymentStatus = 'Kontrak' | 'Tetap' | 'Freelance'

export interface EmployeeType {
  id: number
  name: string
  description?: string
  /** Set on the types the application's rules rely on; absent for a user-defined type. */
  systemKey?: EmployeeTypeKey | null
}

export interface EmployeeLite {
  id: number
  name: string
  nip: string | null
}

export interface Employee {
  id: number
  nip: string | null
  employeeTypeId: number
  employeeType?: EmployeeType
  // Identitas
  name: string
  nickname?: string
  ktpNumber?: string
  phoneNumber?: string
  email?: string
  birthDate?: string
  address?: string
  photoUrl?: string
  // Pekerjaan
  companyId?: number
  company?: { id: number; name: string }
  branchId?: number
  branch?: { id: number; name: string }
  departmentId?: number
  department?: { id: number; name: string }
  divisionId?: number
  division?: { id: number; name: string }
  salesOrganizationId?: number
  salesOrganization?: { id: number; name: string }
  joinDate?: string
  employmentStatus?: EmploymentStatus
  supervisorId?: number
  supervisor?: EmployeeLite
  isActive: boolean
  // Akses sistem
  accessNcommand: boolean
  accessNforce: boolean
  exemptDepotCheckIn?: boolean
  isDraft: boolean
  hasUserAccount: boolean
  createdAt: string
  updatedAt?: string
}

/** The web login an employee save created; the password is shown this once. */
export interface NCommandGrant {
  email: string
  password: string
}

/** What an employee save provisioned for the admin to hand over. Every field may be absent. */
export interface EmployeeAccessResult {
  ncommand?: NCommandGrant
  nforceCodeIssued?: boolean
}

export type EmployeeSaveResult = Employee & { access?: EmployeeAccessResult }

export interface CreateEmployeeDto {
  employeeTypeId: number
  name: string
  nip?: string
  nickname?: string
  ktpNumber?: string
  phoneNumber?: string
  email?: string
  birthDate?: string
  address?: string
  companyId?: number
  branchId?: number
  departmentId?: number
  divisionId?: number
  salesOrganizationId?: number
  joinDate?: string
  employmentStatus?: EmploymentStatus
  supervisorId?: number
  isActive?: boolean
  accessNcommand?: boolean
  accessNforce?: boolean
  exemptDepotCheckIn?: boolean
  isDraft: boolean
}

export interface UpdateEmployeeDto extends Partial<Omit<CreateEmployeeDto, 'isDraft'>> {
  isDraft?: boolean
}

export interface EmployeeSummary {
  active: number
  inactive: number
  draft: number
}
