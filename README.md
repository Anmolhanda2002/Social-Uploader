# SocialPulse — Multi-platform Next.js Publisher

A full-stack Next.js App Router project for uploading one image/video, connecting real social accounts with OAuth, storing connections in MongoDB, queueing publish jobs with BullMQ/Redis, and publishing through official platform APIs.

## Supported real integrations in this build

- YouTube: Google OAuth + YouTube Data API video upload
- Instagram: Instagram API with Instagram Login + content publishing
- Facebook Pages: Meta OAuth + Page video/photo publishing
- TikTok: TikTok Login Kit + Content Posting API Direct Post
- LinkedIn/X: UI placeholders are included; their adapters are intentionally not enabled yet because their current media publishing permissions/endpoints need separate app approval/configuration.

## Architecture

```text
Next.js Dashboard
   ↓
Next.js Route Handlers
   ↓
MongoDB / Mongoose ─── SocialAccount, Post, PublishJob
   ↓
BullMQ + Redis
   ↓
Worker process
   ↓
YouTube / Instagram / Facebook / TikTok APIs
```

## 1. Install

```bash
npm install
cp .env.example .env.local
```

Generate a real encryption key with Node:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Put that value into `TOKEN_ENCRYPTION_KEY`.

## 2. MongoDB

Set `MONGODB_URI` to your local MongoDB or Atlas connection string.

## 3. Redis

Run Redis locally or use a managed Redis provider:

```env
REDIS_URL=redis://127.0.0.1:6379
```

## 4. Run the app

Terminal 1:

```bash
npm run dev
```

Terminal 2:

```bash
npm run worker
```

Open `http://localhost:3000/dashboard`.

## 5. OAuth redirect URLs

For local development, configure these exact callback URLs in each developer console:

```text
http://localhost:3000/api/oauth/youtube/callback
http://localhost:3000/api/oauth/instagram/callback
http://localhost:3000/api/oauth/facebook/callback
http://localhost:3000/api/oauth/tiktok/callback
```

For production, replace localhost with your HTTPS domain.

## 6. Media storage

The included `/api/media` endpoint writes files to `public/uploads` for development only.

For Instagram, Facebook and TikTok, the media must be reachable by the platform. Set:

```env
PUBLIC_MEDIA_BASE_URL=https://your-public-media-domain.com
```

In production, replace the local upload route with S3, Cloudflare R2, Cloudinary, or another durable object store/CDN.

## 7. Platform setup

### YouTube

Create Google OAuth credentials, enable YouTube Data API v3, and add:

```env
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
```

The app requests `youtube.upload` and `youtube.readonly`.

### Instagram

Use the current Instagram API with Instagram Login. The account must be an Instagram Professional account (Business or Creator). Add:

```env
INSTAGRAM_APP_ID=
INSTAGRAM_APP_SECRET=
INSTAGRAM_GRAPH_API_VERSION=v25.0
```

The app requests `instagram_business_basic` and `instagram_business_content_publish`.

### Facebook Pages

Create a Meta app and configure Facebook Login. Add:

```env
META_APP_ID=
META_APP_SECRET=
META_GRAPH_API_VERSION=v25.0
```

The app requests Page permissions needed to list/manage Pages and publish Page media.

### TikTok

Create a TikTok developer app, enable Login Kit and Content Posting API, and obtain the required `video.publish` approval for Direct Post. Add:

```env
TIKTOK_CLIENT_KEY=
TIKTOK_CLIENT_SECRET=
```

## Important production requirements

1. Add real user authentication and scope every MongoDB record to the authenticated user.
2. Keep OAuth client secrets and refresh tokens server-side only.
3. Tokens are encrypted before storage when `TOKEN_ENCRYPTION_KEY` is configured.
4. Use object storage/CDN for videos and images; do not depend on `public/uploads` in production.
5. Run the BullMQ worker as a separate long-running process/container.
6. Add platform-specific token refresh handling and webhooks/status polling where supported.
7. Add rate limiting, audit logs, validation and per-user authorization before exposing the application publicly.
