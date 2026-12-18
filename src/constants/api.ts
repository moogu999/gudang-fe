/**
 * API endpoint constants
 * Centralized location for all API URLs
 */

export const API_ENDPOINTS = {
  // Auth endpoints
  AUTH_SIGN_IN: '/v1/auth/sign-in',
  AUTH_SIGN_OUT: '/v1/auth/sign-out',
  AUTH_REFRESH: '/v1/auth/refresh',
  AUTH_ME: '/v1/auth/me',

  // HTTP cache policy table (master-data groups for the _v cache key)
  CACHE_POLICIES: '/v1/cache-policies',
  CACHE_CLEAR: '/v1/cache/clear',

  // User endpoints
  GEN_USERS: '/gen/v1/users',
  USERS_V1: '/v1/users',

  // Role endpoints
  GEN_ROLES: '/gen/v1/roles',

  // Permission endpoints
  GEN_PERMISSIONS: '/gen/v1/permissions',

  // Role-Permission endpoints
  GEN_ROLE_PERMISSIONS: '/gen/v1/role-permissions',

  // User-Role endpoints
  GEN_USER_ROLES: '/gen/v1/user-roles',

  // Branch endpoints
  GEN_BRANCHES: '/gen/v1/branches',

  // Company endpoints
  GEN_COMPANIES: '/gen/v1/companies',

  // Company-Branch endpoints
  GEN_COMPANY_BRANCHES: '/gen/v1/company-branches',

  // Department endpoints
  GEN_DEPARTMENTS: '/gen/v1/departments',

  // Division endpoints
  GEN_DIVISIONS: '/gen/v1/divisions',

  // Department-Division endpoints
  GEN_DEPARTMENT_DIVISIONS: '/gen/v1/department-divisions',

  // Branch Holiday endpoints
  GEN_BRANCH_HOLIDAYS: '/gen/v1/branch-holidays',

  // Sales Organization endpoints
  GEN_SALES_ORGANIZATIONS: '/gen/v1/sales-organizations',

  // Sales Organization-Branch endpoints
  GEN_SALES_ORGANIZATION_BRANCHES: '/gen/v1/sales-organization-branches',

  // User-Branch endpoints
  GEN_USER_BRANCHES: '/gen/v1/user-branches',

  // Currency endpoints
  GEN_CURRENCIES: '/gen/v1/currencies',

  // COGS Calculation Method endpoints
  GEN_COGS_CALCULATION_METHODS: '/gen/v1/cogs-calculation-methods',

  // Customer endpoints
  GEN_CUSTOMERS: '/gen/v1/customers',

  // Customer Label Definition endpoints
  GEN_CUSTOMER_LABEL_DEFINITIONS: '/gen/v1/customer-label-definitions',

  // Customer Label Option endpoints
  GEN_CUSTOMER_LABEL_OPTIONS: '/gen/v1/customer-label-options',

  // Customers V1 (custom endpoint for label-filtered search + set labels)
  CUSTOMERS_V1: '/v1/customers',

  // Location endpoints
  GEN_COUNTRIES: '/gen/v1/countries',
  GEN_PROVINCES: '/gen/v1/provinces',
  GEN_CITIES: '/gen/v1/cities',
  GEN_DISTRICTS: '/gen/v1/districts',
  GEN_SUB_DISTRICTS: '/gen/v1/sub-districts',

  // Unit of Measurement endpoints
  GEN_UNIT_OF_MEASUREMENTS: '/gen/v1/unit-of-measurements',

  // UOM Conversion Level endpoints
  GEN_UOM_CONVERSION_LEVELS: '/gen/v1/uom-conversion-levels',

  // UOM Group endpoints
  GEN_UOM_GROUPS: '/gen/v1/uom-groups',

  // Payment Term endpoints
  GEN_PAYMENT_TERMS: '/gen/v1/payment-terms',

  // Tracking Type endpoints
  GEN_TRACKING_TYPES: '/gen/v1/tracking-types',

  // Product endpoints
  GEN_PRODUCTS: '/gen/v1/products',

  // Product Label Definition endpoints
  GEN_PRODUCT_LABEL_DEFINITIONS: '/gen/v1/product-label-definitions',

  // Product Label Option endpoints
  GEN_PRODUCT_LABEL_OPTIONS: '/gen/v1/product-label-options',

  // Products V1 (custom endpoint for label-filtered search + set labels)
  PRODUCTS_V1: '/v1/products',

  // Sales Order endpoints
  SALES_ORDERS: '/v1/sales-orders', // POST create
  RESOLVE_SALES_ORDER: '/v1/sales-orders/resolve', // POST resolve prices/discounts
  GEN_SALES_ORDER_HEADERS: '/gen/v1/sales-order-headers', // GET list/byId
  GEN_SALES_ORDER_DETAILS: '/gen/v1/sales-order-details', // GET list
  TAX_CONFIGURATION: '/v1/tax-configuration', // GET tax percentage

  // Number Series endpoints
  GEN_NUMBER_SERIES: '/gen/v1/number-series',
  NUMBER_SERIES: '/v1/number-series',

  // Price List endpoints
  GEN_PRICE_LISTS: '/gen/v1/price-lists',
  PRICE_LISTS: '/v1/price-lists',

  // Criteria Type endpoints
  GEN_CRITERIA_TYPES: '/gen/v1/criteria-types',

  // Price Matrix endpoints
  GEN_PRICE_MATRICES: '/gen/v1/price-matrices',
  PRICE_MATRICES: '/v1/price-matrices',

  // Price Matrix Priority endpoints
  PRICE_MATRIX_PRIORITIES: '/v1/price-matrix-priorities',
  PRICE_MATRIX_PRIORITY_LIST: '/v1/price-matrix-priority-list',
  PRICE_MATRIX_PRIORITY_LIST_ITEM: (id: number) => `/v1/price-matrix-priority-list/${id}`,
  PRICE_MATRIX_PRIORITY: (id: number) => `/v1/price-matrices/${id}/priority`,

  // Promotion endpoints
  GEN_PROMOTIONS: '/gen/v1/promotions',
  PROMOTIONS: '/v1/promotions',

  // Audit Trail endpoints
  GEN_AUDIT_TRAILS: '/gen/v1/audit-trails',
  AUDIT_TRAILS: '/v1/audit-trails',

  // Employee endpoints
  EMPLOYEES: '/v1/employees',
  EMPLOYEE_TYPES: '/gen/v1/employee-types',

  // Supplier endpoints
  SUPPLIERS: '/v1/suppliers',

  // Sales team endpoints
  SALES_TEAMS: '/v1/sales-teams',

  // Salesman target endpoints
  SALESMAN_TARGETS: '/v1/salesman-targets',
  SALESMAN_TARGET_BY_ID: (id: number) => `/v1/salesman-targets/${id}`,
  SALESMAN_TARGET_ACTIVATE: (id: number) => `/v1/salesman-targets/${id}/activate`,
  SALESMAN_TARGET_CLOSE: (id: number) => `/v1/salesman-targets/${id}/close`,
  SALESMAN_TARGET_ACHIEVEMENT: (id: number) => `/v1/salesman-targets/${id}/achievement`,
  SALESMAN_TARGET_ACHIEVEMENT_ITEM: (id: number, itemId: number) =>
    `/v1/salesman-targets/${id}/achievement/items/${itemId}`,
  SALESMAN_TARGET_ACHIEVEMENT_SUMMARIES: '/v1/salesman-targets/achievement-summaries',
  SALESMAN_TARGET_CANDIDATES: '/v1/salesman-targets/candidates',
  SALESMAN_TARGET_ITEM_OPTIONS: '/v1/salesman-targets/item-options',
  SALESMAN_TARGET_CONFIGS: '/v1/salesman-target-configs',
  SALESMAN_TARGET_CONFIG_MY_BRANCH: '/v1/salesman-target-configs/my-branch',
  SALESMAN_TARGET_CONFIG_BY_BRANCH: (branchId: number) => `/v1/salesman-target-configs/${branchId}`,

  // Must sell list endpoints
  MUST_SELL_LISTS: '/v1/must-sell-lists',
  MUST_SELL_LIST_BY_ID: (id: number) => `/v1/must-sell-lists/${id}`,
  MUST_SELL_LIST_PUBLISH: (id: number) => `/v1/must-sell-lists/${id}/publish`,
  MUST_SELL_LIST_UNPUBLISH: (id: number) => `/v1/must-sell-lists/${id}/unpublish`,
  MUST_SELL_LIST_END_EARLY: (id: number) => `/v1/must-sell-lists/${id}/end-early`,
  MUST_SELL_LIST_DUPLICATE: (id: number) => `/v1/must-sell-lists/${id}/duplicate`,
  MUST_SELL_LISTS_PREVIEW: '/v1/must-sell-lists/preview',
  MUST_SELL_LISTS_CUSTOMERS: '/v1/must-sell-lists/customers',
  MUST_SELL_LISTS_PRODUCT_OPTIONS: '/v1/must-sell-lists/product-options',
  MUST_SELL_LIST_CONFIGS: '/v1/must-sell-list-configs',
  MUST_SELL_LIST_CONFIG_MY_BRANCH: '/v1/must-sell-list-configs/my-branch',
  MUST_SELL_LIST_CONFIG_BY_BRANCH: (branchId: number) => `/v1/must-sell-list-configs/${branchId}`,

  // Survey endpoints
  SURVEYS: '/v1/surveys',
  SURVEY_BY_ID: (id: number) => `/v1/surveys/${id}`,
  SURVEY_PUBLISH: (id: number) => `/v1/surveys/${id}/publish`,
  SURVEY_UNPUBLISH: (id: number) => `/v1/surveys/${id}/unpublish`,
  SURVEY_END_EARLY: (id: number) => `/v1/surveys/${id}/end-early`,
  SURVEY_DUPLICATE: (id: number) => `/v1/surveys/${id}/duplicate`,
  SURVEYS_PREVIEW: '/v1/surveys/preview',
  SURVEYS_CUSTOMERS: '/v1/surveys/customers',
  SURVEYS_PRODUCT_OPTIONS: '/v1/surveys/product-options',
  SURVEYS_COMPETITOR_GRID_PREVIEW: '/v1/surveys/competitor-grid-preview',
  SURVEYS_SALES_TEAM_OPTIONS: '/v1/surveys/sales-team-options',
  SURVEY_CONFIGS: '/v1/survey-configs',
  SURVEY_CONFIG_MY_BRANCH: '/v1/survey-configs/my-branch',
  SURVEY_CONFIG_BY_BRANCH: (branchId: number) => `/v1/survey-configs/${branchId}`,

  // Route and journey plan endpoints
  ROUTES: '/v1/routes',
  ROUTE_BY_ID: (id: number) => `/v1/routes/${id}`,
  ROUTES_SUMMARY: '/v1/routes/summary',
  ROUTES_UNROUTED_CUSTOMERS: '/v1/routes/unrouted-customers',
  ROUTES_CUSTOM_NEXT_MONTH: '/v1/routes/custom-next-month',
  ROUTES_COPY_NEXT_MONTH: '/v1/routes/custom-dates/copy-next-month',
  ROUTES_SALESMAN_LOAD: '/v1/routes/salesman-load',
  ROUTES_SALESMAN_LOAD_BULK: '/v1/routes/salesman-load/bulk',
  ROUTE_ACTIVATE: (id: number) => `/v1/routes/${id}/activate`,
  ROUTE_DEACTIVATE: (id: number) => `/v1/routes/${id}/deactivate`,
  ROUTE_LOAD: (id: number) => `/v1/routes/${id}/load`,
  ROUTE_HOLIDAY_CONFLICTS: (id: number) => `/v1/routes/${id}/holiday-conflicts`,
  ROUTE_CUSTOMER_OPTIONS: (id: number) => `/v1/routes/${id}/customer-options`,
  ROUTE_CUSTOMERS: (id: number) => `/v1/routes/${id}/customers`,
  ROUTE_CUSTOMERS_MOVE: (id: number) => `/v1/routes/${id}/customers/move`,
  ROUTE_CUSTOMERS_ORDER: (id: number) => `/v1/routes/${id}/customers/order`,
  ROUTE_CUSTOMER: (id: number, rcId: number) => `/v1/routes/${id}/customers/${rcId}`,
  ROUTE_CUSTOMER_DATES: (id: number, rcId: number) =>
    `/v1/routes/${id}/customers/${rcId}/custom-dates`,
  ROUTE_CUSTOMER_COPY_NEXT_MONTH: (id: number, rcId: number) =>
    `/v1/routes/${id}/customers/${rcId}/custom-dates/copy-next-month`,
  ROUTE_SALESMEN: (id: number) => `/v1/routes/${id}/salesmen`,
  ROUTE_SALESMAN: (id: number) => `/v1/routes/${id}/salesman`,
  ROUTE_SALESMAN_CANCEL_PENDING: (id: number) => `/v1/routes/${id}/salesman/cancel-pending`,
  JOURNEY_PLANS: '/v1/journey-plans',
  JOURNEY_PLAN_SALESMEN: '/v1/journey-plans/salesmen',
  JOURNEY_PLAN_STATUS: '/v1/journey-plans/status',
  JOURNEY_PLAN_REGENERATE: '/v1/journey-plans/regenerate',
  JOURNEY_PLAN_ADDITIONS: '/v1/journey-plans/additions',
  JOURNEY_PLAN_ADDITION: (id: number) => `/v1/journey-plans/additions/${id}`,
  JOURNEY_PLAN_CONFIGS: '/v1/journey-plan-configs',
  JOURNEY_PLAN_CONFIG_MY_BRANCH: '/v1/journey-plan-configs/my-branch',
  JOURNEY_PLAN_CONFIG_BY_BRANCH: (branchId: number) => `/v1/journey-plan-configs/${branchId}`,

  // Depot attendance (clock-in at the depot)
  DEPOT_ATTENDANCES: '/v1/depot-attendances',
  DEPOT_ATTENDANCE: (id: number) => `/v1/depot-attendances/${id}`,

  // Visits (journey plan rows with the visit made against each)
  VISITS: '/v1/visits',
  VISIT: (id: number) => `/v1/visits/${id}`,
  VISIT_CLOSE: (id: number) => `/v1/visits/${id}/close`,
  VISIT_DAYS: '/v1/visits/days',
  VISIT_DAY: (employeeId: number, date: string) => `/v1/visits/days/${employeeId}/${date}`,
  VISIT_DAYS_CLOSE: '/v1/visits/days/close',

  // Device binding endpoints (N-Force phones)
  DEVICE_BINDING: '/v1/device-binding',
  DEVICE_BINDING_SUMMARY: '/v1/device-binding/summary',
  DEVICE_BINDING_ACTIVATION_CODE: (employeeId: number) =>
    `/v1/device-binding/employees/${employeeId}/activation-code`,
  DEVICE_BINDING_ACTIVATION_CODE_SEND: (employeeId: number) =>
    `/v1/device-binding/employees/${employeeId}/activation-code/send`,
  DEVICE_BINDING_RESET_PIN: (employeeId: number) =>
    `/v1/device-binding/employees/${employeeId}/reset-pin`,
  DEVICE_BINDING_RESET_BINDING: (employeeId: number) =>
    `/v1/device-binding/employees/${employeeId}/reset-binding`,
  DEVICE_BINDING_BLOCK: (employeeId: number) => `/v1/device-binding/employees/${employeeId}/block`,
  DEVICE_BINDING_UNBLOCK: (blockId: number) => `/v1/device-binding/blocks/${blockId}/unblock`,
  DEVICE_BINDING_HISTORY: (employeeId: number) =>
    `/v1/device-binding/employees/${employeeId}/history`,
  DEVICE_BINDING_REQUEST: (deviceId: number) => `/v1/device-binding/requests/${deviceId}`,
  DEVICE_BINDING_CONFIGS_MY_COMPANY: '/v1/device-binding-configs/my-company',
  DEVICE_BINDING_CONFIGS: (companyId: number) => `/v1/device-binding-configs/${companyId}`,

  // Reason codes (master of answers the N-Force salesman picks)
  REASONS: '/v1/reasons',
  VISIT_RULES_COMPANY: (id: number) => `/v1/visit-rules/companies/${id}`,
  VISIT_RULES_COMPANY_TEAMS: (id: number) => `/v1/visit-rules/companies/${id}/teams`,
  VISIT_RULES_TEAM: (id: number) => `/v1/visit-rules/teams/${id}`,
  VISIT_RULES_EFFECTIVE: '/v1/visit-rules/effective',
  REASONS_REORDER: '/v1/reasons/reorder',

  // Competitor products: brands, products and the recommendations review queue
  COMPETITOR_BRANDS: '/v1/competitor-brands',
  DISPLAY_TYPES: '/v1/display-types',
  DISPLAY_TYPE_OPTIONS: '/v1/display-types/options',
  DISPLAY_TYPE_BY_ID: (id: number) => `/v1/display-types/${id}`,
  DISPLAY_PROGRAMS: '/v1/display-programs',
  DISPLAY_PROGRAM_CUSTOMER_OPTIONS: '/v1/display-programs/customer-options',
  DISPLAY_PROGRAM_BY_ID: (id: number) => `/v1/display-programs/${id}`,
  DISPLAY_PROGRAM_PUBLISH: (id: number) => `/v1/display-programs/${id}/publish`,
  DISPLAY_PROGRAM_UNPUBLISH: (id: number) => `/v1/display-programs/${id}/unpublish`,
  DISPLAY_PROGRAM_END_EARLY: (id: number) => `/v1/display-programs/${id}/end-early`,
  DISPLAY_PROGRAM_DUPLICATE: (id: number) => `/v1/display-programs/${id}/duplicate`,
  DISPLAY_PROGRAM_PARTICIPANTS: (id: number) => `/v1/display-programs/${id}/participants`,
  DISPLAY_PROGRAM_PARTICIPANT: (id: number, participantId: number) =>
    `/v1/display-programs/${id}/participants/${participantId}`,
  DISPLAY_PROGRAM_PARTICIPANT_EXIT: (id: number, participantId: number) =>
    `/v1/display-programs/${id}/participants/${participantId}/exit`,
  COMPETITOR_PRODUCTS: '/v1/competitor-products',
  COMPETITOR_PRODUCT_RECOMMENDATIONS: '/v1/competitor-product-recommendations',

  // File endpoints
  FILES: '/v1/files',

  // Customer master endpoints (new)
  GEN_CUSTOMER_OUTLET_TYPES: '/gen/v1/customer-outlet-types',
  GEN_CUSTOMER_CHANNELS: '/gen/v1/customer-channels',
  GEN_CUSTOMER_CATEGORIES: '/gen/v1/customer-categories',
  GEN_VEHICLE_ACCESSES: '/gen/v1/vehicle-accesses',

  // Customer V1 endpoint (new full-feature CRUD with child entities)
  CUSTOMERS_V1_FULL: '/v1/customers',

  // Warehouse endpoints
  GEN_WAREHOUSES: '/gen/v1/warehouses',

  // Vehicle endpoints
  GEN_VEHICLES: '/gen/v1/vehicles',
  GEN_VEHICLE_TYPES: '/gen/v1/vehicle-types',

  // Goods Receipt endpoints
  GOODS_RECEIPTS: '/v1/goods-receipts',
  GOODS_RECEIPT_BY_ID: (id: number) => `/v1/goods-receipts/${id}`,
  GEN_GOODS_RECEIPT_HEADERS: '/gen/v1/goods-receipt-headers',
  PURCHASE_ORDERS_AVAILABLE_FOR_RECEIPT: '/v1/purchase-orders/available-for-receipt',
  GOODS_RECEIPT_CONFIGS: '/v1/goods-receipt-configs',
  GOODS_RECEIPT_CONFIG_MY_BRANCH: '/v1/goods-receipt-configs/my-branch',
  GOODS_RECEIPT_CONFIG_BY_BRANCH: (branchId: number) => `/v1/goods-receipt-configs/${branchId}`,

  // AP Invoice endpoints
  AP_INVOICES: '/v1/ap-invoices',
  AP_INVOICE_BY_ID: (id: number) => `/v1/ap-invoices/${id}`,
  GEN_AP_INVOICE_HEADERS: '/gen/v1/ap-invoice-headers',
  AP_INVOICE_AVAILABLE_GRS: '/v1/goods-receipts/available-for-invoicing',
  AP_INVOICE_CONFIGS: '/v1/ap-invoice-configs',
  AP_INVOICE_CONFIG_MY_BRANCH: '/v1/ap-invoice-configs/my-branch',
  AP_INVOICE_CONFIG_BY_BRANCH: (branchId: number) => `/v1/ap-invoice-configs/${branchId}`,

  // Credit/Debit Note endpoints
  CREDIT_DEBIT_NOTES: '/v1/credit-debit-notes',
  CREDIT_DEBIT_NOTE_BY_ID: (id: number) => `/v1/credit-debit-notes/${id}`,
  GEN_CREDIT_DEBIT_NOTES: '/gen/v1/credit-debit-notes',
  CREDIT_DEBIT_NOTE_CONFIGS: '/v1/credit-debit-note-configs',
  CREDIT_DEBIT_NOTE_CONFIG_MY_BRANCH: '/v1/credit-debit-note-configs/my-branch',
  CREDIT_DEBIT_NOTE_CONFIG_BY_BRANCH: (branchId: number) =>
    `/v1/credit-debit-note-configs/${branchId}`,
  CORRECTION_CATEGORIES: '/gen/v1/correction-categories',
  AP_OUTSTANDING: '/v1/ap-outstanding',

  // AP Payment endpoints
  AP_PAYMENTS: '/v1/ap-payments',
  AP_PAYMENT_BY_ID: (id: number) => `/v1/ap-payments/${id}`,
  GEN_AP_PAYMENTS: '/gen/v1/ap-payments',
  AP_PAYMENT_CONFIGS: '/v1/ap-payment-configs',
  AP_PAYMENT_CONFIG_MY_BRANCH: '/v1/ap-payment-configs/my-branch',
  AP_PAYMENT_CONFIG_BY_BRANCH: (branchId: number) => `/v1/ap-payment-configs/${branchId}`,
  CASH_DEPOSITS: '/v1/cash-deposits',
  CASH_DEPOSIT_BY_ID: (id: number) => `/v1/cash-deposits/${id}`,
  CASH_DEPOSIT_MANIFEST_CANDIDATES: '/v1/cash-deposits/manifest-candidates',
  GEN_CASH_DEPOSITS: '/gen/v1/cash-deposits',
  GEN_CASH_DEPOSIT_CATEGORIES: '/gen/v1/cash-deposit-categories',
  CASH_DEPOSIT_CONFIGS: '/v1/cash-deposit-configs',
  CASH_DEPOSIT_CONFIG_MY_BRANCH: '/v1/cash-deposit-configs/my-branch',
  CASH_DEPOSIT_CONFIG_BY_BRANCH: (branchId: number) => `/v1/cash-deposit-configs/${branchId}`,
  BANK_SETTLEMENTS: '/v1/bank-settlements',
  BANK_SETTLEMENT_BY_ID: (id: number) => `/v1/bank-settlements/${id}`,
  GEN_BANK_SETTLEMENTS: '/gen/v1/bank-settlements',
  BANK_SETTLEMENT_GIRO_CANDIDATES: '/v1/bank-settlements/giro-clearing-candidates',
  GIRO_RECEIPTS: '/v1/giro-receipts',
  GIRO_RECEIPT_BY_ID: (id: number) => `/v1/giro-receipts/${id}`,
  GIRO_RECEIPT_VOID: (id: number) => `/v1/giro-receipts/${id}/void`,
  GEN_GIRO_RECEIPTS: '/gen/v1/giro-receipts',
  GIROS: '/v1/giros',
  GIRO_CLEARINGS: '/v1/giro-clearings',
  GIRO_CLEARING_BY_ID: (id: number) => `/v1/giro-clearings/${id}`,
  GIRO_CLEARING_RESULTS: (id: number) => `/v1/giro-clearings/${id}/results`,
  GEN_GIRO_CLEARINGS: '/gen/v1/giro-clearings',
  AR_OUTSTANDING: '/v1/ar-outstanding',
  AR_UNAPPLIED_CASH: '/v1/ar-unapplied-cash',
  AR_CREDIT_EXPOSURE: '/v1/ar-outstanding/credit-exposure',
  AR_CLEARINGS: '/v1/ar-clearings',
  AR_CLEARING_BY_ID: (id: number) => `/v1/ar-clearings/${id}`,
  AR_CLEARING_VOID: (id: number) => `/v1/ar-clearings/${id}/void`,
  GEN_AR_CLEARINGS: '/gen/v1/ar-clearings',
  PAYMENT_METHODS: '/gen/v1/payment-methods',
  BRANCH_BANK_ACCOUNTS: '/gen/v1/branch-bank-accounts',

  // Inventory endpoints
  GEN_INVENTORY_BALANCES: '/gen/v1/inventory-balances',
  INVENTORY_SUMMARY: '/v1/inventory/summary',

  // Booking Order endpoints
  BOOKING_ORDER_SALES_ORDERS: '/v1/booking-orders/sales-orders',
  BOOKING_ORDER_EVALUATE: '/v1/booking-orders/evaluate',
  BOOKING_ORDERS: '/v1/booking-orders',

  // Sales Order Config endpoints
  SALES_ORDER_CONFIGS: '/v1/sales-order-configs',
  SALES_ORDER_CONFIG_MY_BRANCH: '/v1/sales-order-configs/my-branch',
  SALES_ORDER_CONFIG_BY_BRANCH: (branchId: number) => `/v1/sales-order-configs/${branchId}`,

  // Booking Order Config endpoints
  BOOKING_ORDER_CONFIGS: '/v1/booking-order-configs',
  BOOKING_ORDER_CONFIG_MY_BRANCH: '/v1/booking-order-configs/my-branch',
  BOOKING_ORDER_CONFIG_BY_BRANCH: (branchId: number) => `/v1/booking-order-configs/${branchId}`,

  // Delivery Order endpoints
  DELIVERY_ORDERS: '/v1/delivery-orders',
  DELIVERY_ORDER_BY_ID: (id: number) => `/v1/delivery-orders/${id}`,
  DELIVERY_ORDER_CANCEL: (id: number) => `/v1/delivery-orders/${id}/cancel`,

  // Delivery Note endpoints
  DELIVERY_NOTES: '/v1/delivery-notes',
  DELIVERY_NOTE_BY_ID: (id: number) => `/v1/delivery-notes/${id}`,
  DELIVERY_NOTE_CANCEL: (id: number) => `/v1/delivery-notes/${id}/cancel`,
  DELIVERY_NOTE_AVAILABLE_DOS: '/v1/delivery-notes/available-delivery-orders',

  // Picking List endpoints
  PICKING_LISTS: '/v1/picking-lists',
  PICKING_LIST_BY_ID: (id: number) => `/v1/picking-lists/${id}`,

  // Invoice endpoints
  SALES_CREDIT_NOTES: '/v1/sales-credit-notes',
  SALES_CREDIT_NOTE_BY_ID: (id: number) => `/v1/sales-credit-notes/${id}`,
  SALES_CREDIT_NOTE_TAX_REFERENCE: (id: number) => `/v1/sales-credit-notes/${id}/tax-reference`,
  GEN_SALES_CREDIT_NOTES: '/gen/v1/sales-credit-notes',
  INVOICES: '/v1/invoices',
  INVOICE_BY_ID: (id: number) => `/v1/invoices/${id}`,

  // Goods Issue Note endpoints
  GOODS_ISSUE_NOTES: '/v1/goods-issue-notes',
  GOODS_ISSUE_NOTE_BY_ID: (id: number) => `/v1/goods-issue-notes/${id}`,
  GOODS_ISSUE_NOTE_AVAILABLE_PLS: '/v1/goods-issue-notes/available-picking-lists',

  // Delivery Confirmation endpoints
  DELIVERY_CONFIRMATIONS: '/v1/delivery-confirmations',
  DELIVERY_CONFIRMATION_BY_ID: (id: number) => `/v1/delivery-confirmations/${id}`,
  DELIVERY_CONFIRMATION_AVAILABLE_DNS: '/v1/delivery-confirmations/available-delivery-notes',
  DELIVERY_CONFIRMATION_CONFIRM_DO: (id: number, doId: number) =>
    `/v1/delivery-confirmations/${id}/delivery-orders/${doId}/confirm`,

  // Stock Movements endpoints
  STOCK_MOVEMENTS: '/v1/stock-movements',
  CANVASS_LOADINGS: '/v1/canvass-loadings',
  CANVASS_LOADING_BY_ID: (id: number) => `/v1/canvass-loadings/${id}`,
  CANVASS_LOADING_SEND: (id: number) => `/v1/canvass-loadings/${id}/send`,
  CANVASS_LOADING_CANCEL: (id: number) => `/v1/canvass-loadings/${id}/cancel`,
  CANVASS_LOADING_AVAILABLE_STOCK: '/v1/canvass-loadings/available-stock',
  CANVASS_UNLOADINGS: '/v1/canvass-unloadings',
  CANVASS_UNLOADING_BY_ID: (id: number) => `/v1/canvass-unloadings/${id}`,
  CANVASS_UNLOADING_POST: (id: number) => `/v1/canvass-unloadings/${id}/post`,
  CANVASS_UNLOADING_CANCEL: (id: number) => `/v1/canvass-unloadings/${id}/cancel`,
  CANVASS_UNLOADING_VAN_STOCK: '/v1/canvass-unloadings/van-stock',
  CANVASS_SALES: '/v1/canvass-sales',
  CANVASS_SALE_BY_ID: (id: number) => `/v1/canvass-sales/${id}`,
  CANVASS_SALE_VOID: (id: number) => `/v1/canvass-sales/${id}/void`,

  // Goods Return Note endpoints
  GOODS_RETURN_NOTES: '/v1/goods-return-notes',
  GOODS_RETURN_NOTE_BY_ID: (id: number) => `/v1/goods-return-notes/${id}`,
  GOODS_RETURN_NOTE_DRIVER_STOCK: '/v1/goods-return-notes/driver-stock',
  GOODS_RETURN_NOTE_AVAILABLE_DRIVERS: '/v1/goods-return-notes/available-drivers',

  // Sales Order Type endpoints
  GEN_SALES_ORDER_TYPES: '/gen/v1/sales-order-types',

  // Return Delivery Order endpoints
  RETURN_DELIVERY_ORDERS: '/v1/return-delivery-orders',

  // Purchase Orders
  PURCHASE_ORDERS: '/v1/purchase-orders',
  PURCHASE_ORDER_BY_ID: (id: number) => `/v1/purchase-orders/${id}`,
  GEN_PURCHASE_ORDER_HEADERS: '/gen/v1/purchase-order-headers',
  GEN_PURCHASE_ORDER_DETAILS: '/gen/v1/purchase-order-details',
  PURCHASE_ORDER_CONFIGS: '/v1/purchase-order-configs',
  PURCHASE_ORDER_CONFIG_MY_BRANCH: '/v1/purchase-order-configs/my-branch',
  PURCHASE_ORDER_CONFIG_BY_BRANCH: (branchId: number) => `/v1/purchase-order-configs/${branchId}`,

  // Chart of Accounts (Finance) endpoints
  CHART_OF_ACCOUNTS: '/v1/chart-of-accounts',
  CHART_OF_ACCOUNT_BY_ID: (id: number) => `/v1/chart-of-accounts/${id}`,
  CHART_OF_ACCOUNTS_TREE: '/v1/chart-of-accounts/tree',
  GEN_ACCOUNT_TYPES: '/gen/v1/account-types',
  GEN_CONTROL_ACCOUNT_TYPES: '/gen/v1/control-account-types',

  // Accounting Period (Finance) endpoints
  FISCAL_YEARS: '/v1/fiscal-years',
  FISCAL_YEAR_BY_ID: (id: number) => `/v1/fiscal-years/${id}`,
  FISCAL_YEAR_PERIODS: (id: number) => `/v1/fiscal-years/${id}/periods`,
  ACCOUNTING_PERIODS: '/v1/accounting-periods',
  ACCOUNTING_PERIODS_CURRENT: '/v1/accounting-periods/current',
  ACCOUNTING_PERIOD_OPEN: (id: number) => `/v1/accounting-periods/${id}/open`,
  ACCOUNTING_PERIOD_CLOSE: (id: number) => `/v1/accounting-periods/${id}/close`,
  ACCOUNTING_PERIOD_REQUEST_REOPEN: (id: number) => `/v1/accounting-periods/${id}/request-reopen`,
  ACCOUNTING_PERIOD_PERMANENT_CLOSE: (id: number) => `/v1/accounting-periods/${id}/permanent-close`,
  ACCOUNTING_PERIOD_REVERT_PERMANENT_CLOSE: (id: number) =>
    `/v1/accounting-periods/${id}/revert-permanent-close`,
  ACCOUNTING_PERIOD_CONFIG: (companyId: number) => `/v1/accounting-period-configs/${companyId}`,

  // Journal Config (Finance) endpoints
  JOURNAL_DOCUMENT_TYPES: '/v1/journal-document-types',
  JOURNAL_ROLES: '/v1/journal-roles',
  JOURNAL_DIMENSIONS: '/v1/journal-dimensions',
  JOURNAL_CONFIGS: '/v1/journal-configs',
  JOURNAL_CONFIG_BY_ID: (id: number) => `/v1/journal-configs/${id}`,
  JOURNAL_CONFIG_ACTIVATE: (id: number) => `/v1/journal-configs/${id}/activate`,
  JOURNAL_CONFIG_DEACTIVATE: (id: number) => `/v1/journal-configs/${id}/deactivate`,
  JOURNAL_CONFIG_ROLE_BASES: (id: number, roleId: number) =>
    `/v1/journal-configs/${id}/roles/${roleId}/bases`,
  JOURNAL_CONFIG_ROLE_GENERATE: (id: number, roleId: number) =>
    `/v1/journal-configs/${id}/roles/${roleId}/generate`,
  JOURNAL_CONFIG_ROLE_MAPPINGS: (id: number, roleId: number) =>
    `/v1/journal-configs/${id}/roles/${roleId}/mappings`,
  JOURNAL_CONFIG_ROLE_MAPPING_BY_ID: (id: number, roleId: number, mappingId: number) =>
    `/v1/journal-configs/${id}/roles/${roleId}/mappings/${mappingId}`,

  // Approval endpoints
  GEN_APPROVAL_FLOWS: '/gen/v1/approval-flows',
  APPROVAL_FLOWS: '/v1/approval-flows',
  APPROVAL_FLOW_BY_ID: (id: number) => `/v1/approval-flows/${id}`,
  APPROVAL_MODULES: '/v1/approval-modules',
  APPROVAL_REQUESTS: '/v1/approval-requests',
  APPROVAL_REQUESTS_PENDING_ME: '/v1/approval-requests/pending-me',
  APPROVAL_REQUEST_APPROVE: (id: number) => `/v1/approval-requests/${id}/approve`,
  APPROVAL_REQUEST_REJECT: (id: number) => `/v1/approval-requests/${id}/reject`,
  APPROVAL_REQUEST_CANCEL: (id: number) => `/v1/approval-requests/${id}/cancel`,
  APPROVAL_REQUEST_BY_REFERENCE: (moduleKey: string, referenceId: number) =>
    `/v1/approval-requests/by-reference/${moduleKey}/${referenceId}`,
} as const

// Type for API endpoints (useful for validation)
export type ApiEndpoint = (typeof API_ENDPOINTS)[keyof typeof API_ENDPOINTS]
