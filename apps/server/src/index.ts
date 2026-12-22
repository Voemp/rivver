import cors from '@elysia/cors'
import { cron, Patterns } from '@elysia/cron'
import { fromTypes, openapi } from '@elysia/openapi'
import { Elysia, setFileTypeDetector, ValidationError } from 'elysia'
import { fileTypeFromBlob } from 'file-type'

import { version } from '../package.json'
import { env } from './config/env'
import { article } from './modules/article'
import { auth, OpenAPI } from './modules/auth'
import { feed } from './modules/feed'
import { profile } from './modules/profile'
import { subscription } from './modules/subscription'
import { ApiResponseModel, res } from './types/response'
import { trustedOrigins } from './utils/cors'
import { AppError } from './utils/error'
import { runEmbeddingGenerate } from './worker/embedding'
import { runRssFetch } from './worker/rss'

setFileTypeDetector(fileTypeFromBlob)

const app = new Elysia()
  .use(
    openapi({
      documentation: {
        info: {
          title: 'Rivver Documentation',
          version: `${version}`,
        },
        tags: [
          { name: 'Profile', description: 'Profile endpoints' },
          { name: 'Subscription', description: 'Subscription endpoints' },
          { name: 'Article', description: 'Article endpoints' },
          { name: 'Feed', description: 'Feed endpoints' },
        ],
        components: {
          ...(await OpenAPI.components),
          securitySchemes: {
            cookieAuth: {
              type: 'apiKey',
              in: 'cookie',
              name: 'better-auth.session_token',
            },
          },
        },
        paths: await OpenAPI.getPaths(),
      },
      references: fromTypes(),
    }),
  )
  .use(
    cron({
      name: 'article-fetch',
      pattern: Patterns.everyHours(24),
      run() {
        void runRssFetch()
        void runEmbeddingGenerate()
      },
    }),
  )
  .use(
    cors({
      origin: trustedOrigins.length > 0 ? trustedOrigins : true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      credentials: true,
      allowedHeaders: ['Content-Type', 'Authorization'],
    }),
  )
  .onError(AppError, ({ error }) => error.toResponse())
  .onError(ValidationError, ({ error }) => res.error(error.message, 'VALIDATION'))
  .guard({ response: { 422: ApiResponseModel.error(undefined, 'VALIDATION') } })
  .mount(auth.handler)
  .use(profile)
  .use(subscription)
  .use(article)
  .use(feed)

app.listen(env.PORT, () => {
  console.log(
    `🦊 Elysia is running at ${app.server?.hostname}:${app.server?.port}\n` +
      `📖 Swagger UI: http://${app.server?.hostname}:${app.server?.port}/openapi`,
  )
})

export type App = typeof app
