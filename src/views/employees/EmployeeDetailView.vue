<template>
  <div>
    <Toast position="top-center" :group="toastGroup" />
    <ConfirmDialog :group="toastGroup + '-unsaved'" />

    <!-- Header -->
    <div class="mb-4 flex items-center gap-3">
      <Button
        icon="pi pi-arrow-left"
        severity="secondary"
        text
        aria-label="Back"
        @click="handleBack"
      />
      <div class="flex-1">
        <h1 class="text-base font-semibold sm:text-lg md:text-2xl">
          {{ mode === 'add' ? t('employees.addButton') : (employee?.name ?? t('employees.title')) }}
        </h1>
        <p v-if="employee?.isDraft" class="mt-0.5 text-sm text-amber-600">
          {{ t('employees.status.draft') }} — {{ t('employees.status.draftTooltip') }}
        </p>
      </div>
      <Button
        v-if="showDeviceBindingLink"
        icon="pi pi-mobile"
        :label="t('employees.openDeviceBinding')"
        severity="secondary"
        outlined
        size="small"
        data-testid="employee-open-device-binding"
        @click="router.push({ path: '/device-binding', query: { employee: String(props.id) } })"
      />
      <Button
        v-if="mode === 'view' && hasPermission(PERMISSIONS.AUDIT_TRAIL_READ)"
        icon="pi pi-history"
        :label="t('employees.actions.viewAuditTrail')"
        severity="secondary"
        outlined
        size="small"
        @click="goToAuditTrail"
      />
    </div>

    <!-- Loading state -->
    <div v-if="isLoadingData" class="flex justify-center py-16">
      <i class="pi pi-spinner pi-spin text-3xl text-stone-400" />
    </div>

    <template v-else>
      <!-- Employee Type Selection -->
      <div class="mb-6">
        <p class="mb-3 text-sm font-semibold">
          {{ t('employees.fields.employeeType') }}
          <span class="text-red-500">*</span>
        </p>
        <div class="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          <EmployeeTypeCard
            v-for="et in employeeTypes"
            :key="et.id"
            :name="et.name"
            :icon="typeIcon(et)"
            :selected="selectedTypeId === et.id"
            @select="handleTypeSelect(et.id)"
          />
        </div>
        <p v-if="typeError" class="mt-2 text-sm text-red-500">{{ typeError }}</p>
      </div>

      <Form
        ref="formRef"
        v-slot="$form"
        :initial-values="initialValues"
        :resolver="resolver"
        @submit="onFormSubmit"
        @value-change="isDirty = true"
      >
        <!-- Section: Identitas -->
        <ResponsiveCard class="mb-6">
          <template #header>
            <h2
              class="px-4 pt-4 text-sm font-semibold tracking-wide text-stone-500 uppercase sm:px-6"
            >
              {{ t('employees.sections.identity') }}
            </h2>
          </template>
          <template #content>
            <div class="flex flex-col gap-5 px-4 pb-4 sm:px-6 sm:pb-6">
              <!-- Photo -->
              <div class="flex flex-col gap-2 md:flex-row md:items-start md:gap-4">
                <label class="w-full text-sm font-semibold sm:text-base md:w-40">
                  {{ t('employees.fields.photo') }}
                  <span class="ml-1 text-xs font-normal text-stone-400">{{
                    t('employees.labels.optional')
                  }}</span>
                </label>
                <FileUpload
                  ref="photoUploadRef"
                  owner-type="employee"
                  category="photo"
                  cardinality="single"
                  accept="image/*"
                  :owner-id="props.id ?? null"
                  :model-value="employee?.photoUrl ?? null"
                  :upload-label="t('employees.labels.uploadPhoto')"
                  :delete-label="t('employees.labels.deletePhoto')"
                  :view-label="t('employees.labels.viewPhoto')"
                  @uploaded="onPhotoUploaded"
                  @removed="onPhotoRemoved"
                />
              </div>

              <!-- Nama -->
              <FormField
                name="name"
                :label="t('employees.fields.name')"
                :required="true"
                :form="$form"
              >
                <InputText
                  id="name"
                  name="name"
                  class="w-full"
                  :placeholder="t('employees.placeholders.name')"
                />
              </FormField>

              <!-- Nickname -->
              <FormField
                name="nickname"
                :label="t('employees.fields.nickname')"
                :optional="true"
                :form="$form"
              >
                <InputText
                  id="nickname"
                  name="nickname"
                  class="w-full"
                  :placeholder="t('employees.placeholders.nickname')"
                />
              </FormField>

              <!-- NIP -->
              <FormField
                name="nip"
                :label="t('employees.fields.nip')"
                :required="!submittingAsDraft"
                :form="$form"
              >
                <InputText
                  id="nip"
                  name="nip"
                  class="w-full"
                  :invalid="!!nipConflict"
                  :placeholder="t('employees.placeholders.nip')"
                  @input="nipConflict = ''"
                />
                <small v-if="nipConflict" class="text-red-500" data-testid="nip-conflict">
                  {{ nipConflict }}
                </small>
              </FormField>

              <!-- KTP -->
              <FormField
                name="ktpNumber"
                :label="t('employees.fields.ktpNumber')"
                :required="!submittingAsDraft"
                :form="$form"
              >
                <InputText
                  id="ktpNumber"
                  name="ktpNumber"
                  class="w-full"
                  maxlength="16"
                  :invalid="!!ktpConflict"
                  :placeholder="t('employees.placeholders.ktpNumber')"
                  @input="ktpConflict = ''"
                />
                <small v-if="ktpConflict" class="text-red-500" data-testid="ktp-conflict">
                  {{ ktpConflict }}
                </small>
              </FormField>

              <!-- Phone -->
              <FormField
                name="phoneNumber"
                :label="t('employees.fields.phoneNumber')"
                :required="!submittingAsDraft"
                :form="$form"
              >
                <InputText
                  id="phoneNumber"
                  name="phoneNumber"
                  class="w-full"
                  :invalid="!!phoneConflict"
                  :placeholder="t('employees.placeholders.phoneNumber')"
                  @input="phoneConflict = ''"
                />
                <small v-if="phoneConflict" class="text-red-500" data-testid="phone-conflict">
                  {{ phoneConflict }}
                </small>
              </FormField>

              <!-- Email -->
              <FormField
                name="email"
                :label="t('employees.fields.email')"
                :required="!submittingAsDraft && !!$form.accessNcommand?.value"
                :optional="!$form.accessNcommand?.value"
                :form="$form"
              >
                <InputText
                  id="email"
                  name="email"
                  type="email"
                  class="w-full"
                  :invalid="!!emailConflict"
                  :placeholder="t('employees.placeholders.email')"
                  @input="emailConflict = ''"
                />
                <small v-if="emailConflict" class="text-red-500" data-testid="email-conflict">
                  {{ emailConflict }}
                </small>
              </FormField>

              <!-- Birth Date -->
              <FormField
                name="birthDate"
                :label="t('employees.fields.birthDate')"
                :optional="true"
                :form="$form"
              >
                <DatePicker
                  id="birthDate"
                  name="birthDate"
                  class="w-full"
                  date-format="dd/mm/yy"
                  show-icon
                />
              </FormField>

              <!-- Address -->
              <FormField
                name="address"
                :label="t('employees.fields.address')"
                :optional="true"
                :form="$form"
              >
                <Textarea
                  id="address"
                  name="address"
                  class="w-full"
                  rows="3"
                  :placeholder="t('employees.placeholders.address')"
                />
              </FormField>
            </div>
          </template>
        </ResponsiveCard>

        <!-- Section: Pekerjaan -->
        <ResponsiveCard class="mb-6">
          <template #header>
            <h2
              class="px-4 pt-4 text-sm font-semibold tracking-wide text-stone-500 uppercase sm:px-6"
            >
              {{ t('employees.sections.employment') }}
            </h2>
          </template>
          <template #content>
            <div class="flex flex-col gap-5 px-4 pb-4 sm:px-6 sm:pb-6">
              <!-- Company -->
              <FormField
                name="companyId"
                :label="t('employees.fields.company')"
                :required="!submittingAsDraft"
                :form="$form"
              >
                <InfiniteSelect
                  id="companyId"
                  name="companyId"
                  option-label="name"
                  option-value="id"
                  :fetch-fn="(q) => CompaniesService.list(q)"
                  :initial-option="initialCompany"
                  sort-by="name"
                  sort-operator="asc"
                  @update:model-value="onCompanyChange"
                />
              </FormField>

              <!-- Branch -->
              <FormField
                name="branchId"
                :label="t('employees.fields.branch')"
                :required="!submittingAsDraft"
                :form="$form"
              >
                <InfiniteSelect
                  id="branchId"
                  name="branchId"
                  :option-label="branchLabel"
                  option-value="id"
                  :fetch-fn="(q) => BranchesService.list(q)"
                  :initial-option="initialBranch"
                  sort-by="name"
                  sort-operator="asc"
                />
              </FormField>

              <!-- Department -->
              <FormField
                name="departmentId"
                :label="t('employees.fields.department')"
                :required="!submittingAsDraft"
                :form="$form"
              >
                <InfiniteSelect
                  id="departmentId"
                  name="departmentId"
                  option-label="name"
                  option-value="id"
                  :fetch-fn="(q) => DepartmentsService.list(q)"
                  :initial-option="initialDepartment"
                  sort-by="name"
                  sort-operator="asc"
                />
              </FormField>

              <!-- Division -->
              <FormField
                name="divisionId"
                :label="t('employees.fields.division')"
                :required="!submittingAsDraft"
                :form="$form"
              >
                <InfiniteSelect
                  id="divisionId"
                  name="divisionId"
                  option-label="name"
                  option-value="id"
                  :fetch-fn="(q) => DivisionsService.list(q)"
                  :initial-option="initialDivision"
                  sort-by="name"
                  sort-operator="asc"
                />
              </FormField>

              <!-- Sales Organization -->
              <FormField
                name="salesOrganizationId"
                :label="t('employees.fields.salesOrg')"
                :required="!submittingAsDraft && requiresSalesOrg"
                :optional="!requiresSalesOrg"
                :form="$form"
              >
                <InfiniteSelect
                  id="salesOrganizationId"
                  name="salesOrganizationId"
                  option-label="name"
                  option-value="id"
                  :fetch-fn="(q) => SalesOrganizationsService.list(q)"
                  :initial-option="initialSalesOrg"
                  sort-by="name"
                  sort-operator="asc"
                  show-clear
                  @update:model-value="onSalesOrgChange"
                />
              </FormField>

              <!-- Join Date -->
              <FormField
                name="joinDate"
                :label="t('employees.fields.joinDate')"
                :optional="true"
                :form="$form"
              >
                <DatePicker
                  id="joinDate"
                  name="joinDate"
                  class="w-full"
                  date-format="dd/mm/yy"
                  show-icon
                />
              </FormField>

              <!-- Employment Status -->
              <FormField
                name="employmentStatus"
                :label="t('employees.fields.employmentStatus')"
                :optional="true"
                :form="$form"
              >
                <Select
                  id="employmentStatus"
                  name="employmentStatus"
                  :options="employmentStatusOptions"
                  option-label="label"
                  option-value="value"
                  show-clear
                  class="w-full"
                />
              </FormField>

              <!-- Supervisor -->
              <FormField
                name="supervisorId"
                :label="t('employees.fields.supervisor')"
                :optional="true"
                :form="$form"
              >
                <InfiniteSelect
                  id="supervisorId"
                  name="supervisorId"
                  option-label="name"
                  option-value="id"
                  :fetch-fn="supervisorFetchFn"
                  :initial-option="initialSupervisor"
                  :placeholder="t('employees.placeholders.selectSupervisor')"
                  sort-by="name"
                  sort-operator="asc"
                  show-clear
                />
              </FormField>

              <!-- Is Active -->
              <div class="flex flex-col gap-2 md:flex-row md:items-center md:gap-4">
                <label for="isActive" class="w-full text-sm font-semibold sm:text-base md:w-40">
                  {{ t('employees.fields.isActive') }}
                </label>
                <ToggleSwitch id="isActive" name="isActive" />
              </div>
            </div>
          </template>
        </ResponsiveCard>

        <!-- Section: Akses Sistem -->
        <ResponsiveCard class="mb-6">
          <template #header>
            <h2
              class="px-4 pt-4 text-sm font-semibold tracking-wide text-stone-500 uppercase sm:px-6"
            >
              {{ t('employees.sections.systemAccess') }}
            </h2>
          </template>
          <template #content>
            <div class="px-4 pb-4 sm:px-6 sm:pb-6">
              <p class="mb-4 text-sm text-stone-500">
                {{ t('employees.sections.systemAccessNote') }}
              </p>
              <div class="flex flex-col gap-4">
                <div class="flex items-center justify-between gap-4">
                  <label for="accessNcommand" class="text-sm font-medium sm:text-base">
                    {{ t('employees.fields.accessNcommand') }}
                  </label>
                  <span
                    v-tooltip.left="
                      canManageUsers ? undefined : t('employees.access.ncommandNeedsUserWrite')
                    "
                    class="inline-flex"
                    data-testid="ncommand-toggle-wrapper"
                  >
                    <ToggleSwitch
                      id="accessNcommand"
                      name="accessNcommand"
                      :disabled="!canManageUsers"
                    />
                  </span>
                </div>
                <small
                  v-if="ncommandHint($form.accessNcommand?.value, $form.email?.value)"
                  class="-mt-2 text-stone-500"
                  data-testid="ncommand-hint"
                >
                  {{ ncommandHint($form.accessNcommand?.value, $form.email?.value) }}
                </small>
                <template v-if="usesDeviceBinding">
                  <div class="flex items-center justify-between gap-4">
                    <label for="accessNforce" class="text-sm font-medium sm:text-base">
                      {{ t('employees.fields.accessNforce') }}
                    </label>
                    <ToggleSwitch id="accessNforce" name="accessNforce" />
                  </div>
                  <small class="-mt-2 text-stone-500" data-testid="nforce-hint">
                    {{ t('employees.nforceHint') }}
                  </small>
                </template>
                <div v-if="usesDeviceBinding" class="flex items-center justify-between gap-4">
                  <label for="exemptDepotCheckIn" class="text-sm font-medium sm:text-base">
                    {{ t('employees.fields.exemptDepotCheckIn') }}
                  </label>
                  <ToggleSwitch id="exemptDepotCheckIn" name="exemptDepotCheckIn" />
                </div>
                <small
                  v-if="usesDeviceBinding"
                  class="-mt-2 text-stone-500"
                  data-testid="exempt-depot-hint"
                >
                  {{ t('employees.exemptDepotCheckInHint') }}
                </small>
              </div>
            </div>
          </template>
        </ResponsiveCard>

        <!-- Section: Rute -->
        <EmployeeRoutesCard v-if="showRoutes" :employee-id="props.id!" />

        <!-- Submit Buttons -->
        <div class="flex flex-col gap-3 sm:flex-row sm:justify-end">
          <Button
            v-if="mode === 'add'"
            type="button"
            :label="isLoading && submittingAsDraft ? '' : t('employees.labels.saveDraft')"
            :icon="isLoading && submittingAsDraft ? 'pi pi-spinner pi-spin' : 'pi pi-file'"
            severity="secondary"
            :disabled="isLoading"
            @click="onSaveDraft"
          />
          <Button
            type="submit"
            :label="isLoading && !submittingAsDraft ? '' : t('common.actions.save')"
            :icon="isLoading && !submittingAsDraft ? 'pi pi-spinner pi-spin' : ''"
            :disabled="isLoading"
          />
        </div>
      </Form>
    </template>

    <NCommandCredentialsDialog
      v-if="handover?.kind === 'ncommand'"
      :grant="handover.grant"
      :toast-group="toastGroup"
      @close="nextHandover"
    />
    <ActivationCodeDialog
      v-else-if="handover?.kind === 'nforce'"
      :employee="handover.employee"
      :toast-group="toastGroup"
      @close="nextHandover"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter, onBeforeRouteLeave } from 'vue-router'
import { useConfirm } from 'primevue/useconfirm'
import { useToast } from 'primevue/usetoast'
import { Form, type FormSubmitEvent } from '@primevue/forms'
import { zodResolver } from '@primevue/forms/resolvers/zod'
import { z } from 'zod'
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import Textarea from 'primevue/textarea'
import Select from 'primevue/select'
import DatePicker from 'primevue/datepicker'
import ToggleSwitch from 'primevue/toggleswitch'
import Toast from 'primevue/toast'
import ConfirmDialog from 'primevue/confirmdialog'
import ResponsiveCard from '@/components/card/ResponsiveCard.vue'
import InfiniteSelect from '@/components/select/InfiniteSelect.vue'
import FileUpload from '@/components/upload/FileUpload.vue'
import EmployeeTypeCard from './components/EmployeeTypeCard.vue'
import FormField from './components/FormField.vue'
import NCommandCredentialsDialog from './components/NCommandCredentialsDialog.vue'
import ActivationCodeDialog from '@/views/device-binding/components/ActivationCodeDialog.vue'
import {
  EmployeesService,
  EmployeeTypesService,
  BranchesService,
  CompaniesService,
  DepartmentsService,
  DivisionsService,
  SalesOrganizationsService,
} from '@/services'
import { commonErrorToast, commonSuccessToast } from '@/services/toast'
import { branchLabel } from '@/utils/branchHelper'
import { toApiDate } from '@/utils/apiDate'
import type {
  Employee,
  EmployeeSaveResult,
  EmployeeType,
  EmploymentStatus,
  NCommandGrant,
} from '@/types/employee.type'
import { usePermissions } from '@/composables'
import { PERMISSIONS, HttpStatus, ToastLife } from '@/constants'
import {
  EMPLOYEE_TYPE_KEYS,
  isFieldTypeKey,
  requiresSalesOrgKey,
  type EmployeeTypeKey,
} from '@/constants/employeeTypes'
import EmployeeRoutesCard from './components/EmployeeRoutesCard.vue'
import { ApiError } from '@/types/api.type'

const { t } = useI18n()
const router = useRouter()
const confirm = useConfirm()
const toast = useToast()
const { hasPermission } = usePermissions()

const toastGroup = 'employeeDetail'

const props = defineProps<{
  mode: 'add' | 'view'
  id?: number
}>()

// State
const isLoadingData = ref(false)
const isLoading = ref(false)
const isDirty = ref(false)
const isSubmitting = ref(false)
const submittingAsDraft = ref(false)
const employee = ref<Employee | null>(null)
const formRef = ref()
const photoUploadRef = ref<InstanceType<typeof FileUpload> | null>(null)
const typeError = ref('')

// Employee types
const employeeTypes = ref<EmployeeType[]>([])
const selectedTypeId = ref<number | undefined>(undefined)

const selectedTypeKey = computed(
  () => employeeTypes.value.find((et) => et.id === selectedTypeId.value)?.systemKey ?? null,
)

/** Salesman and Canvass employees with N-Force access are bound to one phone. */
const usesDeviceBinding = computed(() => isFieldTypeKey(selectedTypeKey.value))

/** The routes the employee holds, for Salesman and Canvass employees who can already be read. */
const showRoutes = computed(
  () =>
    props.mode === 'view' &&
    !!employee.value &&
    !employee.value.isDraft &&
    usesDeviceBinding.value &&
    hasPermission(PERMISSIONS.ROUTE_READ),
)

const showDeviceBindingLink = computed(
  () =>
    props.mode === 'view' &&
    !!employee.value?.accessNforce &&
    !employee.value.isDraft &&
    usesDeviceBinding.value &&
    hasPermission(PERMISSIONS.DEVICE_BINDING_READ),
)

/** Another employee of the company already has the typed NIP. */
const nipConflict = ref('')

/** Another employee already has the typed KTP number. */
const ktpConflict = ref('')

/** Another N-Force employee of the company signs in with the typed phone number. */
const phoneConflict = ref('')

/** The conflict message ends with the other employee's name in parentheses. */
function phoneConflictMessage(e: ApiError): string {
  const name = e.message.match(/\(([^)]+)\)$/)?.[1]
  return name
    ? t('employees.validation.phoneTakenNforceBy', { name })
    : t('employees.validation.phoneTakenNforce')
}

/** Turning N-Command on or off creates or revokes a web login, which is a user-admin act. */
const canManageUsers = computed(() => hasPermission(PERMISSIONS.USER_WRITE))

function ncommandHint(on: unknown, email: unknown): string {
  if (!on) return ''
  // An N-Force account alone has no web password, so it only counts once the saved flag is on.
  if (employee.value?.hasUserAccount && employee.value.accessNcommand) {
    return t('employees.access.ncommandHasAccount')
  }
  const typed = typeof email === 'string' ? email.trim() : ''
  return typed
    ? t('employees.access.ncommandWillCreate', { email: typed })
    : t('employees.access.ncommandNeedsEmail')
}

/** Another user already signs in to the web app with the typed email. */
const emailConflict = ref('')

function emailConflictMessage(e: ApiError): string {
  const name = e.message.match(/\(([^)]+)\)$/)?.[1]
  return name
    ? t('employees.validation.emailTakenUserBy', { name })
    : t('employees.validation.emailTakenUser')
}

/**
 * Shows a duplicate-value error under its field and returns the translated
 * message, or returns undefined when the error belongs to no field.
 */
function showFieldConflict(e: unknown): string | undefined {
  if (!(e instanceof ApiError)) return undefined
  switch (e.code) {
    case 'nip_taken':
      return (nipConflict.value = t('employees.validation.nipDuplicate'))
    case 'ktp_taken':
      return (ktpConflict.value = t('employees.validation.ktpDuplicate'))
    case 'phone_taken_nforce':
      return (phoneConflict.value = phoneConflictMessage(e))
    case 'email_taken_user':
      return (emailConflict.value = emailConflictMessage(e))
    default:
      return undefined
  }
}

// N-Force and the depot exemption only mean something for Salesman and Canvass.
watch(usesDeviceBinding, (isField) => {
  if (isField) return
  const states = formRef.value?.states
  if (states?.accessNforce) states.accessNforce.value = false
  if (states?.exemptDepotCheckIn) states.exemptDepotCheckIn.value = false
})

// ---------------------------------------------------------------------------
// After a save: hand the new web password and the N-Force activation code over,
// one dialog at a time, then leave the page.
// ---------------------------------------------------------------------------

type Handover =
  | { kind: 'ncommand'; grant: NCommandGrant }
  | {
      kind: 'nforce'
      employee: { id: number; name: string; nip?: string; phone?: string }
    }

const handoverQueue = ref<Handover[]>([])
const handover = computed(() => handoverQueue.value[0])

function buildHandovers(res: EmployeeSaveResult): Handover[] {
  const out: Handover[] = []
  if (res.access?.ncommand) out.push({ kind: 'ncommand', grant: res.access.ncommand })
  if (res.access?.nforceCodeIssued && hasPermission(PERMISSIONS.DEVICE_BINDING_WRITE)) {
    out.push({
      kind: 'nforce',
      employee: {
        id: res.id,
        name: res.name,
        nip: res.nip ?? undefined,
        phone: res.phoneNumber,
      },
    })
  }
  return out
}

function leaveAfterSave() {
  router.replace('/employees')
}

function nextHandover() {
  handoverQueue.value = handoverQueue.value.slice(1)
  if (!handoverQueue.value.length) leaveAfterSave()
}

const requiresSalesOrg = computed(() => requiresSalesOrgKey(selectedTypeKey.value))

// Current salesOrg for supervisor filter
const currentSalesOrgId = ref<number | undefined>(undefined)

// Initial options for InfiniteSelect dropdowns
const initialCompany = ref()
const initialBranch = ref()
const initialDepartment = ref()
const initialDivision = ref()
const initialSalesOrg = ref()
const initialSupervisor = ref()

// Form initial values
const initialValues = reactive({
  name: '',
  nickname: '',
  nip: '',
  ktpNumber: '',
  phoneNumber: '',
  email: '',
  birthDate: undefined as Date | undefined,
  address: '',
  companyId: undefined as number | undefined,
  branchId: undefined as number | undefined,
  departmentId: undefined as number | undefined,
  divisionId: undefined as number | undefined,
  salesOrganizationId: undefined as number | undefined,
  joinDate: undefined as Date | undefined,
  employmentStatus: undefined as string | undefined,
  supervisorId: undefined as number | undefined,
  isActive: true,
  accessNcommand: false,
  accessNforce: false,
  exemptDepotCheckIn: false,
})

// Zod schema (only used for final save)
const finalSchema = computed(() =>
  z
    .object({
      name: z.string().min(1, t('employees.validation.nameRequired')),
      nickname: z.string().optional(),
      nip: z.string().min(1, t('employees.validation.nipRequired')),
      ktpNumber: z
        .string()
        .min(1, t('employees.validation.ktpRequired'))
        .length(16, t('employees.validation.ktpLength'))
        .regex(/^\d+$/, t('employees.validation.ktpNumeric')),
      phoneNumber: z.string().min(1, t('employees.validation.phoneRequired')),
      email: z.union([z.string().email(), z.literal(''), z.undefined()]),
      birthDate: z.unknown().optional(),
      address: z.string().optional(),
      companyId: z.number({ error: t('employees.validation.companyRequired') }),
      branchId: z.number({ error: t('employees.validation.branchRequired') }),
      departmentId: z.number({ error: t('employees.validation.departmentRequired') }),
      divisionId: z.number({ error: t('employees.validation.divisionRequired') }),
      salesOrganizationId: z.number().optional(),
      joinDate: z.unknown().optional(),
      employmentStatus: z.string().optional(),
      supervisorId: z.number().optional(),
      isActive: z.boolean().optional(),
      accessNcommand: z.boolean().optional(),
      accessNforce: z.boolean().optional(),
      exemptDepotCheckIn: z.boolean().optional(),
    })
    .superRefine((data, ctx) => {
      if (requiresSalesOrg.value && !data.salesOrganizationId) {
        ctx.addIssue({
          code: 'custom',
          path: ['salesOrganizationId'],
          message: t('employees.validation.salesOrgRequired'),
        })
      }
      if (data.accessNcommand && !data.email?.trim()) {
        ctx.addIssue({
          code: 'custom',
          path: ['email'],
          message: t('employees.validation.emailRequiredNcommand'),
        })
      }
    }),
)

const resolver = computed(() => zodResolver(finalSchema.value))

// Dropdown options
const employmentStatusOptions = computed(() => [
  { label: t('employees.employmentStatus.Kontrak'), value: 'Kontrak' },
  { label: t('employees.employmentStatus.Tetap'), value: 'Tetap' },
  { label: t('employees.employmentStatus.Freelance'), value: 'Freelance' },
])

// Supervisor fetch function filtered by salesOrg.
//
// The picker's own query is generic (`search`, `page`), so it goes through the
// adapter first; the two scoping filters are already spelled the way the
// endpoint reads them and are appended after, where the adapter cannot drop
// them for not arriving as filterBy/filterOperator/filterValue.
const supervisorFetchFn = computed(() => (q?: string) => {
  const parts = [EmployeesService.toListQuery(q)]
  if (currentSalesOrgId.value) {
    parts.push(`salesOrganizationId=${currentSalesOrgId.value}`)
  }
  parts.push('isActive=true')

  return EmployeesService.list(parts.filter(Boolean).join('&'))
})

// Employee type icon mapping
function handleTypeSelect(id: number) {
  selectedTypeId.value = id
  isDirty.value = true
}

const KEYED_TYPE_ICONS: Partial<Record<EmployeeTypeKey, string>> = {
  [EMPLOYEE_TYPE_KEYS.SALESMAN]: 'pi pi-briefcase',
  [EMPLOYEE_TYPE_KEYS.DRIVER]: 'pi pi-car',
  [EMPLOYEE_TYPE_KEYS.COLLECTOR]: 'pi pi-dollar',
  [EMPLOYEE_TYPE_KEYS.SALES_SUPERVISOR]: 'pi pi-users',
}

/** Seeded user-defined types have no key; their icon is cosmetic, so it goes by name. */
const NAMED_TYPE_ICONS: Record<string, string> = {
  Finance: 'pi pi-wallet',
  Management: 'pi pi-crown',
}

function typeIcon(et: EmployeeType): string {
  return (
    (et.systemKey && KEYED_TYPE_ICONS[et.systemKey]) || NAMED_TYPE_ICONS[et.name] || 'pi pi-user'
  )
}

// Load employee types
async function loadEmployeeTypes() {
  try {
    const res = await EmployeeTypesService.list('sortBy=name&sortOperator=asc&limit=50')
    employeeTypes.value = res.data
  } catch {
    // non-critical
  }
}

// Load employee detail (view mode)
async function loadEmployee() {
  if (!props.id) return
  isLoadingData.value = true
  try {
    const emp = await EmployeesService.get(props.id)
    employee.value = emp
    selectedTypeId.value = emp.employeeTypeId

    // Populate initial values
    initialValues.name = emp.name
    initialValues.nickname = emp.nickname ?? ''
    initialValues.nip = emp.nip ?? ''
    initialValues.ktpNumber = emp.ktpNumber ?? ''
    initialValues.phoneNumber = emp.phoneNumber ?? ''
    initialValues.email = emp.email ?? ''
    initialValues.address = emp.address ?? ''
    initialValues.companyId = emp.companyId
    initialValues.branchId = emp.branchId
    initialValues.departmentId = emp.departmentId
    initialValues.divisionId = emp.divisionId
    initialValues.salesOrganizationId = emp.salesOrganizationId
    initialValues.employmentStatus = emp.employmentStatus
    initialValues.supervisorId = emp.supervisorId
    initialValues.isActive = emp.isActive
    initialValues.accessNcommand = emp.accessNcommand
    initialValues.accessNforce = emp.accessNforce
    initialValues.exemptDepotCheckIn = emp.exemptDepotCheckIn ?? false

    if (emp.birthDate) initialValues.birthDate = new Date(emp.birthDate)
    if (emp.joinDate) initialValues.joinDate = new Date(emp.joinDate)

    currentSalesOrgId.value = emp.salesOrganizationId

    // Set initial options for dropdowns
    if (emp.company) initialCompany.value = { id: emp.companyId, name: emp.company.name }
    if (emp.branch) initialBranch.value = { id: emp.branchId, name: emp.branch.name }
    if (emp.department)
      initialDepartment.value = { id: emp.departmentId, name: emp.department.name }
    if (emp.division) initialDivision.value = { id: emp.divisionId, name: emp.division.name }
    if (emp.salesOrganization)
      initialSalesOrg.value = { id: emp.salesOrganizationId, name: emp.salesOrganization.name }
    if (emp.supervisor)
      initialSupervisor.value = { id: emp.supervisorId, name: emp.supervisor.name }
  } catch {
    toast.add(commonErrorToast(new Error('Failed to load employee'), toastGroup))
  } finally {
    isLoadingData.value = false
  }
}

onMounted(async () => {
  await loadEmployeeTypes()
  if (props.mode === 'view') {
    await loadEmployee()
  }
})

// Photo event handlers
function onPhotoUploaded(url: string) {
  if (employee.value) employee.value = { ...employee.value, photoUrl: url }
  isDirty.value = true
}

function onPhotoRemoved() {
  if (employee.value) employee.value = { ...employee.value, photoUrl: undefined }
  isDirty.value = true
}

// Dropdown change handlers
function onCompanyChange() {
  isDirty.value = true
}

function onSalesOrgChange(val: number | undefined) {
  currentSalesOrgId.value = val
  isDirty.value = true
}

// Build date string from Date or undefined
function toISODate(val: unknown): string | undefined {
  if (val instanceof Date) return toApiDate(val)
  return undefined
}

// Draft save — bypasses form validation, only requires name + employeeType
async function onSaveDraft() {
  if (!selectedTypeId.value) {
    typeError.value = t('employees.validation.employeeTypeRequired')
    return
  }
  typeError.value = ''

  const states = formRef.value?.states
  const name = ((states?.name?.value as string) ?? '').trim()
  if (!name) {
    toast.add(commonErrorToast(new Error(t('employees.validation.nameRequired')), toastGroup))
    return
  }

  isLoading.value = true
  isSubmitting.value = true
  submittingAsDraft.value = true

  try {
    const payload = {
      employeeTypeId: selectedTypeId.value,
      name,
      nip: (states?.nip?.value as string) || undefined,
      nickname: (states?.nickname?.value as string) || undefined,
      ktpNumber: (states?.ktpNumber?.value as string) || undefined,
      phoneNumber: (states?.phoneNumber?.value as string) || undefined,
      email: (states?.email?.value as string) || undefined,
      birthDate: toISODate(states?.birthDate?.value),
      address: (states?.address?.value as string) || undefined,
      companyId: (states?.companyId?.value as number) || undefined,
      branchId: (states?.branchId?.value as number) || undefined,
      departmentId: (states?.departmentId?.value as number) || undefined,
      divisionId: (states?.divisionId?.value as number) || undefined,
      salesOrganizationId: (states?.salesOrganizationId?.value as number) || undefined,
      joinDate: toISODate(states?.joinDate?.value),
      employmentStatus: (states?.employmentStatus?.value as EmploymentStatus) || undefined,
      supervisorId: (states?.supervisorId?.value as number) || undefined,
      isActive: (states?.isActive?.value as boolean) ?? true,
      accessNcommand: (states?.accessNcommand?.value as boolean) ?? false,
      accessNforce: usesDeviceBinding.value && ((states?.accessNforce?.value as boolean) ?? false),
      exemptDepotCheckIn:
        usesDeviceBinding.value && ((states?.exemptDepotCheckIn?.value as boolean) ?? false),
      isDraft: true,
    }

    const created = await EmployeesService.create(payload)
    await photoUploadRef.value?.flushPending(created.id)
    isDirty.value = false
    toast.add(commonSuccessToast(t('employees.messages.draftSaved'), toastGroup))
    setTimeout(() => router.replace(`/employees/${created.id}`), 800)
  } catch (e) {
    toast.add(commonErrorToast(e, toastGroup))
  } finally {
    isLoading.value = false
    isSubmitting.value = false
    submittingAsDraft.value = false
  }
}

// Final save via form submit (full Zod validation)
async function onFormSubmit(event: FormSubmitEvent) {
  if (!event.valid) return

  if (!selectedTypeId.value) {
    typeError.value = t('employees.validation.employeeTypeRequired')
    return
  }
  typeError.value = ''

  isLoading.value = true
  isSubmitting.value = true

  try {
    const s = event.states
    const payload = {
      employeeTypeId: selectedTypeId.value,
      name: s.name?.value ?? '',
      nip: s.nip?.value || undefined,
      nickname: s.nickname?.value || undefined,
      ktpNumber: s.ktpNumber?.value || undefined,
      phoneNumber: s.phoneNumber?.value || undefined,
      email: s.email?.value || undefined,
      birthDate: toISODate(s.birthDate?.value),
      address: s.address?.value || undefined,
      companyId: s.companyId?.value,
      branchId: s.branchId?.value,
      departmentId: s.departmentId?.value,
      divisionId: s.divisionId?.value,
      salesOrganizationId: s.salesOrganizationId?.value || undefined,
      joinDate: toISODate(s.joinDate?.value),
      employmentStatus: (s.employmentStatus?.value as EmploymentStatus) || undefined,
      supervisorId: s.supervisorId?.value || undefined,
      isActive: s.isActive?.value ?? true,
      accessNcommand: s.accessNcommand?.value ?? false,
      accessNforce: usesDeviceBinding.value && (s.accessNforce?.value ?? false),
      // PUT replaces the employee, so the flag is always sent; it only means something for field staff.
      exemptDepotCheckIn: usesDeviceBinding.value && (s.exemptDepotCheckIn?.value ?? false),
      isDraft: false,
    }

    let res: EmployeeSaveResult
    if (props.mode === 'add') {
      res = await EmployeesService.create(payload)
      await photoUploadRef.value?.flushPending(res.id)
    } else {
      res = await EmployeesService.update(props.id!, payload)
    }
    isDirty.value = false
    toast.add(commonSuccessToast(t('employees.messages.saved'), toastGroup))
    handoverQueue.value = buildHandovers(res)
    if (!handoverQueue.value.length) setTimeout(leaveAfterSave, 800)
  } catch (e) {
    const fieldMessage = showFieldConflict(e)
    // A conflict explains what to do first (e.g. end a sales team membership), so give it time to be read.
    const isConflict = e instanceof ApiError && e.status === HttpStatus.CONFLICT
    toast.add(
      commonErrorToast(
        fieldMessage ? new Error(fieldMessage) : e,
        toastGroup,
        isConflict ? ToastLife.FIVE_SECONDS : ToastLife.TWO_SECONDS,
      ),
    )
  } finally {
    isLoading.value = false
    isSubmitting.value = false
  }
}

function goToAuditTrail() {
  router.push({
    path: '/audit-trails',
    query: {
      referenceType: 'employee',
      referenceId: String(props.id),
    },
  })
}

// Back navigation
function handleBack() {
  if (!isDirty.value || isSubmitting.value) {
    router.back()
    return
  }
  confirm.require({
    group: toastGroup + '-unsaved',
    header: t('common.confirm.unsavedTitle'),
    message: t('common.confirm.unsavedMessage'),
    acceptLabel: t('common.actions.leave'),
    rejectLabel: t('common.actions.stay'),
    accept: () => router.back(),
  })
}

// Route leave guard
onBeforeRouteLeave((to, from, next) => {
  if (!isDirty.value || isSubmitting.value) {
    next()
    return
  }
  confirm.require({
    group: toastGroup + '-unsaved',
    header: t('common.confirm.unsavedTitle'),
    message: t('common.confirm.unsavedMessage'),
    acceptLabel: t('common.actions.leave'),
    rejectLabel: t('common.actions.stay'),
    accept: () => next(),
    reject: () => next(false),
  })
})

// Browser close guard
function beforeUnloadHandler(e: BeforeUnloadEvent) {
  if (isDirty.value) {
    e.preventDefault()
    e.returnValue = ''
  }
}
onMounted(() => window.addEventListener('beforeunload', beforeUnloadHandler))
onBeforeUnmount(() => window.removeEventListener('beforeunload', beforeUnloadHandler))
</script>
