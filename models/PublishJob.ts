import mongoose, { Schema, type Model } from "mongoose";

const PublishJobSchema = new Schema({
  postId: { type: Schema.Types.ObjectId, ref: "Post", required: true },
  socialAccountId: { type: Schema.Types.ObjectId, ref: "SocialAccount", required: true },
  platform: { type: String, required: true },
  status: { type: String, enum: ["queued", "processing", "success", "failed"], default: "queued" },
  platformPostId: { type: String, default: "" },
  error: { type: String, default: null },
  attempts: { type: Number, default: 0 },
  publishedAt: { type: Date, default: null },
}, { timestamps: true });

PublishJobSchema.index({ postId: 1, platform: 1 });
PublishJobSchema.index({ status: 1, createdAt: -1 });

export default (mongoose.models.PublishJob as Model<any>) || mongoose.model("PublishJob", PublishJobSchema);
