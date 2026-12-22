import { env } from '@server/config/env'
import { drizzle, createPool } from 'drizzle-orm/postgres'

import { relations } from './relations'

const pool = createPool(env.DATABASE_URL)
export const db = drizzle({ client: pool, relations, jit: true })
