import express from "express";

const app = express();
app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type,x-app-token");
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});
app.use(express.json({ limit: "12mb" }));

const PORT = process.env.PORT || 8080;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const APP_ACCESS_TOKEN = process.env.APP_ACCESS_TOKEN;

app.get("/health", (_req, res) => {
  res.json({
    ok: true,
    service: "AI Video Studio Pro backend",
    configured: Boolean(GEMINI_API_KEY && APP_ACCESS_TOKEN)
  });
});

app.post("/api/generate", async (req, res) => {
  try {
    if (!GEMINI_API_KEY || !APP_ACCESS_TOKEN) {
      return res.status(503).json({ error: "Server belum dikonfigurasi. Atur GEMINI_API_KEY dan APP_ACCESS_TOKEN di hosting." });
    }

    const suppliedToken = req.get("x-app-token");
    if (!suppliedToken || suppliedToken !== APP_ACCESS_TOKEN) {
      return res.status(401).json({ error: "Token aplikasi tidak valid." });
    }

    const { imageBase64, mimeType, prompt, duration, aspectRatio } = req.body || {};
    if (typeof imageBase64 !== "string" || !imageBase64.length) {
      return res.status(400).json({ error: "Foto belum dikirim." });
    }
    if (typeof prompt !== "string" || prompt.trim().length < 3) {
      return res.status(400).json({ error: "Cerita video terlalu pendek." });
    }

    const cleanBase64 = imageBase64.replace(/^data:image\/[^;]+;base64,/, "");
    if (cleanBase64.length > 10_000_000) {
      return res.status(413).json({ error: "Ukuran foto terlalu besar. Pilih foto di bawah sekitar 7 MB." });
    }

    const allowedMime = ["image/jpeg", "image/png", "image/webp"];
    const safeMime = allowedMime.includes(mimeType) ? mimeType : "image/jpeg";
    const seconds = Math.max(3, Math.min(15, Number(duration) || 8));
    const ratio = aspectRatio === "16:9" ? "16:9" : "9:16";

    const detailedPrompt = [
      prompt.trim(),
      "Create one coherent, realistic image-to-video scene. Preserve the main subject's identity, face, colors, proportions, clothing or markings, and recognizable details from the reference image. Natural movement and physically plausible motion. Stable character appearance throughout. No unwanted character redesign."
    ].join("\n\n");

    const googleResponse = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/interactions?key=" + encodeURIComponent(GEMINI_API_KEY),
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "gemini-omni-1.2-flash",
          input: [
            { type: "image", data: cleanBase64, mime_type: safeMime },
            { type: "text", text: detailedPrompt }
          ],
          response_format: {
            type: "video",
            aspect_ratio: ratio,
            duration: seconds + "s"
          },
          generation_config: {
            video_config: { task: "image_to_video" }
          }
        })
      }
    );

    const payload = await googleResponse.json().catch(() => ({}));
    if (!googleResponse.ok) {
      const message = payload?.error?.message || "Google AI menolak permintaan video.";
      return res.status(googleResponse.status).json({ error: message });
    }

    let videoData = payload?.output_video?.data;
    if (!videoData && Array.isArray(payload?.steps)) {
      for (const step of payload.steps) {
        for (const item of (step?.content || [])) {
          if (item?.type === "video" && item?.data) videoData = item.data;
        }
      }
    }

    if (!videoData) {
      return res.status(502).json({
        error: "Google belum mengembalikan file video. Status: " + (payload?.status || "tidak diketahui"),
        interactionId: payload?.id || null
      });
    }

    const videoBuffer = Buffer.from(videoData, "base64");
    res.setHeader("Content-Type", "video/mp4");
    res.setHeader("Content-Disposition", 'attachment; filename="ai-video-studio.mp4"');
    res.setHeader("Cache-Control", "no-store");
    return res.status(200).send(videoBuffer);
  } catch (error) {
    console.error("generate error:", error?.message || error);
    return res.status(500).json({ error: "Server mengalami kesalahan saat membuat video." });
  }
});

app.listen(PORT, () => {
  console.log("AI Video Studio Pro backend listening on port " + PORT);
});
