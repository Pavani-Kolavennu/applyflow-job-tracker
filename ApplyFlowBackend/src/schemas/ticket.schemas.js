import { z } from 'zod'

const ticketStatuses = ['OPEN', 'IN_PROGRESS', 'RESOLVED']

export const createTicketSchema = z.strictObject({
  subject: z.string().trim().min(1).max(200),
  message: z.string().trim().min(1).max(5000),
})

export const updateTicketSchema = z.strictObject({
  status: z.enum(ticketStatuses).optional(),
  reply: z.string().trim().min(1).max(5000).optional(),
}).refine((value) => Object.keys(value).length > 0, {
  message: 'Provide a status or reply to update.',
})
