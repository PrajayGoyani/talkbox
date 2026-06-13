import mongoose, { Document, Schema } from "mongoose";

export interface IQuote extends Document {
  text: string;
  author?: string;
  category: "motivation" | "tip" | "announcement";
  active: boolean;
  createdAt: Date;
}

const quoteSchema = new Schema<IQuote>({
  text: { type: String, required: true },
  author: { type: String, default: null },
  category: {
    type: String,
    enum: ["motivation", "tip", "announcement"],
    default: "motivation",
  },
  active: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
});

quoteSchema.index({ active: 1 });

const Quote = mongoose.model<IQuote>("Quote", quoteSchema);
export default Quote;
