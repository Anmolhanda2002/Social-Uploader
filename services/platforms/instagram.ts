import type { PlatformPublisher, PublishPayload, PublishResult } from "./types";

const graphBase = () => `https://graph.instagram.com/${process.env.INSTAGRAM_GRAPH_API_VERSION || "v24.0"}`;

async function getJson(url: string, init?: RequestInit) {
  const response = await fetch(url, init);
  const data = await response.json();
  if (!response.ok || data.error) throw new Error(data.error?.message || `Instagram API ${response.status}`);
  return data;
}

export const instagramPublisher: PlatformPublisher = {
  async publish(payload: PublishPayload): Promise<PublishResult> {
    try {
      const igUserId = payload.metadata?.instagramUserId;
      if (!igUserId) return { success: false, error: "Instagram account ID is missing." };
      if (!payload.mediaUrl.startsWith("http")) return { success: false, error: "Instagram publishing requires a publicly accessible media URL. Configure PUBLIC_MEDIA_BASE_URL and object storage." };

      const params = new URLSearchParams({
        access_token: payload.accessToken,
        caption: payload.description || payload.title,
      });
      if (payload.mediaType === "video") {
        params.set("media_type", "REELS");
        params.set("video_url", payload.mediaUrl);
      } else {
        params.set("image_url", payload.mediaUrl);
      }
      const container = await getJson(`${graphBase()}/${igUserId}/media?${params.toString()}`, { method: "POST" });

      for (let i = 0; i < 30; i++) {
        const status = await getJson(`${graphBase()}/${container.id}?fields=status_code&access_token=${encodeURIComponent(payload.accessToken)}`);
        if (status.status_code === "FINISHED") break;
        if (["ERROR", "EXPIRED"].includes(status.status_code)) return { success: false, error: `Instagram media container status: ${status.status_code}` };
        await new Promise((r) => setTimeout(r, 2000));
      }

      const published = await getJson(`${graphBase()}/${igUserId}/media_publish?creation_id=${encodeURIComponent(container.id)}&access_token=${encodeURIComponent(payload.accessToken)}`, { method: "POST" });
      return { success: true, platformPostId: published.id };
    } catch (error: any) {
      return { success: false, error: error?.message || "Instagram publish failed" };
    }
  },
};
