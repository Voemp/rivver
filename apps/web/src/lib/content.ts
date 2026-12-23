import { z } from 'zod'

import { type ContentType, contentTypeOptions } from '@/types/content'

export const contentTypeSearchSchema = z.object({
  type: z.enum(contentTypeOptions).optional(),
})

export const searchQuerySchema = z.object({
  q: z.string().trim().optional(),
})

export const parseContentType = (value: string | string[] | undefined): ContentType | undefined => {
  if (typeof value !== 'string') return undefined
  return contentTypeOptions.includes(value as ContentType) ? (value as ContentType) : undefined
}

export const parseNumericId = (value: string | undefined): number => {
  const parsed = z.coerce.number().parse(value)
  if (!Number.isFinite(parsed)) {
    throw new Error('无效的 ID')
  }
  return parsed
}
