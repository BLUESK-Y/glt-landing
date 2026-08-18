import mongoose from 'mongoose';

/** A brand asking to run a campaign, captured from the campaign builder. */
const leadSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    brand: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, required: true, trim: true },
    state: { type: String, required: true },
    city: { type: String, required: true },
    hubs: { type: Number, required: true },
    duration: { type: String, required: true },
    storeMix: { type: String, required: true },
    preferredStart: Date,
    // Recomputed on the server at submit time — never trusted from the client.
    quotedTotal: Number,
    quotedAdvance: Number,
    status: {
      type: String,
      enum: ['new', 'contacted', 'quoted', 'won', 'lost'],
      default: 'new',
      index: true,
    },
  },
  { timestamps: true, versionKey: false },
);

export default mongoose.model('Lead', leadSchema);
