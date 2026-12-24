import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import PrimeVue from 'primevue/config'
import ToggleSwitch from 'primevue/toggleswitch'
import InputText from 'primevue/inputtext'
import EmployeeDetailView from './EmployeeDetailView.vue'
import { ApiError } from '@/types/api.type'
import type { Employee, EmployeeSaveResult, EmployeeType } from '@/types/employee.type'

vi.mock('vue-i18n', () => ({
  useI18n: () => ({
    t: (key: string, params?: Record<string, unknown>) =>
      params ? `${key} ${JSON.stringify(params)}` : key,
  }),
}))

const replace = vi.fn()
vi.mock('vue-router', () => ({
  useRouter: () => ({ replace, push: vi.fn(), back: vi.fn() }),
  onBeforeRouteLeave: vi.fn(),
}))
const toastAdd = vi.fn()
vi.mock('primevue/usetoast', () => ({ useToast: () => ({ add: (...a: unknown[]) => toastAdd(...a) }) }))
vi.mock('primevue/useconfirm', () => ({ useConfirm: () => ({ require: vi.fn() }) }))

// The constants barrel pulls in the real i18n instance.
vi.mock('@/constants', () => ({
  PERMISSIONS: {
    USER_WRITE: 2,
    AUDIT_TRAIL_READ: 36,
    DEVICE_BINDING_READ: 135,
    DEVICE_BINDING_WRITE: 136,
    ROUTE_READ: 170,
  },
  HttpStatus: { CONFLICT: 409 },
  ToastLife: { TWO_SECONDS: 2000, FIVE_SECONDS: 5000 },
}))

let permissions: number[] = []
vi.mock('@/composables', () => ({
  usePermissions: () => ({ hasPermission: (id: number) => permissions.includes(id) }),
}))

const create = vi.fn()
const update = vi.fn()
const get = vi.fn()
const listTypes = vi.fn()
vi.mock('@/services', () => ({
  EmployeesService: {
    create: (...a: unknown[]) => create(...a),
    update: (...a: unknown[]) => update(...a),
    get: (...a: unknown[]) => get(...a),
    list: vi.fn(),
    toListQuery: vi.fn(() => ''),
  },
  EmployeeTypesService: { list: (...a: unknown[]) => listTypes(...a) },
  BranchesService: { list: vi.fn() },
  CompaniesService: { list: vi.fn() },
  DepartmentsService: { list: vi.fn() },
  DivisionsService: { list: vi.fn() },
  SalesOrganizationsService: { list: vi.fn() },
}))

const NCommandDialogStub = {
  name: 'NCommandCredentialsDialog',
  props: ['grant', 'toastGroup'],
  emits: ['close'],
  template: '<div data-testid="ncommand-dialog" />',
}
const ActivationDialogStub = {
  name: 'ActivationCodeDialog',
  props: ['employee', 'toastGroup'],
  emits: ['close'],
  template: '<div data-testid="activation-dialog" />',
}

const stubs = {
  // A real form input, so the picked ids reach the resolver as they do in the app.
  InfiniteSelect: InputText,
  FileUpload: { template: '<div />', methods: { flushPending: () => Promise.resolve() } },
  EmployeeRoutesCard: { template: '<div />' },
  NCommandCredentialsDialog: NCommandDialogStub,
  ActivationCodeDialog: ActivationDialogStub,
}

const USER_WRITE = 2
const DEVICE_BINDING_WRITE = 136

const TYPES: EmployeeType[] = [
  { id: 1, name: 'Salesman', systemKey: 'salesman' },
  { id: 2, name: 'Driver', systemKey: 'driver' },
  { id: 3, name: 'Finance', systemKey: null },
]

function employee(overrides: Partial<Employee> = {}): Employee {
  return {
    id: 9,
    nip: 'N-9',
    employeeTypeId: 1,
    name: 'Budi',
    ktpNumber: '1234567890123456',
    phoneNumber: '0812',
    email: '',
    companyId: 1,
    branchId: 1,
    departmentId: 1,
    divisionId: 1,
    salesOrganizationId: 1,
    isActive: true,
    accessNcommand: false,
    accessNforce: false,
    exemptDepotCheckIn: false,
    isDraft: false,
    hasUserAccount: false,
    createdAt: '2026-12-01T00:00:00Z',
    ...overrides,
  }
}

async function mountView(emp: Employee | null = employee()) {
  if (emp) get.mockResolvedValue(emp)
  const w = mount(EmployeeDetailView, {
    props: emp ? { mode: 'view', id: emp.id } : { mode: 'add' },
    global: {
      plugins: [PrimeVue],
      stubs,
      directives: { tooltip: {} },
    },
  })
  await flushPromises()
  return w
}

const toggle = (w: VueWrapper, id: string) =>
  w.findAllComponents(ToggleSwitch).find((c) => c.attributes('id') === id)

const typeCard = (w: VueWrapper, name: string) =>
  w.findAll('button').find((b) => b.text() === name)!

async function setToggle(w: VueWrapper, id: string, value: boolean) {
  const input = toggle(w, id)!.find('input')
  ;(input.element as HTMLInputElement).checked = value
  await input.trigger('change')
  await flushPromises()
}

async function setEmail(w: VueWrapper, value: string) {
  await w.find('input#email').setValue(value)
  await flushPromises()
}

async function submit(w: VueWrapper) {
  await w.find('form').trigger('submit')
  await flushPromises()
}

describe('EmployeeDetailView system access', () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    permissions = [USER_WRITE, DEVICE_BINDING_WRITE]
    create.mockReset()
    update.mockReset()
    get.mockReset()
    replace.mockReset()
    listTypes.mockResolvedValue({ data: TYPES, meta: { total: 3, limit: 50, offset: 0 } })
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('shows the N-Force toggle only for a field type', async () => {
    const w = await mountView(employee({ employeeTypeId: 1 }))
    expect(toggle(w, 'accessNforce')).toBeDefined()

    const driver = await mountView(employee({ employeeTypeId: 2 }))
    expect(toggle(driver, 'accessNforce')).toBeUndefined()
    expect(driver.find('[data-testid="nforce-hint"]').exists()).toBe(false)
  })

  it('clears N-Force and the depot exemption when the type stops being a field type', async () => {
    update.mockResolvedValue(employee({ employeeTypeId: 2 }))
    const w = await mountView(
      employee({ employeeTypeId: 1, accessNforce: true, exemptDepotCheckIn: true }),
    )
    await typeCard(w, 'Driver').trigger('click')
    await flushPromises()

    await submit(w)
    expect(update).toHaveBeenCalledTimes(1)
    const payload = update.mock.calls[0]![1]
    expect(payload.employeeTypeId).toBe(2)
    expect(payload.accessNforce).toBe(false)
    expect(payload.exemptDepotCheckIn).toBe(false)
  })

  it('disables the N-Command toggle without USER_WRITE', async () => {
    permissions = []
    const w = await mountView()
    expect(toggle(w, 'accessNcommand')!.props('disabled')).toBe(true)
  })

  it('enables the N-Command toggle with USER_WRITE', async () => {
    const w = await mountView()
    expect(toggle(w, 'accessNcommand')!.props('disabled')).toBe(false)
  })

  it('blocks the final save with N-Command on and no email', async () => {
    const w = await mountView(employee({ employeeTypeId: 3 }))
    await setToggle(w, 'accessNcommand', true)
    expect(w.find('[data-testid="ncommand-hint"]').text()).toBe(
      'employees.access.ncommandNeedsEmail',
    )
    await submit(w)
    expect(update).not.toHaveBeenCalled()
    expect(w.text()).toContain('employees.validation.emailRequiredNcommand')
  })

  it('allows a draft save with N-Command on and no email', async () => {
    create.mockResolvedValue(employee({ id: 20, isDraft: true }))
    const w = await mountView(null)
    await typeCard(w, 'Finance').trigger('click')
    await w.find('input#name').setValue('Siti')
    await setToggle(w, 'accessNcommand', true)

    const draft = w.findAll('button').find((b) => b.text() === 'employees.labels.saveDraft')!
    await draft.trigger('click')
    await flushPromises()
    expect(create).toHaveBeenCalledTimes(1)
    expect(create.mock.calls[0]![0]).toMatchObject({ isDraft: true, accessNcommand: true })
  })

  it('shows the email conflict under the field', async () => {
    update.mockRejectedValue(
      new ApiError('email already used by a web login (Andi)', 409, 'email_taken_user'),
    )
    const w = await mountView(employee({ employeeTypeId: 3 }))
    await setToggle(w, 'accessNcommand', true)
    await setEmail(w, 'andi@example.com')
    await submit(w)
    expect(w.find('[data-testid="email-conflict"]').text()).toBe(
      'employees.validation.emailTakenUserBy {"name":"Andi"}',
    )
    await w.find('input#email').trigger('input')
    expect(w.find('[data-testid="email-conflict"]').exists()).toBe(false)
  })

  it('toasts the translated conflict, not the server text', async () => {
    toastAdd.mockClear()
    update.mockRejectedValue(
      new ApiError('email already used by a web login (Andi)', 409, 'email_taken_user'),
    )
    const w = await mountView(employee({ employeeTypeId: 3 }))
    await setToggle(w, 'accessNcommand', true)
    await setEmail(w, 'andi@example.com')
    await submit(w)
    const errorToast = toastAdd.mock.calls.map((c) => c[0]).find((m) => m.severity === 'error')
    expect(errorToast.detail).toBe('employees.validation.emailTakenUserBy {"name":"Andi"}')
  })

  it.each([
    ['nip_taken', 'nip', 'employees.validation.nipDuplicate'],
    ['ktp_taken', 'ktpNumber', 'employees.validation.ktpDuplicate'],
  ])('shows %s under its field until it is edited', async (code, field, key) => {
    update.mockRejectedValue(new ApiError('duplicate', 409, code))
    const w = await mountView(employee({ employeeTypeId: 3 }))
    await submit(w)
    const testId = field === 'nip' ? 'nip-conflict' : 'ktp-conflict'
    expect(w.find(`[data-testid="${testId}"]`).text()).toBe(key)
    await w.find(`input#${field}`).trigger('input')
    expect(w.find(`[data-testid="${testId}"]`).exists()).toBe(false)
  })

  it('opens the credentials dialog and navigates when it closes', async () => {
    const res: EmployeeSaveResult = {
      ...employee({ employeeTypeId: 3, accessNcommand: true, email: 'siti@example.com' }),
      access: { ncommand: { email: 'siti@example.com', password: 'Abc123!xyzQW' } },
    }
    update.mockResolvedValue(res)
    const w = await mountView(employee({ employeeTypeId: 3 }))
    await setToggle(w, 'accessNcommand', true)
    await setEmail(w, 'siti@example.com')
    await submit(w)

    const dialog = w.findComponent(NCommandDialogStub)
    expect(dialog.exists()).toBe(true)
    expect(dialog.props('grant')).toEqual(res.access!.ncommand)
    await vi.advanceTimersByTimeAsync(1000)
    expect(replace).not.toHaveBeenCalled()

    dialog.vm.$emit('close')
    await flushPromises()
    expect(replace).toHaveBeenCalledWith('/employees')
  })

  it('opens the activation dialog when a code was issued and the admin can manage bindings', async () => {
    update.mockResolvedValue({
      ...employee({ accessNforce: true }),
      access: { nforceCodeIssued: true },
    })
    const w = await mountView()
    await setToggle(w, 'accessNforce', true)
    await submit(w)

    const dialog = w.findComponent(ActivationDialogStub)
    expect(dialog.exists()).toBe(true)
    expect(dialog.props('employee')).toMatchObject({ id: 9, name: 'Budi', phone: '0812' })
  })

  it('skips the activation dialog without DEVICE_BINDING_WRITE', async () => {
    permissions = [USER_WRITE]
    update.mockResolvedValue({
      ...employee({ accessNforce: true }),
      access: { nforceCodeIssued: true },
    })
    const w = await mountView()
    await setToggle(w, 'accessNforce', true)
    await submit(w)

    expect(w.findComponent(ActivationDialogStub).exists()).toBe(false)
    await vi.advanceTimersByTimeAsync(1000)
    expect(replace).toHaveBeenCalledWith('/employees')
  })

  it('opens the credentials dialog first, then the activation dialog', async () => {
    update.mockResolvedValue({
      ...employee({ accessNforce: true, accessNcommand: true, email: 'budi@example.com' }),
      access: {
        ncommand: { email: 'budi@example.com', password: 'Abc123!xyzQW' },
        nforceCodeIssued: true,
      },
    })
    const w = await mountView()
    await setToggle(w, 'accessNcommand', true)
    await setToggle(w, 'accessNforce', true)
    await setEmail(w, 'budi@example.com')
    await submit(w)

    expect(w.findComponent(NCommandDialogStub).exists()).toBe(true)
    expect(w.findComponent(ActivationDialogStub).exists()).toBe(false)

    w.findComponent(NCommandDialogStub).vm.$emit('close')
    await flushPromises()
    expect(w.findComponent(NCommandDialogStub).exists()).toBe(false)
    expect(w.findComponent(ActivationDialogStub).exists()).toBe(true)
    expect(replace).not.toHaveBeenCalled()

    w.findComponent(ActivationDialogStub).vm.$emit('close')
    await flushPromises()
    expect(replace).toHaveBeenCalledWith('/employees')
  })
})
