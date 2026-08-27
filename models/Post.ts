import mongoose, { Schema, type Model } from "mongoose";

const PostSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: "User", default: null },
  title: { type: String, required: true, trim: true },
  description: { type: String, default: "" },
  mediaUrl: { type: String, default: "" },
  mediaType: { type: String, enum: ["image", "video"], default: "video" },
  platforms: [{ type: String, enum: ["youtube", "instagram", "facebook", "tiktok", "linkedin", "x"] }],
  status: { type: String, enum: ["draft", "scheduled", "processing", "published", "partial", "failed"], default: "draft" },
  scheduledAt: { type: Date, default: null },
  publishedAt: { type: Date, default: null },
}, { timestamps: true });

PostSchema.index({ createdAt: -1 });
PostSchema.index({ status: 1, scheduledAt: 1 });

export default (mongoose.models.Post as Model<any>) || mongoose.model("Post", PostSchema);
