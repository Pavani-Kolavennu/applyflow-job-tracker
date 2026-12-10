import { z } from 'zod'

const applicationFields = {
  company: z.string().trim().min(1).max(200),
  position: z.string().trim().min(1).max(200),
  status: z.enum(['APPLIED', 'SCREENING', 'INTERVIEW', 'OFFER', 'REJECTED', 'WITHDRAWN']),
  jobType: z.enum(['FULL_TIME', 'PART_TIME', 'INTERNSHIP', 'CONTRACT']),
  location: z.string().trim().max(200),
  appliedDate: z.iso.datetime({ offset: true }).or(z.iso.date()).transform((value) => new Date(value)),
  notes: z.string().trim().max(5000),
}

export const createApplicationSchema = z.strictObject({
  company: applicationFields.company,
  position: applicationFields.position,
  status: applicationFields.status.optional(),
  jobType: applicationFields.jobType.optional(),
  location: applicationFields.location.optional(),
  appliedDate: applicationFields.appliedDate.optional(),
  notes: applicationFields.notes.optional(),
})

export const updateApplicationSchema = z.strictObject(applicationFields)
  .partial()
  .refine((value) => Object.keys(value).length > 0, {
    message: 'Provide at least one field to update.',
  })
