// Маршруты для ролей
export const ROLE_ROUTES = {
  [ROLES.ADMIN]: [
    '/dashboard',
    '/children',
    '/groups',
    '/users',
    '/schedule',
    '/menu',
    '/progress',
    '/attendance',
    '/services'
  ],
  [ROLES.TEACHER]: [
    '/dashboard',
    '/children',
    '/schedule',
    '/menu',
    '/progress',
    '/attendance'
  ],
  [ROLES.PARENT]: [
    '/dashboard',
    '/children',
    '/schedule',
    '/menu',
    '/progress',
    '/attendance',
    '/services'
  ],
  [ROLES.PSYCHOLOGIST]: [
    '/dashboard',
    '/children',
    '/groups',
    '/progress'
  ]
}; 