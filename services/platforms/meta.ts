import type { PlatformPublisher, PublishPayload, PublishResult } from './types';
export const metaPublisher: PlatformPublisher = { async publish(_payload:PublishPayload):Promise<PublishResult>{ return {success:false,error:'Meta API adapter not configured. Add Meta OAuth and required Facebook/Instagram permissions.'}; } };
