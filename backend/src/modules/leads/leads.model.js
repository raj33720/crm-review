import mongoose from 'mongoose';

const leadSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true },
    company: { type: String, required: true },
    status: {
      type: String,
      enum: ['New', 'Contacted', 'Qualified', 'Lost', 'Won'],
      default: 'New',
    },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

leadSchema.index({ status: 1, createdAt: -1 });
leadSchema.index({ owner: 1, createdAt: -1 });
leadSchema.index({ status: 1, owner: 1, createdAt: -1 });

leadSchema.index(
  { name: 'text', email: 'text', company: 'text' },
  {
    weights: { name: 10, email: 5, company: 3 },
    name: 'lead_text_search',
  }
);

leadSchema.index({ name: 1 });
leadSchema.index({ email: 1 });
leadSchema.index({ company: 1 });

export const Lead = mongoose.model('Lead', leadSchema);
