import { google } from "googleapis";
import fs from "fs";
import path from "path";
import type { PlatformPublisher, PublishPayload, PublishResult } from "./types";

function mediaStream(url: string) {
  if (url.startsWith("/uploads/")) return fs.createReadStream(path.join(process.cwd(), "public", url.replace(/^\//, "")));
  return undefined;
}

export const youtubePublisher: PlatformPublisher = {
  async publish(payload: PublishPayload): Promise<PublishResult> {
    try {
      if (payload.mediaType !== "video") return { success: false, error: "YouTube publishing requires a video." };
      const oauth2 = new google.auth.OAuth2(process.env.GOOGLE_CLIENT_ID, process.env.GOOGLE_CLIENT_SECRET);
      oauth2.setCredentials({ access_token: payload.accessToken, refresh_token: payload.refreshToken });
      const youtube = google.youtube({ version: "v3", auth: oauth2 });
      const stream = mediaStream(payload.mediaUrl);
      if (!stream) return { success: false, error: "For YouTube local development uploads, mediaUrl must start with /uploads/. For production use object storage and implement remote stream upload." };
      const response = await youtube.videos.insert({
        part: ["snippet", "status"],
        requestBody: {
          snippet: { title: payload.title, description: payload.description, categoryId: String(payload.metadata?.categoryId || "22") },
          status: { privacyStatus: payload.metadata?.privacyStatus || "public" },
        },
        media: { body: stream },
      });
      return { success: true, platformPostId: response.data.id || undefined };
    } catch (error: any) {
      return { success: false, error: error?.response?.data?.error?.message || error?.message || "YouTube publish failed" };
    }
  },
};
