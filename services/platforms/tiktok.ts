import type { PlatformPublisher, PublishPayload, PublishResult } from "./types";

async function api(pathname: string, token: string, body: any) {
  const response = await fetch(`https://open.tiktokapis.com/v2${pathname}`, { method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json; charset=UTF-8" }, body: JSON.stringify(body) });
  const data = await response.json();
  if (!response.ok || data.error?.code !== "ok") throw new Error(data.error?.message || `TikTok API ${response.status}`);
  return data;
}

export const tiktokPublisher: PlatformPublisher = {
  async publish(payload: PublishPayload): Promise<PublishResult> {
    try {
      if (!payload.mediaUrl.startsWith("http")) return { success: false, error: "TikTok direct posting requires a public media URL or a storage upload adapter." };
      const creator = await api("/post/publish/creator_info/query/", payload.accessToken, {});
      const privacy = payload.metadata?.privacyLevel || creator.data.privacy_level_options?.[0] || "SELF_ONLY";
      if (payload.mediaType === "image") {
        const result = await api("/post/publish/content/init/", payload.accessToken, {
          post_info: { title: payload.description || payload.title, privacy_level: privacy },
          source_info: { source: "PULL_FROM_URL", photo_images: [payload.mediaUrl], photo_cover_index: 0 },
          post_mode: "DIRECT_POST", media_type: "PHOTO",
        });
        return { success: true, platformPostId: result.data.publish_id };
      }
      const result = await api("/post/publish/video/init/", payload.accessToken, {
        post_info: { title: payload.description || payload.title, privacy_level: privacy, disable_duet: false, disable_comment: false, disable_stitch: false },
        source_info: { source: "PULL_FROM_URL", video_url: payload.mediaUrl },
      });
      return { success: true, platformPostId: result.data.publish_id };
    } catch (error: any) {
      return { success: false, error: error?.message || "TikTok publish failed" };
    }
  },
};
