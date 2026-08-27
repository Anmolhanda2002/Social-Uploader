import type { PlatformPublisher, PublishPayload, PublishResult } from "./types";

export const facebookPublisher: PlatformPublisher = {
  async publish(payload: PublishPayload): Promise<PublishResult> {
    try {
      const pageId = payload.metadata?.facebookPageId;
      const version = process.env.META_GRAPH_API_VERSION || "v25.0";
      if (!pageId) return { success: false, error: "Facebook Page ID is missing." };
      if (!payload.mediaUrl.startsWith("http")) return { success: false, error: "Facebook remote publishing requires a publicly accessible media URL." };

      if (payload.mediaType === "video") {
        const body = new URLSearchParams({
          file_url: payload.mediaUrl,
          title: payload.title,
          description: payload.description,
          access_token: payload.accessToken,
        });
        const response = await fetch(`https://graph.facebook.com/${version}/${pageId}/videos`, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body });
        const data = await response.json();
        if (!response.ok || data.error) throw new Error(data.error?.message || "Facebook video publish failed");
        return { success: true, platformPostId: data.id };
      }

      const body = new URLSearchParams({ url: payload.mediaUrl, caption: payload.description || payload.title, access_token: payload.accessToken });
      const response = await fetch(`https://graph.facebook.com/${version}/${pageId}/photos`, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body });
      const data = await response.json();
      if (!response.ok || data.error) throw new Error(data.error?.message || "Facebook photo publish failed");
      return { success: true, platformPostId: data.post_id || data.id };
    } catch (error: any) {
      return { success: false, error: error?.message || "Facebook publish failed" };
    }
  },
};
