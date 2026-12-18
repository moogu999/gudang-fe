import { PERMISSIONS, type PermissionId } from '@/constants'
import { CONFIG_TABS } from '@/views/configs/configTabs'

type MenuLeaf = {
  label: string
  labelKey: string
  route: string
  permissionsAny?: PermissionId[]
}

/** A sidebar section: a group of leaves, or a top-level item with its own route. */
type MenuSection = {
  label: string
  labelKey: string
  icon: string
  route?: string
  items?: MenuLeaf[]
}

/**
 * Main navigation menu configuration
 *
 * Each menu item includes a `labelKey` for i18n translation.
 * The `label` field is kept for backwards compatibility and as a fallback.
 */
const mainMenu: MenuSection[] = [
  {
    label: 'HR',
    labelKey: 'navigation.hr',
    icon: 'pi pi-id-card',
    items: [
      {
        label: 'Employees',
        labelKey: 'navigation.employees',
        route: '/employees',
      },
    ],
  },
  {
    label: 'Organizations',
    labelKey: 'navigation.organizations',
    icon: 'pi pi-building',
    items: [
      {
        label: 'Companies',
        labelKey: 'navigation.companies',
        route: '/companies',
      },
      {
        label: 'Branches',
        labelKey: 'navigation.branches',
        route: '/branches',
      },
      {
        label: 'Branch Bank Accounts',
        labelKey: 'navigation.branchBankAccounts',
        route: '/branch-bank-accounts',
      },
      {
        label: 'Departments',
        labelKey: 'navigation.departments',
        route: '/departments',
      },
      {
        label: 'Divisions',
        labelKey: 'navigation.divisions',
        route: '/divisions',
      },
      {
        label: 'Sales Organizations',
        labelKey: 'navigation.salesOrganizations',
        route: '/sales-organizations',
      },
      {
        label: 'Sales Teams',
        labelKey: 'navigation.salesTeams',
        route: '/sales-teams',
      },
      {
        label: 'Device Binding',
        labelKey: 'navigation.deviceBinding',
        route: '/device-binding',
      },
      {
        label: 'Reasons',
        labelKey: 'navigation.reasons',
        route: '/reasons',
      },
      {
        label: 'Visit Rules',
        labelKey: 'navigation.visitRules',
        route: '/visit-rules',
      },
      {
        label: 'Competitor Products',
        labelKey: 'navigation.competitorProducts',
        route: '/competitor-products',
      },
      {
        label: 'Competitor Brands',
        labelKey: 'navigation.competitorBrands',
        route: '/competitor-brands',
      },
      {
        label: 'Display Types',
        labelKey: 'navigation.displayTypes',
        route: '/display-types',
      },
    ],
  },
  {
    label: 'Customers',
    labelKey: 'navigation.customers',
    icon: 'pi pi-users',
    items: [
      {
        label: 'Customer',
        labelKey: 'navigation.customers',
        route: '/customers',
      },
      {
        label: 'Customer Label Definitions',
        labelKey: 'navigation.customerLabelDefinitions',
        route: '/customer-label-definitions',
      },
    ],
  },
  {
    label: 'Products',
    labelKey: 'navigation.products',
    icon: 'pi pi-box',
    items: [
      {
        label: 'Products',
        labelKey: 'navigation.products',
        route: '/products',
      },
      {
        label: 'Unit of Measurements',
        labelKey: 'navigation.unitOfMeasurements',
        route: '/unit-of-measurements',
      },
      {
        label: 'UOM Groups',
        labelKey: 'navigation.uomGroups',
        route: '/uom-groups',
      },
      {
        label: 'Product Label Definitions',
        labelKey: 'navigation.productLabelDefinitions',
        route: '/product-label-definitions',
      },
    ],
  },
  {
    label: 'Fleet',
    labelKey: 'navigation.fleet',
    icon: 'pi pi-truck',
    items: [
      {
        label: 'Vehicles',
        labelKey: 'navigation.vehicles',
        route: '/vehicles',
      },
    ],
  },
  {
    label: 'Inventory',
    labelKey: 'navigation.inventory',
    icon: 'pi pi-warehouse',
    items: [
      {
        label: 'Warehouses',
        labelKey: 'navigation.warehouses',
        route: '/warehouses',
      },
      {
        label: 'Goods Receipts',
        labelKey: 'navigation.goodsReceipts',
        route: '/goods-receipts',
      },
      {
        label: 'Canvass',
        labelKey: 'navigation.canvass',
        route: '/canvass',
        permissionsAny: [
          PERMISSIONS.CANVASS_LOADING_READ,
          PERMISSIONS.CANVASS_UNLOADING_READ,
          PERMISSIONS.CANVASS_SALE_READ,
        ],
      },
      {
        label: 'Inventory Status',
        labelKey: 'navigation.inventoryStatus',
        route: '/inventory-status',
      },
      {
        label: 'Stock Movements',
        labelKey: 'navigation.stockMovements',
        route: '/stock-movements',
      },
    ],
  },
  {
    label: 'Pricing',
    labelKey: 'navigation.pricing',
    icon: 'pi pi-tag',
    items: [
      {
        label: 'Price Lists',
        labelKey: 'navigation.priceLists',
        route: '/price-lists',
      },
      {
        label: 'Price Matrices',
        labelKey: 'navigation.priceMatrices',
        route: '/price-matrices',
      },
      {
        label: 'Price Matrix Priority',
        labelKey: 'navigation.priceMatrixPriorities',
        route: '/price-matrix-priorities',
      },
    ],
  },
  {
    label: 'Sales',
    labelKey: 'navigation.sales',
    icon: 'pi pi-shopping-cart',
    items: [
      {
        label: 'Sales Orders',
        labelKey: 'navigation.salesOrders',
        route: '/sales-orders',
      },
      {
        label: 'Salesman Targets',
        labelKey: 'navigation.salesmanTargets',
        route: '/salesman-targets',
      },
      {
        label: 'Must Sell List',
        labelKey: 'navigation.mustSellLists',
        route: '/must-sell-lists',
      },
      {
        label: 'Display Programs',
        labelKey: 'navigation.displayPrograms',
        route: '/display-programs',
      },
      {
        label: 'Surveys',
        labelKey: 'navigation.surveys',
        route: '/surveys',
      },
      {
        label: 'Routes',
        labelKey: 'navigation.routes',
        route: '/routes',
      },
      {
        label: 'Journey Plans',
        labelKey: 'navigation.journeyPlans',
        route: '/journey-plans',
      },
      {
        label: 'Depot Attendance',
        labelKey: 'navigation.depotAttendance',
        route: '/depot-attendance',
      },
      {
        label: 'Visits',
        labelKey: 'navigation.visits',
        route: '/visits',
      },
      {
        label: 'Booking Orders',
        labelKey: 'navigation.bookingOrders',
        route: '/booking-orders',
      },
      {
        label: 'Delivery Orders',
        labelKey: 'navigation.deliveryOrders',
        route: '/delivery-orders',
      },
      {
        label: 'Return Delivery Orders',
        labelKey: 'navigation.returnDeliveryOrders',
        route: '/return-delivery-orders/create',
      },
      {
        label: 'Delivery Notes',
        labelKey: 'navigation.deliveryNotes',
        route: '/delivery-notes',
      },
      {
        label: 'Picking Lists',
        labelKey: 'navigation.pickingLists',
        route: '/picking-lists',
      },
      {
        label: 'Goods Issue Notes',
        labelKey: 'navigation.goodsIssueNotes',
        route: '/goods-issue-notes',
      },
      {
        label: 'Delivery Confirmations',
        labelKey: 'navigation.deliveryConfirmations',
        route: '/delivery-confirmations',
      },
      {
        label: 'Goods Return Notes',
        labelKey: 'navigation.goodsReturnNotes',
        route: '/goods-return-notes',
      },
      {
        label: 'Invoices',
        labelKey: 'navigation.invoices',
        route: '/invoices',
      },
      {
        label: 'Sales Credit Notes',
        labelKey: 'navigation.salesCreditNotes',
        route: '/sales-credit-notes',
      },
      {
        label: 'Promotions',
        labelKey: 'navigation.promotions',
        route: '/promotions',
      },
    ],
  },
  {
    label: 'Purchasing',
    labelKey: 'navigation.purchasing',
    icon: 'pi pi-shopping-bag',
    items: [
      {
        label: 'Purchase Orders',
        labelKey: 'navigation.purchaseOrders',
        route: '/purchase-orders',
      },
      {
        label: 'AP Invoices',
        labelKey: 'navigation.apInvoices',
        route: '/ap-invoices',
      },
      {
        label: 'Credit/Debit Notes',
        labelKey: 'navigation.creditDebitNotes',
        route: '/credit-debit-notes',
      },
      {
        label: 'AP Outstanding',
        labelKey: 'navigation.apOutstanding',
        route: '/ap-outstanding',
      },
      {
        label: 'AP Payments',
        labelKey: 'navigation.apPayments',
        route: '/ap-payments',
      },
      {
        label: 'Term of Payment',
        labelKey: 'navigation.paymentTerms',
        route: '/payment-terms',
      },
      {
        label: 'Correction Categories',
        labelKey: 'navigation.correctionCategories',
        route: '/correction-categories',
      },
      {
        label: 'Payment Methods',
        labelKey: 'navigation.paymentMethods',
        route: '/payment-methods',
      },
      {
        label: 'Suppliers',
        labelKey: 'navigation.suppliers',
        route: '/suppliers',
      },
    ],
  },
  {
    label: 'Finance',
    labelKey: 'navigation.finance',
    icon: 'pi pi-wallet',
    items: [
      {
        label: 'Chart of Accounts',
        labelKey: 'navigation.chartOfAccounts',
        route: '/chart-of-accounts',
      },
      {
        label: 'Accounting Periods',
        labelKey: 'navigation.accountingPeriods',
        route: '/accounting-periods',
      },
      {
        label: 'Journal Config',
        labelKey: 'navigation.journalConfig',
        route: '/journal-config',
      },
      {
        label: 'Cash Deposits',
        labelKey: 'navigation.cashDeposits',
        route: '/cash-deposits',
      },
      {
        label: 'Bank Settlements',
        labelKey: 'navigation.bankSettlements',
        route: '/bank-settlements',
      },
      {
        label: 'Giro',
        labelKey: 'navigation.giro',
        route: '/giro',
        permissionsAny: [PERMISSIONS.GIRO_RECEIPT_READ, PERMISSIONS.GIRO_CLEARING_READ],
      },
      {
        label: 'AR Clearing',
        labelKey: 'navigation.arClearings',
        route: '/ar-clearings',
      },
    ],
  },
  {
    label: 'Approvals',
    labelKey: 'navigation.approvals',
    icon: 'pi pi-check-square',
    items: [
      {
        label: 'My Approvals',
        labelKey: 'navigation.myApprovals',
        route: '/my-approvals',
      },
      {
        label: 'Approval Flows',
        labelKey: 'navigation.approvalFlows',
        route: '/approval-flows',
      },
    ],
  },
  {
    label: 'Access Controls',
    labelKey: 'navigation.accessControls',
    icon: 'pi pi-lock',
    items: [
      {
        label: 'Users',
        labelKey: 'navigation.users',
        route: '/users',
      },
      {
        label: 'Roles',
        labelKey: 'navigation.roles',
        route: '/roles',
      },
      {
        label: 'Permissions',
        labelKey: 'navigation.permissions',
        route: '/permissions',
      },
      {
        label: 'Audit Trails',
        labelKey: 'navigation.auditTrails',
        route: '/audit-trails',
      },
    ],
  },
  {
    label: 'Settings',
    labelKey: 'navigation.settings',
    icon: 'pi pi-cog',
    items: [
      {
        label: 'Number Series',
        labelKey: 'navigation.numberSeries',
        route: '/number-series',
      },
      {
        label: 'Config',
        labelKey: 'navigation.configs',
        route: '/configs',
        // Every config tab's read permission, plus CACHE_CLEAR: the clear-cache button
        // lives on this page but is not a tab, so it cannot come from CONFIG_TABS.
        permissionsAny: [...CONFIG_TABS.map((tab) => tab.readPermission), PERMISSIONS.CACHE_CLEAR],
      },
    ],
  },
]

export { mainMenu }
