import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function startServer() {
  const app = express();
  const PORT = 3000;
  
  app.use(express.json());

  // API routes
  app.post("/api/chat", async (req, res) => {
    const { message, context } = req.body;
    
    const systemInstruction = `You are a helpful assistant for Rafael's portfolio. Rafael is a Senior Product Designer. 
    Here is his portfolio context: ${JSON.stringify(context)}.
    Answer ONLY questions related to Rafael's professional background, projects, and experiences based on this context. 
    If asked about anything outside of this, or if the question is unrelated to his professional life, 
    politely explain that you can only provide information about Rafael's portfolio.`;

    // 1. Try Groq if GROQ_API_KEY is available
    if (process.env.GROQ_API_KEY) {
      try {
        const groqResponse = await fetch("https://api.groq.com/openai/v1/chat/completions", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${process.env.GROQ_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: "llama-3.3-70b-versatile",
            messages: [
              { role: "system", content: systemInstruction },
              { role: "user", content: message }
            ],
            temperature: 0.7,
            max_tokens: 1024,
          }),
        });

        if (groqResponse.ok) {
          const data = (await groqResponse.json()) as any;
          const reply = data.choices?.[0]?.message?.content;
          if (reply) {
            return res.json({ reply });
          }
        } else {
          const errText = await groqResponse.text();
          console.error("Groq response error:", errText);
        }
      } catch (error) {
        console.error("Groq fetch error:", error);
      }
    }

    // 2. Try Gemini if GEMINI_API_KEY is available
    if (process.env.GEMINI_API_KEY) {
      try {
        const ai = new GoogleGenAI({
          apiKey: process.env.GEMINI_API_KEY,
          httpOptions: {
            headers: {
              'User-Agent': 'aistudio-build',
            }
          }
        });
        const response = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: message,
          config: {
            systemInstruction,
          },
        });
        if (response.text) {
          return res.json({ reply: response.text });
        }
      } catch (error) {
        console.error("Gemini error:", error);
      }
    }

    // 3. Fallback when no keys are available or both failed
    const lowercaseMsg = message?.toLowerCase() || "";
    let mockReply = "Hello! I am running in local-assist mode. ";
    if (lowercaseMsg.includes("about") || lowercaseMsg.includes("who")) {
      mockReply += "Rafael is a Senior Product Designer who crafts high-performance digital products and memorable interactive experiences. He specializes in bridging the gap between pixel-perfect visual design, interactive motion, and technical implementation. Feel free to explore the 'About' section to learn more about his journey!";
    } else if (lowercaseMsg.includes("project") || lowercaseMsg.includes("work")) {
      mockReply += "Rafael has worked on highly polished interactive systems, 3D web visualizations, and elegant user interfaces. You can view key projects, including details, years, and technologies used, in the 'Works' section of this portfolio page!";
    } else if (lowercaseMsg.includes("skill") || lowercaseMsg.includes("technolog") || lowercaseMsg.includes("stack")) {
      mockReply += "Rafael is highly proficient in interactive Figma prototyping, React, TypeScript, Tailwind CSS, Framer Motion, Spline 3D, and Adobe Creative Suite. You can view his skills marquee and experiences grid directly on the page!";
    } else if (lowercaseMsg.includes("contact") || lowercaseMsg.includes("email") || lowercaseMsg.includes("talk") || lowercaseMsg.includes("hire")) {
      mockReply += "You can reach Rafael directly by using the 'Let's Talk' contact form on the page, or by copying his email address: imadummy72@gmail.com. He would love to hear from you!";
    } else {
      mockReply += "Rafael is a Senior Product Designer focused on design systems, frontend craft, and immersive UI micro-interactions. You can check his professional work, experiences, and direct contact details right here on this page!";
    }

    return res.json({ reply: mockReply });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
