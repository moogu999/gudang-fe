# Employee System Access: Frontend Plan

**Status:** SHIPPED 2026-12-24 (`83fae73`). FE BUILT 2026-12-24 (phase 4), unit/type/lint green, E2E PASSED 2026-12-24. E2E fixes: the `systemAccessNote` key rewritten (both locales); the email label turns required while N-Command is on; `nip_taken`/`ktp_taken` show under their fields; field conflicts toast the translated message, not the server text.

**As built:**
- `ActivationCodeDialog` prop narrowed to `employee: Pick<BindingEmployee, 'id' | 'name' | 'nip' | 'phone'>` (it read nothing else); `DeviceBindingView` passes `codeRow.employee`.
- The "Has a web login" hint shows only while the toggle is on **and** the saved flag was on: `hasUserAccount` alone is also true for an N-Force-only account (no password).
- Without a parsable holder name, `email_taken_user` falls back to `employees.validation.emailTakenUser`. Added `employees.access.copy`.
- Audit: the `user` reference type is registered (picker on `/gen/v1/users` by email) as well as the three actions.
- Both save paths also send `accessNforce` only when the type is a field type, besides the watch that resets the form state.
 Master plan: `../../.claude/employee-system-access-master-plan.md` (D0–D11). **Prerequisites:** `employee-type-system-key-fe.md` built (`selectedTypeKey`, `isFieldTypeKey`) and BE phases 1–3 (`access` in the save response, new error codes).

---

## 1. Types and service

- `src/types/employee.type.ts`:

```ts
export interface NCommandGrant { email: string; password: string }
export interface EmployeeAccessResult { ncommand?: NCommandGrant; nforceCodeIssued?: boolean }
export type EmployeeSaveResult = Employee & { access?: EmployeeAccessResult }
```

  Every field may be **absent**, because Go omits nil.
- `src/services/employees.service.ts`: `create`/`update` return `Promise<EmployeeSaveResult>`. Existing callers that read `.id` keep working.

## 2. `EmployeeDetailView.vue`: System Access card

- **N-Force toggle:** render it only when `usesDeviceBinding` (the selected type key is salesman/canvass). Add a watch on the selected type key: when the type stops being a field type, set `accessNforce` and `exemptDepotCheckIn` to `false`. Reuse however `exemptDepotCheckIn` is reset today; ToggleSwitch accepts form-state writes, unlike SelectButton. Delete the `nforceNotApplicable` `<small>` and its locale key in both files.
- **N-Command toggle:**
  - Disabled when `!hasPermission(PERMISSIONS.USER_WRITE)`, with a `v-tooltip` `employees.access.ncommandNeedsUserWrite`.
  - Hint below it:
    - if `employee?.hasUserAccount`: `employees.access.ncommandHasAccount` ("Has a web login. Manage roles in Users.");
    - else if the toggle is on: `employees.access.ncommandWillCreate` with `{ email }` ("A web login will be created for {email} and the password emailed."), or `employees.access.ncommandNeedsEmail` when the email is empty.
- **Zod:** in the final-save resolver, use a `superRefine` that requires a non-empty `email` when `accessNcommand` is on (message `employees.validation.emailRequiredNcommand`). The draft save path (`onSaveDraft`) stays loose, matching the BE.
- **Errors in `onFormSubmit`'s catch:**
  - `ApiError.code === 'email_taken_user'` → an `emailConflict` ref, rendered as a field `Message` under email, the same pattern as `phoneConflict`. The message is `employees.validation.emailTakenUserBy` with the name parsed from the trailing `(…)`. Clear it when the email changes.
  - `nforce_not_field`, `email_required_ncommand`, `user_write_required` → the usual error toast (`commonErrorToast`).

## 3. After save: hand-over dialogs

Replace the fixed `setTimeout(() => router.replace('/employees'), 800)` in `onFormSubmit` (create and update) with:

```ts
const res = await EmployeesService.create(payload) // or update
await photoUploadRef.value?.flushPending(res.id)
isDirty.value = false
toast.add(commonSuccessToast(t('employees.messages.saved'), toastGroup))
handoverQueue.value = [
  ...(res.access?.ncommand ? [{ kind: 'ncommand', grant: res.access.ncommand }] : []),
  ...(res.access?.nforceCodeIssued && hasPermission(PERMISSIONS.DEVICE_BINDING_WRITE)
      ? [{ kind: 'nforce', employee: { id: res.id, name: res.name, phoneNumber: res.phoneNumber, email: res.email } }]
      : []),
]
if (!handoverQueue.value.length) setTimeout(() => router.replace('/employees'), 800)
```

The dialogs render from the head of the queue. Each `close` shifts the queue, and when the queue is empty → `router.replace('/employees')`. The draft save path is unchanged, because drafts never provision.

### New `views/employees/components/NCommandCredentialsDialog.vue`

- Props: `grant: NCommandGrant`, `toastGroup: string`. Emits `close`.
- Content:
  - the login email;
  - the password in a monospace box with a **Copy** button (`useClipboard({ legacy: true })`, success toast `employees.access.copied`);
  - an `InfoBox`/`Message` "Also sent to {email}" (`employees.access.sentToEmail`);
  - a warning `Message` "This password is shown only once" (`employees.access.shownOnce`).
- `closable` via the button only (`:closable="false"`, `dismissableMask=false`), so it isn't dismissed by accident. Responsive `:breakpoints` like the other dialogs.

### `ActivationCodeDialog.vue` reuse

It currently takes `row: DeviceBinding` and reads `row.employee.{id,name,…}`. Check which other `row` fields it reads (phone for wa.me, email for the channel checkbox). Then either:

- (preferred) narrow the prop to `employee: { id; name; phoneNumber?; email? }`, and update `DeviceBindingView`'s usage to pass `row.employee`; or
- build a minimal `DeviceBinding`-shaped object in the view, which only works if few fields are read.

It fetches the code itself (`getActivationCode`), so the BE audits the view as usual.

## 4. Audit trails

Add the `user` actions `ncommand_granted` / `ncommand_revoked` / `ncommand_email_synced` to the audit action label map (and `AUDIT_REFERENCE_TYPES` if `user` isn't there yet), with labels in both locales.

## 5. i18n (`en-US.ts` and `id-ID.ts`, same keys, same order)

| Key | en-US | id-ID |
|---|---|---|
| `employees.access.ncommandWillCreate` | A web login will be created for {email} and the password emailed. | Akun web akan dibuat untuk {email} dan kata sandinya dikirim lewat email. |
| `employees.access.ncommandNeedsEmail` | Fill in the email to create a web login. | Isi email untuk membuat akun web. |
| `employees.access.ncommandHasAccount` | Has a web login. Manage roles in Users. | Sudah punya akun web. Atur peran di menu Pengguna. |
| `employees.access.ncommandNeedsUserWrite` | You need permission to manage users. | Anda perlu izin mengelola pengguna. |
| `employees.access.credentialsTitle` | N-Command login created | Akun N-Command dibuat |
| `employees.access.loginEmail` | Login email | Email login |
| `employees.access.password` | Password | Kata sandi |
| `employees.access.sentToEmail` | Also sent to {email}. | Juga dikirim ke {email}. |
| `employees.access.shownOnce` | This password is shown only once. | Kata sandi ini hanya ditampilkan sekali. |
| `employees.access.copied` | Password copied | Kata sandi disalin |
| `employees.validation.emailRequiredNcommand` | Email is required for N-Command access | Email wajib diisi untuk akses N-Command |
| `employees.validation.emailTakenUserBy` | Email is already used by {name} | Email sudah dipakai oleh {name} |
| `auditTrails.actions.ncommand_granted` / `_revoked` / `_email_synced` | Web login granted / Web login revoked / Login email updated | Akses web diberikan / Akses web dicabut / Email login diperbarui |

Remove `employees.nforceNotApplicable`. Fit these into the existing key structure; the exact nesting follows what's there.

## 6. Tests (Vitest)

`EmployeeDetailView` spec (extend the existing one, or add a focused one):

- The N-Force toggle is hidden for a non-field type key, and changing the type from Salesman to Driver resets `accessNforce`/`exemptDepotCheckIn`.
- The N-Command toggle is disabled without `USER_WRITE`.
- The final save with N-Command on and no email → a validation error; the draft save is allowed.
- `email_taken_user` → field message.
- A response with `access.ncommand` → the credentials dialog opens; on close with no N-Force → navigates.
- A response with `nforceCodeIssued` plus `DEVICE_BINDING_WRITE` → the activation dialog opens; without the permission → it doesn't.
- Both → the dialogs open in order.

Also add an `NCommandCredentialsDialog` spec (renders the email and password; copy calls the clipboard) and update the `ActivationCodeDialog`/`DeviceBindingView` specs if the prop is narrowed.

`npm run test:unit`, `npm run type-check`, `npm run lint`.

## 7. Verification

Master plan §7 steps 1–8, 11 and 12 are FE-visible.
