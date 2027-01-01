# AI Video Studio Pro backend

This server keeps the Google AI Studio key on the server. Never put GEMINI_API_KEY in the Android app, HTML, or a public repository.

## Deploy with Render

1. Sign in to Render and create a new Web Service from this GitHub repository.
2. Set the Root Directory to `backend`.
3. Build command: `npm install`
4. Start command: `npm start`
5. Add environment variable `GEMINI_API_KEY` using the key from Google AI Studio.
6. Add environment variable `APP_ACCESS_TOKEN` with a long random secret. Do not publish it.
7. Deploy. Check `https://YOUR-SERVICE.onrender.com/health`.

The backend exposes:
- `GET /health`
- `POST /api/generate` with JSON: `imageBase64`, `mimeType`, `prompt`, optional `duration` (3-15), optional `aspectRatio` (9:16 or 16:9). Send the app token in `x-app-token`.

A successful request returns an MP4 file. Video generation can take over a minute and incurs Google API usage charges. Check Google AI Studio pricing and account limits before repeated use.

## Important
This backend source is not a hosted service yet. Deploy it first, then configure the resulting service URL and app token in the Android client. Do not share either secret publicly.
