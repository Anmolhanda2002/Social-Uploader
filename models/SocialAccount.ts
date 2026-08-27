import mongoose, { Schema, type Model } from "mongoose";

const SocialAccountSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: "User", default: null },
  platform: { type: String, enum: ["youtube", "instagram", "facebook", "tiktok", "linkedin", "x"], required: true },
  accountId: { type: String, default: "" },
  accountName: { type: String, required: true },
  username: { type: String, default: "" },
  accessToken: { type: String, default: "" },
  refreshToken: { type: String, default: "" },
  expiresAt: { type: Date, default: null },
  status: { type: String, enum: ["connected", "expired", "disconnected"], default: "connected" },
  metadata: { type: Schema.Types.Mixed, default: {} },
}, { timestamps: true });

SocialAccountSchema.index({ userId: 1, platform: 1, accountId: 1 }, { unique: true, sparse: true });

export default (mongoose.models.SocialAccount as Model<any>) || mongoose.model("SocialAccount", SocialAccountSchema);
