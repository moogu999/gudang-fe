import { watch } from 'vue'
import { createRouter, createWebHistory, type RouteLocationNormalized } from 'vue-router'
import { useAuthStore } from '@/stores'
import { PERMISSIONS } from '@/constants'
import i18n from '@/i18n'
import { canEnterRoute, deniedRedirect } from './routeAccess'

declare module 'vue-router' {
  interface RouteMeta {
    requiresAuth?: boolean
    requiredPermission?: number
    /** Permission required to create/edit/delete on this screen. No route-level notion
     * of "write" existed before this; see item E of permission-gating-hardening-fe.md. */
    requiredWritePermission?: number
    /** A document detail page an approver may open from Persetujuan Saya without
     * `requiredPermission`. See `canEnterRoute` in ./routeAccess.ts. */
    approverReadable?: boolean
    /** i18n key resolved as the page/entity name (usually a `navigation.*` or `pageTitle.*` key). */
    titleKey?: string
    /** Optional verb composed with the entity name via `pageTitle.*` (e.g. action 'create' on entity 'Customers' → "Create Customers"). */
    titleAction?: 'create' | 'edit' | 'view'
  }
}

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    // Auth routes (no layout)
    {
      path: '/sign-in',
      name: 'SignIn',
      component: () => import('@/views/auth/SignInView.vue'),
      meta: { requiresAuth: false, titleKey: 'pageTitle.signIn' },
    },

    // Print routes (no layout, requires auth)
    {
      path: '/delivery-orders/:id/print',
      name: 'DeliveryOrderPrint',
      component: () => import('@/views/delivery-orders/DeliveryOrderPrintView.vue'),
      meta: {
        requiresAuth: true,
        requiredPermission: PERMISSIONS.DELIVERY_ORDER_READ,
        titleKey: 'navigation.deliveryOrders',
        titleAction: 'view',
      },
    },

    // Protected routes (with MainLayout)
    {
      path: '/',
      component: () => import('@/layouts/MainLayout.vue'),
      meta: { requiresAuth: true },
      children: [
        {
          path: '',
          name: 'Home',
          component: () => import('@/views/home/HomeView.vue'),
          meta: { titleKey: 'navigation.home' },
        },
        {
          path: 'users',
          name: 'Users',
          component: () => import('@/views/users/UsersView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.USER_READ,
            requiredWritePermission: PERMISSIONS.USER_WRITE,
            titleKey: 'navigation.users',
          },
        },
        {
          path: 'roles',
          name: 'Roles',
          component: () => import('@/views/roles/RolesView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.ROLE_READ,
            requiredWritePermission: PERMISSIONS.ROLE_WRITE,
            titleKey: 'navigation.roles',
          },
        },
        {
          path: 'permissions',
          name: 'Permissions',
          component: () => import('@/views/permissions/PermissionsView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.PERMISSION_READ,
            titleKey: 'navigation.permissions',
          },
        },
        {
          path: 'branches',
          name: 'Branches',
          component: () => import('@/views/branches/BranchesView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.BRANCH_READ,
            requiredWritePermission: PERMISSIONS.BRANCH_WRITE,
            titleKey: 'navigation.branches',
          },
        },
        {
          path: 'companies',
          name: 'Companies',
          component: () => import('@/views/companies/CompaniesView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.COMPANY_READ,
            requiredWritePermission: PERMISSIONS.COMPANY_WRITE,
            titleKey: 'navigation.companies',
          },
        },
        {
          path: 'departments',
          name: 'Departments',
          component: () => import('@/views/departments/DepartmentsView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.DEPARTMENT_READ,
            requiredWritePermission: PERMISSIONS.DEPARTMENT_WRITE,
            titleKey: 'navigation.departments',
          },
        },
        {
          path: 'divisions',
          name: 'Divisions',
          component: () => import('@/views/divisions/DivisionsView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.DIVISION_READ,
            requiredWritePermission: PERMISSIONS.DIVISION_WRITE,
            titleKey: 'navigation.divisions',
          },
        },
        {
          path: 'sales-organizations',
          name: 'SalesOrganizations',
          component: () => import('@/views/salesOrganizations/SalesOrganizationsView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.SALES_ORGANIZATION_READ,
            requiredWritePermission: PERMISSIONS.SALES_ORGANIZATION_WRITE,
            titleKey: 'navigation.salesOrganizations',
          },
        },
        {
          path: 'sales-teams',
          name: 'SalesTeams',
          component: () => import('@/views/sales-teams/SalesTeamsView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.SALES_TEAM_READ,
            requiredWritePermission: PERMISSIONS.SALES_TEAM_WRITE,
            titleKey: 'navigation.salesTeams',
          },
        },
        {
          path: 'sales-teams/create',
          name: 'SalesTeamCreate',
          component: () => import('@/views/sales-teams/SalesTeamCreateView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.SALES_TEAM_WRITE,
            titleKey: 'navigation.salesTeams',
            titleAction: 'create',
          },
        },
        {
          // Read permission only: without write the page renders read-only.
          path: 'sales-teams/:id/edit',
          name: 'SalesTeamEdit',
          component: () => import('@/views/sales-teams/SalesTeamEditView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.SALES_TEAM_READ,
            titleKey: 'navigation.salesTeams',
            titleAction: 'edit',
          },
        },
        {
          path: 'routes',
          name: 'Routes',
          component: () => import('@/views/routes/RoutesView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.ROUTE_READ,
            requiredWritePermission: PERMISSIONS.ROUTE_WRITE,
            titleKey: 'navigation.routes',
          },
        },
        {
          path: 'routes/create',
          name: 'RouteCreate',
          component: () => import('@/views/routes/RouteCreateView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.ROUTE_WRITE,
            titleKey: 'navigation.routes',
            titleAction: 'create',
          },
        },
        {
          // Read permission only: without write the page renders read-only.
          path: 'routes/:id/edit',
          name: 'RouteEdit',
          component: () => import('@/views/routes/RouteEditView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.ROUTE_READ,
            titleKey: 'navigation.routes',
            titleAction: 'edit',
          },
        },
        {
          path: 'journey-plans',
          name: 'JourneyPlans',
          component: () => import('@/views/journey-plans/JourneyPlansView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.JOURNEY_PLAN_READ,
            requiredWritePermission: PERMISSIONS.JOURNEY_PLAN_WRITE,
            titleKey: 'navigation.journeyPlans',
          },
        },
        {
          path: 'depot-attendance',
          name: 'DepotAttendance',
          component: () => import('@/views/depot-attendance/DepotAttendanceView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.ATTENDANCE_READ,
            titleKey: 'navigation.depotAttendance',
          },
        },
        {
          path: 'visits',
          name: 'Visits',
          component: () => import('@/views/visits/VisitsView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.VISIT_READ,
            titleKey: 'navigation.visits',
          },
        },
        {
          path: 'salesman-targets',
          name: 'SalesmanTargets',
          component: () => import('@/views/salesman-targets/SalesmanTargetsView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.SALESMAN_TARGET_READ,
            requiredWritePermission: PERMISSIONS.SALESMAN_TARGET_WRITE,
            titleKey: 'navigation.salesmanTargets',
          },
        },
        {
          path: 'salesman-targets/create',
          name: 'SalesmanTargetCreate',
          component: () => import('@/views/salesman-targets/SalesmanTargetCreateView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.SALESMAN_TARGET_WRITE,
            titleKey: 'navigation.salesmanTargets',
            titleAction: 'create',
          },
        },
        {
          // Read permission only: without write the page renders read-only.
          path: 'salesman-targets/:id/edit',
          name: 'SalesmanTargetEdit',
          component: () => import('@/views/salesman-targets/SalesmanTargetEditView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.SALESMAN_TARGET_READ,
            titleKey: 'navigation.salesmanTargets',
            titleAction: 'edit',
          },
        },
        {
          path: 'must-sell-lists',
          name: 'MustSellLists',
          component: () => import('@/views/must-sell-lists/MustSellListsView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.MSL_READ,
            requiredWritePermission: PERMISSIONS.MSL_WRITE,
            titleKey: 'navigation.mustSellLists',
          },
        },
        {
          path: 'must-sell-lists/create',
          name: 'MustSellListCreate',
          component: () => import('@/views/must-sell-lists/MustSellListCreateView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.MSL_WRITE,
            titleKey: 'navigation.mustSellLists',
            titleAction: 'create',
          },
        },
        {
          // Read permission only: without write the page renders read-only.
          path: 'must-sell-lists/:id/edit',
          name: 'MustSellListEdit',
          component: () => import('@/views/must-sell-lists/MustSellListEditView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.MSL_READ,
            titleKey: 'navigation.mustSellLists',
            titleAction: 'edit',
          },
        },
        {
          path: 'surveys',
          name: 'Surveys',
          component: () => import('@/views/surveys/SurveysView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.SURVEY_READ,
            titleKey: 'navigation.surveys',
          },
        },
        {
          path: 'surveys/create',
          name: 'SurveyCreate',
          component: () => import('@/views/surveys/SurveyCreateView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.SURVEY_WRITE,
            titleKey: 'navigation.surveys',
            titleAction: 'create',
          },
        },
        {
          // Read permission only: without write the page renders read-only.
          path: 'surveys/:id/edit',
          name: 'SurveyEdit',
          component: () => import('@/views/surveys/SurveyEditView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.SURVEY_READ,
            titleKey: 'navigation.surveys',
            titleAction: 'edit',
          },
        },
        {
          path: 'display-types',
          name: 'DisplayTypes',
          component: () => import('@/views/display-types/DisplayTypesView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.DISPLAY_TYPE_READ,
            requiredWritePermission: PERMISSIONS.DISPLAY_TYPE_WRITE,
            titleKey: 'navigation.displayTypes',
          },
        },
        {
          path: 'display-programs',
          name: 'DisplayPrograms',
          component: () => import('@/views/display-programs/DisplayProgramsView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.DISPLAY_PROGRAM_READ,
            requiredWritePermission: PERMISSIONS.DISPLAY_PROGRAM_WRITE,
            titleKey: 'navigation.displayPrograms',
          },
        },
        {
          path: 'display-programs/create',
          name: 'DisplayProgramCreate',
          component: () => import('@/views/display-programs/DisplayProgramCreateView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.DISPLAY_PROGRAM_WRITE,
            titleKey: 'navigation.displayPrograms',
            titleAction: 'create',
          },
        },
        {
          // Read permission only: without write the page renders read-only.
          path: 'display-programs/:id/edit',
          name: 'DisplayProgramEdit',
          component: () => import('@/views/display-programs/DisplayProgramEditView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.DISPLAY_PROGRAM_READ,
            titleKey: 'navigation.displayPrograms',
            titleAction: 'edit',
          },
        },
        {
          path: 'device-binding',
          name: 'DeviceBinding',
          component: () => import('@/views/device-binding/DeviceBindingView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.DEVICE_BINDING_READ,
            requiredWritePermission: PERMISSIONS.DEVICE_BINDING_WRITE,
            titleKey: 'navigation.deviceBinding',
          },
        },
        {
          path: 'reasons',
          name: 'Reasons',
          component: () => import('@/views/reasons/ReasonsView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.REASON_READ,
            requiredWritePermission: PERMISSIONS.REASON_WRITE,
            titleKey: 'navigation.reasons',
          },
        },
        {
          path: 'visit-rules',
          name: 'VisitRules',
          component: () => import('@/views/visit-rules/VisitRulesView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.VISIT_RULE_READ,
            requiredWritePermission: PERMISSIONS.VISIT_RULE_WRITE,
            titleKey: 'navigation.visitRules',
          },
        },
        {
          path: 'competitor-brands',
          name: 'CompetitorBrands',
          component: () => import('@/views/competitor-brands/CompetitorBrandsView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.COMPETITOR_BRAND_READ,
            requiredWritePermission: PERMISSIONS.COMPETITOR_BRAND_WRITE,
            titleKey: 'navigation.competitorBrands',
          },
        },
        {
          path: 'competitor-products',
          name: 'CompetitorProducts',
          component: () => import('@/views/competitor-products/CompetitorProductsView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.COMPETITOR_PRODUCT_READ,
            requiredWritePermission: PERMISSIONS.COMPETITOR_PRODUCT_WRITE,
            titleKey: 'navigation.competitorProducts',
          },
        },
        {
          path: 'competitor-products/create',
          name: 'CompetitorProductCreate',
          component: () => import('@/views/competitor-products/CompetitorProductCreateView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.COMPETITOR_PRODUCT_WRITE,
            titleKey: 'navigation.competitorProducts',
            titleAction: 'create',
          },
        },
        {
          // Read permission only: without write the page renders read-only.
          path: 'competitor-products/:id/edit',
          name: 'CompetitorProductEdit',
          component: () => import('@/views/competitor-products/CompetitorProductEditView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.COMPETITOR_PRODUCT_READ,
            titleKey: 'navigation.competitorProducts',
            titleAction: 'edit',
          },
        },
        {
          path: 'customers',
          name: 'Customers',
          component: () => import('@/views/customers/CustomersView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.CUSTOMER_READ,
            requiredWritePermission: PERMISSIONS.CUSTOMER_WRITE,
            titleKey: 'navigation.customers',
          },
        },
        {
          path: 'customers/create',
          name: 'CustomerCreate',
          component: () => import('@/views/customers/CustomerCreateView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.CUSTOMER_WRITE,
            titleKey: 'navigation.customers',
            titleAction: 'create',
          },
        },
        {
          path: 'customers/:id/edit',
          name: 'CustomerEdit',
          component: () => import('@/views/customers/CustomerEditView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.CUSTOMER_WRITE,
            titleKey: 'navigation.customers',
            titleAction: 'edit',
          },
        },
        {
          path: 'customers/:id',
          name: 'CustomerDetail',
          component: () => import('@/views/customers/CustomerDetailView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.CUSTOMER_READ,
            titleKey: 'navigation.customers',
            titleAction: 'view',
          },
        },
        {
          path: 'customer-label-definitions',
          name: 'CustomerLabelDefinitions',
          component: () =>
            import('@/views/customer-label-definitions/CustomerLabelDefinitionView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.CUSTOMER_LABEL_DEFINITION_READ,
            requiredWritePermission: PERMISSIONS.CUSTOMER_LABEL_DEFINITION_WRITE,
            titleKey: 'navigation.customerLabelDefinitions',
          },
        },
        {
          path: 'products',
          name: 'Products',
          component: () => import('@/views/products/ProductsView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.PRODUCT_READ,
            requiredWritePermission: PERMISSIONS.PRODUCT_WRITE,
            titleKey: 'navigation.products',
          },
        },
        {
          path: 'product-label-definitions',
          name: 'ProductLabelDefinitions',
          component: () =>
            import('@/views/product-label-definitions/ProductLabelDefinitionsView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.PRODUCT_LABEL_DEFINITION_READ,
            requiredWritePermission: PERMISSIONS.PRODUCT_LABEL_DEFINITION_WRITE,
            titleKey: 'navigation.productLabelDefinitions',
          },
        },
        {
          path: 'unit-of-measurements',
          name: 'UnitOfMeasurements',
          component: () => import('@/views/unit-of-measurements/UnitOfMeasurementsView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.UNIT_OF_MEASUREMENT_READ,
            requiredWritePermission: PERMISSIONS.UNIT_OF_MEASUREMENT_WRITE,
            titleKey: 'navigation.unitOfMeasurements',
          },
        },
        {
          path: 'uom-groups',
          name: 'UomGroups',
          component: () => import('@/views/uom-groups/UomGroupsView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.UOM_GROUP_READ,
            requiredWritePermission: PERMISSIONS.UOM_GROUP_WRITE,
            titleKey: 'navigation.uomGroups',
          },
        },
        {
          path: 'booking-orders',
          name: 'BookingOrders',
          component: () => import('@/views/booking-orders/BookingOrdersView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.BOOKING_ORDER_READ,
            titleKey: 'navigation.bookingOrders',
          },
        },
        {
          path: 'delivery-orders',
          name: 'DeliveryOrders',
          component: () => import('@/views/delivery-orders/DeliveryOrdersView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.DELIVERY_ORDER_READ,
            titleKey: 'navigation.deliveryOrders',
          },
        },
        {
          path: 'delivery-orders/:id',
          name: 'DeliveryOrderDetail',
          component: () => import('@/views/delivery-orders/DeliveryOrderDetailView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.DELIVERY_ORDER_READ,
            titleKey: 'navigation.deliveryOrders',
            titleAction: 'view',
          },
        },
        {
          path: 'sales-orders',
          name: 'SalesOrders',
          component: () => import('@/views/sales-orders/SalesOrdersView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.SALES_ORDER_READ,
            requiredWritePermission: PERMISSIONS.SALES_ORDER_WRITE,
            titleKey: 'navigation.salesOrders',
          },
        },
        {
          path: 'sales-orders/create',
          name: 'SalesOrderCreate',
          component: () => import('@/views/sales-orders/SalesOrderCreateView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.SALES_ORDER_WRITE,
            titleKey: 'navigation.salesOrders',
            titleAction: 'create',
          },
        },
        {
          path: 'sales-orders/:id/edit',
          name: 'SalesOrderEdit',
          component: () => import('@/views/sales-orders/SalesOrderEditView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.SALES_ORDER_WRITE,
            titleKey: 'navigation.salesOrders',
            titleAction: 'edit',
          },
        },
        {
          path: 'sales-orders/:id',
          name: 'SalesOrderDetail',
          component: () => import('@/views/sales-orders/SalesOrderDetailView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.SALES_ORDER_READ,
            approverReadable: true,
            titleKey: 'navigation.salesOrders',
            titleAction: 'view',
          },
        },
        {
          path: 'return-delivery-orders/create',
          name: 'ReturnDeliveryOrderCreate',
          component: () =>
            import('@/views/return-delivery-orders/ReturnDeliveryOrderCreateView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.DELIVERY_ORDER_WRITE,
            titleKey: 'navigation.returnDeliveryOrders',
            titleAction: 'create',
          },
        },
        {
          path: 'number-series',
          name: 'NumberSeries',
          component: () => import('@/views/number-series/NumberSeriesView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.NUMBER_SERIES_READ,
            requiredWritePermission: PERMISSIONS.NUMBER_SERIES_WRITE,
            titleKey: 'navigation.numberSeries',
          },
        },
        {
          path: 'price-lists',
          name: 'PriceLists',
          component: () => import('@/views/price-lists/PriceListsView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.PRICE_LIST_READ,
            requiredWritePermission: PERMISSIONS.PRICE_LIST_WRITE,
            titleKey: 'navigation.priceLists',
          },
        },
        {
          path: 'price-lists/create',
          name: 'PriceListCreate',
          component: () => import('@/views/price-lists/PriceListCreateView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.PRICE_LIST_WRITE,
            titleKey: 'navigation.priceLists',
            titleAction: 'create',
          },
        },
        {
          path: 'price-lists/:id/edit',
          name: 'PriceListEdit',
          component: () => import('@/views/price-lists/PriceListEditView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.PRICE_LIST_WRITE,
            titleKey: 'navigation.priceLists',
            titleAction: 'edit',
          },
        },
        {
          path: 'price-lists/:id',
          name: 'PriceListDetail',
          component: () => import('@/views/price-lists/PriceListDetailView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.PRICE_LIST_READ,
            titleKey: 'navigation.priceLists',
            titleAction: 'view',
          },
        },
        {
          path: 'price-matrices',
          name: 'PriceMatrices',
          component: () => import('@/views/price-matrices/PriceMatricesView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.PRICE_MATRIX_READ,
            requiredWritePermission: PERMISSIONS.PRICE_MATRIX_WRITE,
            titleKey: 'navigation.priceMatrices',
          },
        },
        {
          path: 'price-matrices/create',
          name: 'PriceMatrixCreate',
          component: () => import('@/views/price-matrices/PriceMatrixCreateView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.PRICE_MATRIX_WRITE,
            titleKey: 'navigation.priceMatrices',
            titleAction: 'create',
          },
        },
        {
          path: 'price-matrices/:id/edit',
          name: 'PriceMatrixEdit',
          component: () => import('@/views/price-matrices/PriceMatrixEditView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.PRICE_MATRIX_WRITE,
            titleKey: 'navigation.priceMatrices',
            titleAction: 'edit',
          },
        },
        {
          path: 'price-matrices/:id',
          name: 'PriceMatrixDetail',
          component: () => import('@/views/price-matrices/PriceMatrixDetailView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.PRICE_MATRIX_READ,
            titleKey: 'navigation.priceMatrices',
            titleAction: 'view',
          },
        },
        {
          path: 'price-matrix-priorities',
          name: 'PriceMatrixPriorities',
          component: () => import('@/views/price-matrices/PriceMatrixPrioritiesView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.PRICE_MATRIX_PRIORITY_READ,
            requiredWritePermission: PERMISSIONS.PRICE_MATRIX_PRIORITY_WRITE,
            titleKey: 'navigation.priceMatrixPriorities',
          },
        },
        {
          path: 'promotions',
          name: 'Promotions',
          component: () => import('@/views/promotions/PromotionsView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.PROMOTION_READ,
            requiredWritePermission: PERMISSIONS.PROMOTION_WRITE,
            titleKey: 'navigation.promotions',
          },
        },
        {
          path: 'promotions/create',
          name: 'PromotionCreate',
          component: () => import('@/views/promotions/PromotionCreateView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.PROMOTION_WRITE,
            titleKey: 'navigation.promotions',
            titleAction: 'create',
          },
        },
        {
          path: 'promotions/:id/edit',
          name: 'PromotionEdit',
          component: () => import('@/views/promotions/PromotionEditView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.PROMOTION_WRITE,
            titleKey: 'navigation.promotions',
            titleAction: 'edit',
          },
        },
        {
          path: 'promotions/:id',
          name: 'PromotionDetail',
          component: () => import('@/views/promotions/PromotionDetailView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.PROMOTION_READ,
            titleKey: 'navigation.promotions',
            titleAction: 'view',
          },
        },
        {
          path: 'audit-trails',
          name: 'AuditTrails',
          component: () => import('@/views/audit-trails/AuditTrailsView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.AUDIT_TRAIL_READ,
            titleKey: 'navigation.auditTrails',
          },
        },
        {
          path: 'audit-trails/:id',
          name: 'AuditTrailDetail',
          component: () => import('@/views/audit-trails/AuditTrailDetailView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.AUDIT_TRAIL_READ,
            titleKey: 'navigation.auditTrails',
            titleAction: 'view',
          },
        },
        {
          path: 'employees',
          name: 'Employees',
          component: () => import('@/views/employees/EmployeesView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.EMPLOYEE_READ,
            titleKey: 'navigation.employees',
          },
        },
        {
          path: 'employees/new',
          name: 'EmployeeNew',
          component: () => import('@/views/employees/EmployeeDetailView.vue'),
          props: { mode: 'add' },
          meta: {
            requiredPermission: PERMISSIONS.EMPLOYEE_CREATE,
            titleKey: 'navigation.employees',
            titleAction: 'create',
          },
        },
        {
          path: 'employees/:id',
          name: 'EmployeeDetail',
          component: () => import('@/views/employees/EmployeeDetailView.vue'),
          props: (route) => ({ mode: 'view', id: Number(route.params.id) }),
          meta: {
            requiredPermission: PERMISSIONS.EMPLOYEE_READ,
            titleKey: 'navigation.employees',
            titleAction: 'view',
          },
        },
        {
          path: 'warehouses',
          name: 'Warehouses',
          component: () => import('@/views/warehouses/WarehousesView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.WAREHOUSE_READ,
            requiredWritePermission: PERMISSIONS.WAREHOUSE_WRITE,
            titleKey: 'navigation.warehouses',
          },
        },
        {
          path: 'vehicles',
          name: 'Vehicles',
          component: () => import('@/views/vehicles/VehiclesView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.VEHICLE_READ,
            requiredWritePermission: PERMISSIONS.VEHICLE_WRITE,
            titleKey: 'navigation.vehicles',
          },
        },
        {
          path: 'vehicles/new',
          name: 'VehicleNew',
          component: () => import('@/views/vehicles/VehicleDetailView.vue'),
          props: { mode: 'add' },
          meta: {
            requiredPermission: PERMISSIONS.VEHICLE_WRITE,
            titleKey: 'navigation.vehicles',
            titleAction: 'create',
          },
        },
        {
          path: 'vehicles/:id',
          name: 'VehicleDetail',
          component: () => import('@/views/vehicles/VehicleDetailView.vue'),
          props: (route) => ({ mode: 'view', id: Number(route.params.id) }),
          meta: {
            requiredPermission: PERMISSIONS.VEHICLE_READ,
            titleKey: 'navigation.vehicles',
            titleAction: 'view',
          },
        },
        {
          path: 'goods-receipts',
          name: 'GoodsReceipts',
          component: () => import('@/views/goods-receipts/GoodsReceiptsView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.GOODS_RECEIPT_READ,
            requiredWritePermission: PERMISSIONS.GOODS_RECEIPT_WRITE,
            titleKey: 'navigation.goodsReceipts',
          },
        },
        {
          path: 'goods-receipts/create',
          name: 'GoodsReceiptCreate',
          component: () => import('@/views/goods-receipts/GoodsReceiptCreateView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.GOODS_RECEIPT_WRITE,
            titleKey: 'navigation.goodsReceipts',
            titleAction: 'create',
          },
        },
        {
          path: 'goods-receipts/:id/edit',
          name: 'GoodsReceiptEdit',
          component: () => import('@/views/goods-receipts/GoodsReceiptEditView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.GOODS_RECEIPT_WRITE,
            titleKey: 'navigation.goodsReceipts',
            titleAction: 'edit',
          },
        },
        {
          path: 'goods-receipts/:id',
          name: 'GoodsReceiptDetail',
          component: () => import('@/views/goods-receipts/GoodsReceiptDetailView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.GOODS_RECEIPT_READ,
            approverReadable: true,
            titleKey: 'navigation.goodsReceipts',
            titleAction: 'view',
          },
        },
        {
          path: 'inventory-status',
          name: 'InventoryStatus',
          component: () => import('@/views/inventory-status/InventoryStatusView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.INVENTORY_READ,
            titleKey: 'navigation.inventoryStatus',
          },
        },
        {
          path: 'configs',
          name: 'Configs',
          component: () => import('@/views/configs/ConfigsView.vue'),
          // Deliberately no requiredPermission: every tab this screen renders is gated
          // on its own (CONFIG_TABS), so a user with none of those permissions reaches
          // an empty shell, not data. See item D of permission-gating-hardening-fe.md.
          meta: { titleKey: 'navigation.configs' },
        },
        {
          path: 'sales-order-configs',
          redirect: { path: '/configs', query: { tab: 'so' } },
          meta: { requiredWritePermission: PERMISSIONS.SALES_ORDER_CONFIG_WRITE },
        },
        {
          path: 'booking-order-configs',
          redirect: { path: '/configs', query: { tab: 'bo' } },
          meta: { requiredWritePermission: PERMISSIONS.BOOKING_ORDER_CONFIG_WRITE },
        },
        {
          path: 'delivery-notes',
          name: 'DeliveryNotes',
          component: () => import('@/views/delivery-notes/DeliveryNotesView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.DELIVERY_NOTE_READ,
            titleKey: 'navigation.deliveryNotes',
          },
        },
        {
          path: 'delivery-notes/create',
          name: 'DeliveryNoteCreate',
          component: () => import('@/views/delivery-notes/DeliveryNoteCreateView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.DELIVERY_NOTE_WRITE,
            titleKey: 'navigation.deliveryNotes',
            titleAction: 'create',
          },
        },
        {
          path: 'delivery-notes/:id/edit',
          name: 'DeliveryNoteEdit',
          component: () => import('@/views/delivery-notes/DeliveryNoteCreateView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.DELIVERY_NOTE_WRITE,
            titleKey: 'navigation.deliveryNotes',
            titleAction: 'edit',
          },
        },
        {
          path: 'delivery-notes/:id',
          name: 'DeliveryNoteDetail',
          component: () => import('@/views/delivery-notes/DeliveryNoteDetailView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.DELIVERY_NOTE_READ,
            titleKey: 'navigation.deliveryNotes',
            titleAction: 'view',
          },
        },
        {
          path: 'picking-lists',
          name: 'PickingLists',
          component: () => import('@/views/picking-lists/PickingListsView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.PICKING_LIST_READ,
            titleKey: 'navigation.pickingLists',
          },
        },
        {
          path: 'picking-lists/:id',
          name: 'PickingListDetail',
          component: () => import('@/views/picking-lists/PickingListDetailView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.PICKING_LIST_READ,
            titleKey: 'navigation.pickingLists',
            titleAction: 'view',
          },
        },
        {
          path: 'invoices',
          name: 'Invoices',
          component: () => import('@/views/invoices/InvoicesView.vue'),
          meta: { requiredPermission: PERMISSIONS.INVOICE_READ, titleKey: 'navigation.invoices' },
        },
        {
          path: 'invoices/:id',
          name: 'InvoiceDetail',
          component: () => import('@/views/invoices/InvoiceDetailView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.INVOICE_READ,
            titleKey: 'navigation.invoices',
            titleAction: 'view',
          },
        },
        {
          path: 'goods-issue-notes',
          name: 'GoodsIssueNotes',
          component: () => import('@/views/goods-issue-notes/GoodsIssueNotesView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.GOODS_ISSUE_NOTE_READ,
            titleKey: 'navigation.goodsIssueNotes',
          },
        },
        {
          path: 'goods-issue-notes/create',
          name: 'GoodsIssueNoteCreate',
          component: () => import('@/views/goods-issue-notes/GoodsIssueNoteCreateView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.GOODS_ISSUE_NOTE_WRITE,
            titleKey: 'navigation.goodsIssueNotes',
            titleAction: 'create',
          },
        },
        {
          path: 'goods-issue-notes/:id',
          name: 'GoodsIssueNoteDetail',
          component: () => import('@/views/goods-issue-notes/GoodsIssueNoteDetailView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.GOODS_ISSUE_NOTE_READ,
            titleKey: 'navigation.goodsIssueNotes',
            titleAction: 'view',
          },
        },
        {
          path: 'delivery-confirmations',
          name: 'DeliveryConfirmations',
          component: () => import('@/views/delivery-confirmations/DeliveryConfirmationsView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.DELIVERY_CONFIRMATION_READ,
            titleKey: 'navigation.deliveryConfirmations',
          },
        },
        {
          path: 'delivery-confirmations/create',
          name: 'DeliveryConfirmationCreate',
          component: () =>
            import('@/views/delivery-confirmations/DeliveryConfirmationCreateView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.DELIVERY_CONFIRMATION_WRITE,
            titleKey: 'navigation.deliveryConfirmations',
            titleAction: 'create',
          },
        },
        {
          path: 'delivery-confirmations/:id',
          name: 'DeliveryConfirmationDetail',
          component: () =>
            import('@/views/delivery-confirmations/DeliveryConfirmationDetailView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.DELIVERY_CONFIRMATION_READ,
            titleKey: 'navigation.deliveryConfirmations',
            titleAction: 'view',
          },
        },
        {
          path: 'stock-movements',
          name: 'StockMovements',
          component: () => import('@/views/stock-movements/StockMovementsView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.STOCK_MOVEMENT_READ,
            titleKey: 'navigation.stockMovements',
          },
        },
        {
          path: 'goods-return-notes',
          name: 'GoodsReturnNotes',
          component: () => import('@/views/goods-return-notes/GoodsReturnNotesView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.GOODS_RETURN_NOTE_READ,
            titleKey: 'navigation.goodsReturnNotes',
          },
        },
        {
          path: 'goods-return-notes/create',
          name: 'GoodsReturnNoteCreate',
          component: () => import('@/views/goods-return-notes/GoodsReturnNoteCreateView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.GOODS_RETURN_NOTE_WRITE,
            titleKey: 'navigation.goodsReturnNotes',
            titleAction: 'create',
          },
        },
        {
          path: 'goods-return-notes/:id',
          name: 'GoodsReturnNoteDetail',
          component: () => import('@/views/goods-return-notes/GoodsReturnNoteDetailView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.GOODS_RETURN_NOTE_READ,
            titleKey: 'navigation.goodsReturnNotes',
            titleAction: 'view',
          },
        },
        {
          path: 'approval-flows',
          name: 'ApprovalFlows',
          component: () => import('@/views/approval-flows/ApprovalFlowsView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.APPROVAL_FLOW_READ,
            requiredWritePermission: PERMISSIONS.APPROVAL_FLOW_WRITE,
            titleKey: 'navigation.approvalFlows',
          },
        },
        {
          path: 'approval-flows/create',
          name: 'ApprovalFlowCreate',
          component: () => import('@/views/approval-flows/ApprovalFlowCreateView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.APPROVAL_FLOW_WRITE,
            titleKey: 'navigation.approvalFlows',
            titleAction: 'create',
          },
        },
        {
          path: 'approval-flows/:id/edit',
          name: 'ApprovalFlowEdit',
          component: () => import('@/views/approval-flows/ApprovalFlowDetailView.vue'),
          props: (route) => ({ mode: 'edit', id: Number(route.params.id) }),
          meta: {
            requiredPermission: PERMISSIONS.APPROVAL_FLOW_WRITE,
            titleKey: 'navigation.approvalFlows',
            titleAction: 'edit',
          },
        },
        {
          path: 'approval-flows/:id',
          name: 'ApprovalFlowDetail',
          component: () => import('@/views/approval-flows/ApprovalFlowDetailView.vue'),
          props: (route) => ({ mode: 'view', id: Number(route.params.id) }),
          meta: {
            requiredPermission: PERMISSIONS.APPROVAL_FLOW_READ,
            titleKey: 'navigation.approvalFlows',
            titleAction: 'view',
          },
        },
        {
          path: 'my-approvals',
          name: 'MyApprovals',
          component: () => import('@/views/my-approvals/MyApprovalsView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.APPROVAL_REQUEST_READ,
            titleKey: 'navigation.myApprovals',
          },
        },
        {
          path: 'payment-terms',
          name: 'PaymentTerms',
          component: () => import('@/views/payment-terms/PaymentTermsView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.PAYMENT_TERM_READ,
            requiredWritePermission: PERMISSIONS.PAYMENT_TERM_WRITE,
            titleKey: 'navigation.paymentTerms',
          },
        },
        {
          path: 'suppliers',
          name: 'Suppliers',
          component: () => import('@/views/suppliers/SuppliersView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.SUPPLIER_READ,
            requiredWritePermission: PERMISSIONS.SUPPLIER_WRITE,
            titleKey: 'navigation.suppliers',
          },
        },
        {
          path: 'chart-of-accounts',
          name: 'ChartOfAccounts',
          component: () => import('@/views/chart-of-accounts/ChartOfAccountsView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.CHART_OF_ACCOUNT_READ,
            requiredWritePermission: PERMISSIONS.CHART_OF_ACCOUNT_WRITE,
            titleKey: 'navigation.chartOfAccounts',
          },
        },
        {
          path: 'accounting-periods',
          name: 'AccountingPeriods',
          component: () => import('@/views/accounting-periods/AccountingPeriodsView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.ACCOUNTING_PERIOD_READ,
            requiredWritePermission: PERMISSIONS.ACCOUNTING_PERIOD_WRITE,
            titleKey: 'navigation.accountingPeriods',
          },
        },
        {
          path: 'journal-config',
          name: 'JournalConfig',
          component: () => import('@/views/journal-config/JournalConfigView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.JOURNAL_CONFIG_READ,
            requiredWritePermission: PERMISSIONS.JOURNAL_CONFIG_WRITE,
            titleKey: 'navigation.journalConfig',
          },
        },
        {
          path: 'purchase-orders',
          name: 'PurchaseOrders',
          component: () => import('@/views/purchase-orders/PurchaseOrdersView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.PURCHASE_ORDER_READ,
            requiredWritePermission: PERMISSIONS.PURCHASE_ORDER_WRITE,
            titleKey: 'navigation.purchaseOrders',
          },
        },
        {
          path: 'purchase-orders/create',
          name: 'PurchaseOrderCreate',
          component: () => import('@/views/purchase-orders/PurchaseOrderCreateView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.PURCHASE_ORDER_WRITE,
            titleKey: 'navigation.purchaseOrders',
            titleAction: 'create',
          },
        },
        {
          path: 'purchase-orders/:id/edit',
          name: 'PurchaseOrderEdit',
          component: () => import('@/views/purchase-orders/PurchaseOrderEditView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.PURCHASE_ORDER_WRITE,
            titleKey: 'navigation.purchaseOrders',
            titleAction: 'edit',
          },
        },
        {
          path: 'purchase-orders/:id',
          name: 'PurchaseOrderDetail',
          component: () => import('@/views/purchase-orders/PurchaseOrderDetailView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.PURCHASE_ORDER_READ,
            approverReadable: true,
            titleKey: 'navigation.purchaseOrders',
            titleAction: 'view',
          },
        },
        {
          path: 'purchase-order-configs',
          redirect: { path: '/configs', query: { tab: 'po' } },
          meta: { requiredWritePermission: PERMISSIONS.PURCHASE_ORDER_CONFIG_WRITE },
        },
        {
          path: 'goods-receipt-configs',
          redirect: { path: '/configs', query: { tab: 'gr' } },
          meta: { requiredWritePermission: PERMISSIONS.GOODS_RECEIPT_CONFIG_WRITE },
        },
        {
          path: 'ap-invoices',
          name: 'ApInvoices',
          component: () => import('@/views/ap-invoices/ApInvoicesView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.AP_INVOICE_READ,
            requiredWritePermission: PERMISSIONS.AP_INVOICE_WRITE,
            titleKey: 'navigation.apInvoices',
          },
        },
        {
          path: 'ap-invoices/create',
          name: 'ApInvoiceCreate',
          component: () => import('@/views/ap-invoices/ApInvoiceCreateView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.AP_INVOICE_WRITE,
            titleKey: 'navigation.apInvoices',
            titleAction: 'create',
          },
        },
        // Declared before `ap-invoices/:id` — the detail route would otherwise swallow it.
        {
          path: 'ap-invoices/:id/edit',
          name: 'ApInvoiceEdit',
          component: () => import('@/views/ap-invoices/ApInvoiceEditView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.AP_INVOICE_WRITE,
            titleKey: 'navigation.apInvoices',
            titleAction: 'edit',
          },
        },
        {
          path: 'ap-invoices/:id',
          name: 'ApInvoiceDetail',
          component: () => import('@/views/ap-invoices/ApInvoiceDetailView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.AP_INVOICE_READ,
            approverReadable: true,
            titleKey: 'navigation.apInvoices',
            titleAction: 'view',
          },
        },
        {
          path: 'ap-invoice-configs',
          redirect: { path: '/configs', query: { tab: 'ap' } },
          meta: { requiredWritePermission: PERMISSIONS.AP_INVOICE_CONFIG_WRITE },
        },
        {
          path: 'correction-categories',
          name: 'CorrectionCategories',
          component: () => import('@/views/correction-categories/CorrectionCategoriesView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.CORRECTION_CATEGORY_READ,
            requiredWritePermission: PERMISSIONS.CORRECTION_CATEGORY_WRITE,
            titleKey: 'navigation.correctionCategories',
          },
        },
        {
          path: 'credit-debit-notes',
          name: 'CreditDebitNotes',
          component: () => import('@/views/credit-debit-notes/CreditDebitNotesView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.CREDIT_DEBIT_NOTE_READ,
            requiredWritePermission: PERMISSIONS.CREDIT_DEBIT_NOTE_WRITE,
            titleKey: 'navigation.creditDebitNotes',
          },
        },
        {
          path: 'credit-debit-notes/create',
          name: 'CreditDebitNoteCreate',
          component: () => import('@/views/credit-debit-notes/CreditDebitNoteCreateView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.CREDIT_DEBIT_NOTE_WRITE,
            titleKey: 'navigation.creditDebitNotes',
            titleAction: 'create',
          },
        },
        // Declared before `credit-debit-notes/:id` — the detail route would otherwise swallow it.
        {
          path: 'credit-debit-notes/:id/edit',
          name: 'CreditDebitNoteEdit',
          component: () => import('@/views/credit-debit-notes/CreditDebitNoteEditView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.CREDIT_DEBIT_NOTE_WRITE,
            titleKey: 'navigation.creditDebitNotes',
            titleAction: 'edit',
          },
        },
        {
          path: 'credit-debit-notes/:id',
          name: 'CreditDebitNoteDetail',
          component: () => import('@/views/credit-debit-notes/CreditDebitNoteDetailView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.CREDIT_DEBIT_NOTE_READ,
            approverReadable: true,
            titleKey: 'navigation.creditDebitNotes',
            titleAction: 'view',
          },
        },
        {
          path: 'credit-debit-note-configs',
          redirect: { path: '/configs', query: { tab: 'cdn' } },
          meta: { requiredWritePermission: PERMISSIONS.CREDIT_DEBIT_NOTE_CONFIG_WRITE },
        },
        {
          path: 'ap-outstanding',
          name: 'ApOutstanding',
          component: () => import('@/views/ap-outstanding/ApOutstandingView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.AP_INVOICE_READ,
            titleKey: 'navigation.apOutstanding',
          },
        },
        {
          path: 'ap-payments',
          name: 'ApPayments',
          component: () => import('@/views/ap-payments/ApPaymentsView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.AP_PAYMENT_READ,
            requiredWritePermission: PERMISSIONS.AP_PAYMENT_WRITE,
            titleKey: 'navigation.apPayments',
          },
        },
        {
          path: 'ap-payments/create',
          name: 'ApPaymentCreate',
          component: () => import('@/views/ap-payments/ApPaymentCreateView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.AP_PAYMENT_WRITE,
            titleKey: 'navigation.apPayments',
            titleAction: 'create',
          },
        },
        // Declared before `ap-payments/:id` — the detail route would otherwise swallow it.
        {
          path: 'ap-payments/:id/edit',
          name: 'ApPaymentEdit',
          component: () => import('@/views/ap-payments/ApPaymentEditView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.AP_PAYMENT_WRITE,
            titleKey: 'navigation.apPayments',
            titleAction: 'edit',
          },
        },
        {
          path: 'ap-payments/:id',
          name: 'ApPaymentDetail',
          component: () => import('@/views/ap-payments/ApPaymentDetailView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.AP_PAYMENT_READ,
            approverReadable: true,
            titleKey: 'navigation.apPayments',
            titleAction: 'view',
          },
        },
        {
          path: 'ap-payment-configs',
          redirect: { path: '/configs', query: { tab: 'bkk' } },
          meta: { requiredWritePermission: PERMISSIONS.AP_PAYMENT_CONFIG_WRITE },
        },
        {
          path: 'payment-methods',
          name: 'PaymentMethods',
          component: () => import('@/views/payment-methods/PaymentMethodsView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.PAYMENT_METHOD_READ,
            requiredWritePermission: PERMISSIONS.PAYMENT_METHOD_WRITE,
            titleKey: 'navigation.paymentMethods',
          },
        },
        {
          path: 'cash-deposits',
          name: 'CashDeposits',
          component: () => import('@/views/cash-deposits/CashDepositsView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.CASH_DEPOSIT_READ,
            requiredWritePermission: PERMISSIONS.CASH_DEPOSIT_WRITE,
            titleKey: 'navigation.cashDeposits',
          },
        },
        {
          path: 'cash-deposits/create',
          name: 'CashDepositCreate',
          component: () => import('@/views/cash-deposits/CashDepositCreateView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.CASH_DEPOSIT_WRITE,
            titleKey: 'navigation.cashDeposits',
            titleAction: 'create',
          },
        },
        // Declared before `cash-deposits/:id` — the detail route would otherwise swallow it.
        {
          path: 'cash-deposits/:id/edit',
          name: 'CashDepositEdit',
          component: () => import('@/views/cash-deposits/CashDepositEditView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.CASH_DEPOSIT_WRITE,
            titleKey: 'navigation.cashDeposits',
            titleAction: 'edit',
          },
        },
        {
          path: 'cash-deposits/:id',
          name: 'CashDepositDetail',
          component: () => import('@/views/cash-deposits/CashDepositDetailView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.CASH_DEPOSIT_READ,
            approverReadable: true,
            titleKey: 'navigation.cashDeposits',
            titleAction: 'view',
          },
        },
        {
          path: 'canvass',
          name: 'Canvass',
          component: () => import('@/views/canvass/CanvassView.vue'),
          meta: { titleKey: 'navigation.canvass' },
          beforeEnter: (to) => {
            const authStore = useAuthStore()
            const ok =
              authStore.hasPermission(PERMISSIONS.CANVASS_LOADING_READ) ||
              authStore.hasPermission(PERMISSIONS.CANVASS_UNLOADING_READ) ||
              authStore.hasPermission(PERMISSIONS.CANVASS_SALE_READ)
            return ok || deniedRedirect(to)
          },
        },
        // The old list URLs land on their tab. Each keeps its own read/write meta
        // (usePermissions('/canvass-loadings') is called directly by CanvassView and the
        // document views).
        {
          path: 'canvass-loadings',
          redirect: { path: '/canvass', query: { tab: 'loadings' } },
          meta: {
            requiredPermission: PERMISSIONS.CANVASS_LOADING_READ,
            requiredWritePermission: PERMISSIONS.CANVASS_LOADING_WRITE,
          },
        },
        {
          path: 'canvass-loadings/create',
          name: 'CanvassLoadingCreate',
          component: () => import('@/views/canvass-loadings/CanvassLoadingCreateView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.CANVASS_LOADING_WRITE,
            titleKey: 'navigation.canvassLoadings',
            titleAction: 'create',
          },
        },
        // Declared before `canvass-loadings/:id` — the detail route would otherwise swallow it.
        {
          path: 'canvass-loadings/:id/edit',
          name: 'CanvassLoadingEdit',
          component: () => import('@/views/canvass-loadings/CanvassLoadingEditView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.CANVASS_LOADING_WRITE,
            titleKey: 'navigation.canvassLoadings',
            titleAction: 'edit',
          },
        },
        {
          path: 'canvass-loadings/:id',
          name: 'CanvassLoadingDetail',
          component: () => import('@/views/canvass-loadings/CanvassLoadingDetailView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.CANVASS_LOADING_READ,
            titleKey: 'navigation.canvassLoadings',
            titleAction: 'view',
          },
        },
        {
          path: 'canvass-unloadings',
          redirect: { path: '/canvass', query: { tab: 'unloadings' } },
          meta: {
            requiredPermission: PERMISSIONS.CANVASS_UNLOADING_READ,
            requiredWritePermission: PERMISSIONS.CANVASS_UNLOADING_WRITE,
          },
        },
        {
          path: 'canvass-unloadings/create',
          name: 'CanvassUnloadingCreate',
          component: () => import('@/views/canvass-unloadings/CanvassUnloadingCreateView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.CANVASS_UNLOADING_WRITE,
            titleKey: 'navigation.canvassUnloadings',
            titleAction: 'create',
          },
        },
        // Declared before `canvass-unloadings/:id` — the detail route would otherwise swallow it.
        {
          path: 'canvass-unloadings/:id/edit',
          name: 'CanvassUnloadingEdit',
          component: () => import('@/views/canvass-unloadings/CanvassUnloadingEditView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.CANVASS_UNLOADING_WRITE,
            titleKey: 'navigation.canvassUnloadings',
            titleAction: 'edit',
          },
        },
        {
          path: 'canvass-unloadings/:id',
          name: 'CanvassUnloadingDetail',
          component: () => import('@/views/canvass-unloadings/CanvassUnloadingDetailView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.CANVASS_UNLOADING_READ,
            titleKey: 'navigation.canvassUnloadings',
            titleAction: 'view',
          },
        },
        // No write permission: sales are made on the phone, and voiding has its own.
        {
          path: 'canvass-sales',
          redirect: { path: '/canvass', query: { tab: 'sales' } },
          meta: { requiredPermission: PERMISSIONS.CANVASS_SALE_READ },
        },
        {
          path: 'canvass-sales/:id',
          name: 'CanvassSaleDetail',
          component: () => import('@/views/canvass-sales/CanvassSaleDetailView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.CANVASS_SALE_READ,
            titleKey: 'navigation.canvassSales',
            titleAction: 'view',
          },
        },
        {
          path: 'cash-deposit-configs',
          redirect: { path: '/configs', query: { tab: 'cd' } },
          meta: { requiredWritePermission: PERMISSIONS.CASH_DEPOSIT_CONFIG_WRITE },
        },
        {
          // Carries its read permission too: DeviceBindingView and DeviceChangeReviewDialog
          // call usePermissions('/device-binding-configs').canRead directly.
          path: 'device-binding-configs',
          redirect: { path: '/configs', query: { tab: 'device-binding' } },
          meta: {
            requiredPermission: PERMISSIONS.DEVICE_BINDING_CONFIG_READ,
            requiredWritePermission: PERMISSIONS.DEVICE_BINDING_CONFIG_WRITE,
          },
        },
        {
          path: 'salesman-target-configs',
          redirect: { path: '/configs', query: { tab: 'stg' } },
          meta: { requiredWritePermission: PERMISSIONS.SALESMAN_TARGET_CONFIG_WRITE },
        },
        {
          path: 'must-sell-list-configs',
          redirect: { path: '/configs', query: { tab: 'msl' } },
          meta: { requiredWritePermission: PERMISSIONS.MSL_CONFIG_WRITE },
        },
        {
          path: 'survey-configs',
          redirect: { path: '/configs', query: { tab: 'survey' } },
        },
        {
          path: 'journey-plan-configs',
          redirect: { path: '/configs', query: { tab: 'journey-plan' } },
          meta: {
            requiredPermission: PERMISSIONS.JOURNEY_PLAN_CONFIG_READ,
            requiredWritePermission: PERMISSIONS.JOURNEY_PLAN_CONFIG_WRITE,
          },
        },
        {
          path: 'sales-credit-notes',
          name: 'SalesCreditNotes',
          component: () => import('@/views/sales-credit-notes/SalesCreditNotesView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.SALES_CREDIT_NOTE_READ,
            titleKey: 'navigation.salesCreditNotes',
          },
        },
        {
          path: 'sales-credit-notes/:id',
          name: 'SalesCreditNoteDetail',
          component: () => import('@/views/sales-credit-notes/SalesCreditNoteDetailView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.SALES_CREDIT_NOTE_READ,
            titleKey: 'navigation.salesCreditNotes',
            titleAction: 'view',
          },
        },
        {
          path: 'bank-settlements',
          name: 'BankSettlements',
          component: () => import('@/views/bank-settlements/BankSettlementsView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.BANK_SETTLEMENT_READ,
            requiredWritePermission: PERMISSIONS.BANK_SETTLEMENT_WRITE,
            titleKey: 'navigation.bankSettlements',
          },
        },
        {
          path: 'bank-settlements/create',
          name: 'BankSettlementCreate',
          component: () => import('@/views/bank-settlements/BankSettlementCreateView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.BANK_SETTLEMENT_WRITE,
            titleKey: 'navigation.bankSettlements',
            titleAction: 'create',
          },
        },
        // Declared before `bank-settlements/:id` — the detail route would otherwise swallow it.
        {
          path: 'bank-settlements/:id/edit',
          name: 'BankSettlementEdit',
          component: () => import('@/views/bank-settlements/BankSettlementEditView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.BANK_SETTLEMENT_WRITE,
            titleKey: 'navigation.bankSettlements',
            titleAction: 'edit',
          },
        },
        {
          path: 'bank-settlements/:id',
          name: 'BankSettlementDetail',
          component: () => import('@/views/bank-settlements/BankSettlementDetailView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.BANK_SETTLEMENT_READ,
            titleKey: 'navigation.bankSettlements',
            titleAction: 'view',
          },
        },
        // Giro hub: Register / Receipts / Clearings as tabs (?tab=). Reachable with either giro
        // READ permission; the page shows only the tabs the user can read.
        {
          path: 'giro',
          name: 'Giro',
          component: () => import('@/views/giro/GiroView.vue'),
          meta: { titleKey: 'navigation.giro' },
          beforeEnter: (to) => {
            const authStore = useAuthStore()
            const ok =
              authStore.hasPermission(PERMISSIONS.GIRO_RECEIPT_READ) ||
              authStore.hasPermission(PERMISSIONS.GIRO_CLEARING_READ)
            return ok || deniedRedirect(to)
          },
        },
        // The old list URLs now land on their tab. Carries its own read/write meta
        // (usePermissions('/giro-receipts') is called directly by GiroView and the
        // giro-receipts views) — same shape as the *-configs redirects above.
        {
          path: 'giro-receipts',
          redirect: { path: '/giro', query: { tab: 'receipts' } },
          meta: {
            requiredPermission: PERMISSIONS.GIRO_RECEIPT_READ,
            requiredWritePermission: PERMISSIONS.GIRO_RECEIPT_WRITE,
          },
        },
        {
          path: 'giro-receipts/create',
          name: 'GiroReceiptCreate',
          component: () => import('@/views/giro-receipts/GiroReceiptCreateView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.GIRO_RECEIPT_WRITE,
            titleKey: 'navigation.giroReceipts',
            titleAction: 'create',
          },
        },
        // Declared before `giro-receipts/:id` — the detail route would otherwise swallow it.
        {
          path: 'giro-receipts/:id/edit',
          name: 'GiroReceiptEdit',
          component: () => import('@/views/giro-receipts/GiroReceiptEditView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.GIRO_RECEIPT_WRITE,
            titleKey: 'navigation.giroReceipts',
            titleAction: 'edit',
          },
        },
        {
          path: 'giro-receipts/:id',
          name: 'GiroReceiptDetail',
          component: () => import('@/views/giro-receipts/GiroReceiptDetailView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.GIRO_RECEIPT_READ,
            titleKey: 'navigation.giroReceipts',
            titleAction: 'view',
          },
        },
        { path: 'giro-register', redirect: { path: '/giro', query: { tab: 'register' } } },
        {
          path: 'giro-clearings',
          redirect: { path: '/giro', query: { tab: 'clearings' } },
          meta: {
            requiredPermission: PERMISSIONS.GIRO_CLEARING_READ,
            requiredWritePermission: PERMISSIONS.GIRO_CLEARING_WRITE,
          },
        },
        {
          path: 'giro-clearings/create',
          name: 'GiroClearingCreate',
          component: () => import('@/views/giro-clearings/GiroClearingCreateView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.GIRO_CLEARING_WRITE,
            titleKey: 'navigation.giroClearings',
            titleAction: 'create',
          },
        },
        // Declared before `giro-clearings/:id` — the detail route would otherwise swallow it.
        {
          path: 'giro-clearings/:id/edit',
          name: 'GiroClearingEdit',
          component: () => import('@/views/giro-clearings/GiroClearingEditView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.GIRO_CLEARING_WRITE,
            titleKey: 'navigation.giroClearings',
            titleAction: 'edit',
          },
        },
        {
          path: 'giro-clearings/:id',
          name: 'GiroClearingDetail',
          component: () => import('@/views/giro-clearings/GiroClearingDetailView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.GIRO_CLEARING_READ,
            titleKey: 'navigation.giroClearings',
            titleAction: 'view',
          },
        },
        {
          path: 'ar-clearings',
          name: 'ArClearings',
          component: () => import('@/views/ar-clearings/ArClearingsView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.AR_CLEARING_READ,
            requiredWritePermission: PERMISSIONS.AR_CLEARING_WRITE,
            titleKey: 'navigation.arClearings',
          },
        },
        {
          path: 'ar-clearings/create',
          name: 'ArClearingCreate',
          component: () => import('@/views/ar-clearings/ArClearingCreateView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.AR_CLEARING_WRITE,
            titleKey: 'navigation.arClearings',
            titleAction: 'create',
          },
        },
        // Declared before `ar-clearings/:id` — the detail route would otherwise swallow it.
        {
          path: 'ar-clearings/:id/edit',
          name: 'ArClearingEdit',
          component: () => import('@/views/ar-clearings/ArClearingEditView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.AR_CLEARING_WRITE,
            titleKey: 'navigation.arClearings',
            titleAction: 'edit',
          },
        },
        {
          path: 'ar-clearings/:id',
          name: 'ArClearingDetail',
          component: () => import('@/views/ar-clearings/ArClearingDetailView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.AR_CLEARING_READ,
            titleKey: 'navigation.arClearings',
            titleAction: 'view',
          },
        },
        {
          path: 'branch-bank-accounts',
          name: 'BranchBankAccounts',
          component: () => import('@/views/branch-bank-accounts/BranchBankAccountsView.vue'),
          meta: {
            requiredPermission: PERMISSIONS.BRANCH_BANK_ACCOUNT_READ,
            requiredWritePermission: PERMISSIONS.BRANCH_BANK_ACCOUNT_WRITE,
            titleKey: 'navigation.branchBankAccounts',
          },
        },
      ],
    },

    // 404 page
    {
      path: '/:notFound(.*)',
      name: 'NotFound',
      component: () => import('@/layouts/MinimalLayout.vue'),
      children: [
        {
          path: '',
          name: 'NotFoundPage',
          component: () => import('@/views/NotFoundView.vue'),
          meta: { titleKey: 'pageTitle.notFound' },
        },
      ],
    },
  ],
})

// Navigation guard for authentication and authorization
router.beforeEach(async (to, from, next) => {
  const authStore = useAuthStore()

  if (!authStore.isInitialized) {
    await authStore.waitForInit()
  }

  const requiresAuth = to.matched.some((record) => record.meta.requiresAuth)

  // Check authentication
  if (requiresAuth && !authStore.isAuthenticated) {
    next({ name: 'SignIn', query: { redirect: to.fullPath } })
    return
  }

  if (to.name === 'SignIn' && authStore.isAuthenticated) {
    next({ name: 'Home' })
    return
  }

  // Check permissions (only for authenticated routes)
  if (requiresAuth && authStore.isAuthenticated) {
    if (!canEnterRoute(to, (id) => authStore.hasPermission(id))) {
      next(deniedRedirect(to))
      return
    }
  }

  next()
})

// --- Document title management ---

const APP_NAME = 'N-Command'

/**
 * Resolves the localized page title from the matched route's `meta.titleKey`/`meta.titleAction`
 * and applies it to `document.title`. Falls back to the bare app name when the route has no mapping.
 */
function setDocumentTitle(route: RouteLocationNormalized): void {
  const { t } = i18n.global
  const titleKey = route.meta.titleKey

  if (!titleKey) {
    document.title = APP_NAME
    return
  }

  const entity = t(titleKey)
  const page = route.meta.titleAction
    ? t(`pageTitle.${route.meta.titleAction}`, { entity })
    : entity
  document.title = page ? `${page} · ${APP_NAME}` : APP_NAME
}

router.afterEach((to) => {
  setDocumentTitle(to)
})

// Keep the title in sync when the user switches language.
const stopLocaleWatch = watch(
  () => i18n.global.locale.value,
  () => setDocumentTitle(router.currentRoute.value),
)

// Stop the watcher on Vite HMR so repeated module reloads don't accumulate
// duplicate watchers that all fire on every locale change.
import.meta.hot?.dispose(stopLocaleWatch)

export default router
