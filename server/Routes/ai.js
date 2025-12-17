import express from "express";
import { requireAuth, requireAdmin } from "../Middleware/authMiddleware.js";

const router = express.Router();

router.post(
  "/generate-description",
  requireAuth,
  requireAdmin,
  async (req, res) => {
    try {
      const { name, category, colors, sizes, price } = req.body;

      if (!name)
        return res.status(400).json({ error: "Product name is required" });

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) return res.status(500).json({ error: "API Key missing" });

      const productInfo = [
        `Product: ${name}`,
        category ? `Category: ${category}` : null,
        colors && colors.length ? `Colors: ${colors.join(", ")}` : null,
        sizes && sizes.length ? `Sizes: ${sizes.join(", ")}` : null,
        price ? `Price: PKR ${price}` : null,
      ]
        .filter(Boolean)
        .join("\n");

      // 1. UPDATED PROMPT: Requesting 200+ words
      const prompt = `You are a professional product copywriter for Nerozy, a premium brand selling traditional Balochi handmade shoes (chappal). Write a detailed, engaging, and authentic product description of at least 200 words.

Product details:
${productInfo}

Structure the description to cover these points in a flowing narrative:
1. **Heritage:** The rich history of Balochi craftsmanship.
2. **Material:** The quality of the pure leather and stitching.
3. **Comfort:** The durability of the sole (tire sole) and foot comfort.
4. **Style:** How it pairs perfectly with traditional Shalwar Kameez.

Guidelines:
- **Length must be at least 200 words.**
- Use **bold** for key features (like **Handmade**, **Pure Leather**, **Double Stitching**).
- Do NOT use markdown headers (like # or ##), just plain text paragraphs.
- Do NOT include the price.
- Ensure the final sentence is complete.

Write only the description:`;

      // 2. FIXED MODEL NAME: Changed '2.5' back to '1.5' to fix the limit error
      const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

      const geminiRes = await fetch(geminiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 1000, // 3. Increased limit to prevent cut-off sentences
          },
        }),
      });

      if (!geminiRes.ok) {
        const errText = await geminiRes.text();
        console.error("Gemini API error:", errText);
        return res
          .status(500)
          .json({ error: "Failed to generate description" });
      }

      const data = await geminiRes.json();
      const description =
        data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || "";

      if (!description) {
        return res.status(500).json({ error: "Empty response from AI" });
      }

      res.json({ description });
    } catch (err) {
      console.error("AI generate-description error:", err);
      res.status(500).json({ error: "Internal server error" });
    }
  }
);

export default router;
