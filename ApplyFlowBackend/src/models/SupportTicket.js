import mongoose from 'mongoose'

const replySchema = new mongoose.Schema(
  {
    message: { type: String, required: true, trim: true, maxlength: 5000 },
    authorRole: { type: String, enum: ['USER', 'ADMIN'], required: true },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false },
)

const supportTicketSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    subject: { type: String, required: true, trim: true, maxlength: 200 },
    message: { type: String, required: true, trim: true, maxlength: 5000 },
    status: {
      type: String,
      enum: ['OPEN', 'IN_PROGRESS', 'RESOLVED'],
      default: 'OPEN',
    },
    replies: { type: [replySchema], default: [] },
  },
  { timestamps: true },
)

const SupportTicket = mongoose.model('SupportTicket', supportTicketSchema)

export default SupportTicket
