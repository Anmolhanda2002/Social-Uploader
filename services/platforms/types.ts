export type PublishPayload = {
  title: string;
  description: string;
  mediaUrl: string;
  mediaType: "video" | "image";
  accessToken: string;
  refreshToken?: string;
  metadata?: Record<string, any>;
};

export type PublishResult = {
  success: boolean;
  platformPostId?: string;
  error?: string;
};

export interface PlatformPublisher {
  publish(payload: PublishPayload): Promise<PublishResult>;
}
