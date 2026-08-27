import type { Platform } from "@/lib/platforms";
import { facebookPublisher } from "./facebook";
import { instagramPublisher } from "./instagram";
import { tiktokPublisher } from "./tiktok";
import { youtubePublisher } from "./youtube";
import type { PlatformPublisher } from "./types";

export function getPublisher(platform: Platform): PlatformPublisher {
  switch (platform) {
    case "youtube": return youtubePublisher;
    case "instagram": return instagramPublisher;
    case "facebook": return facebookPublisher;
    case "tiktok": return tiktokPublisher;
    default: return { publish: async () => ({ success: false, error: `${platform} publishing adapter is not enabled in this build.` }) };
  }
}
