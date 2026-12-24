import { beforeEach, describe, expect, it, vi } from 'vitest'
import router from './index'
import { PERMISSIONS } from '@/constants'

let held: number[] = []
vi.mock('@/stores/auth', () => ({
  useAuthStore: () => ({
    isInitialized: true,
    isAuthenticated: true,
    hasPermission: (id: number) => held.includes(id),
  }),
}))
const page = vi.hoisted(() => ({ default: { template: '<div />' } }))
vi.mock('@/layouts/MainLayout.vue', () => page)
vi.mock('@/views/home/HomeView.vue', () => page)
vi.mock('@/views/users/UsersView.vue', () => page)
vi.mock('@/views/giro/GiroView.vue', () => page)

describe('a route the user may not open', () => {
  beforeEach(async () => {
    held = []
    await router.push('/')
  })

  // /giro checks its permissions itself instead of through meta.requiredPermission.
  it.each(['/users', '/giro'])('%s sends them Home, naming the refused page', async (path) => {
    await router.push(path)
    expect(router.currentRoute.value.name).toBe('Home')
    expect(router.currentRoute.value.query).toEqual({ denied: path })
  })

  it('leaves a permitted route alone', async () => {
    held = [PERMISSIONS.USER_READ]
    await router.push('/users')
    expect(router.currentRoute.value.fullPath).toBe('/users')
  })
})
