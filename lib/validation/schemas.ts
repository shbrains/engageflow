import { z } from 'zod'

// Influencer schemas
export const createInfluencerSchema = z.object({
  profile_url: z.string().url('Must be a valid URL').regex(/linkedin\.com\/in\//, {
    message: 'Must be a LinkedIn profile URL',
  }),
  display_name: z.string().min(1, 'Display name is required').max(100),
  active: z.boolean().optional().default(true),
})

export const updateInfluencerSchema = z.object({
  profile_url: z.string().url('Must be a valid URL').regex(/linkedin\.com\/in\//, {
    message: 'Must be a LinkedIn profile URL',
  }).optional(),
  display_name: z.string().min(1).max(100).optional(),
  active: z.boolean().optional(),
})

// Keyword schemas
export const createKeywordSchema = z.object({
  term: z.string().min(1, 'Keyword is required').max(200),
  active: z.boolean().optional().default(true),
})

export const updateKeywordSchema = z.object({
  term: z.string().min(1).max(200).optional(),
  active: z.boolean().optional(),
})

// Claim schemas
export const createClaimSchema = z.object({
  post_id: z.string().uuid('Invalid post ID'),
  notes: z.string().max(1000).optional(),
})

export const updateClaimSchema = z.object({
  status: z.enum(['claimed', 'commented', 'completed']).optional(),
  notes: z.string().max(1000).optional(),
})

// Ingestion test schema
export const testIngestSchema = z.object({
  type: z.enum(['influencer', 'keyword']),
  id: z.string().uuid('Invalid ID'),
})

// Validation helper
export function validateData<T>(schema: z.ZodSchema<T>, data: unknown): {
  success: boolean
  data?: T
  errors?: z.ZodError
} {
  try {
    const validated = schema.parse(data)
    return { success: true, data: validated }
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { success: false, errors: error }
    }
    throw error
  }
}
