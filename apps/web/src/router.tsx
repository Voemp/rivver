import { createRouter, intentPreload } from '@solidjs/router'
import { fileRoutes } from '@solidjs/router/fs'
import { pageRoutes } from 'virtual:file-routes'

export const router = createRouter({
  routes: fileRoutes(pageRoutes),
  scrollRestoration: true,
  preloadLinks: intentPreload(),
})

export const { paths } = router
