import { GoogleGenAI } from "@google/genai";

export default async function handler(req: any, res: any) {
  // CORS Headers for Vercel
  res.setHeader("Access-Control-Allow-Credentials", "true");
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,OPTIONS,PATCH,DELETE,POST,PUT");
  res.setHeader(
    "Access-Control-Allow-Headers",
    "X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version"
  );

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { message, context } = req.body || {};

  const systemInstruction = `You are a helpful assistant for Rafael's portfolio. Rafael is a Senior Product Designer. 
  Here is his portfolio context: ${JSON.stringify(context || {})}.
  Answer ONLY questions related to Rafael's professional background, projects, and experiences based on this context. 
  If asked about anything outside of this, or if the question is unrelated to his professional life, 
  politely explain that you can only provide information about Rafael's portfolio.`;

  // Try Gemini if GEMINI_API_KEY is available
  if (process.env.GEMINI_API_KEY) {
    try {
      const ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          }
        }
      });
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: message || "",
        config: {
          systemInstruction,
        },
      });
      if (response.text) {
        return res.json({ reply: response.text });
      }
    } catch (error: any) {
      console.error("Gemini error in Vercel serverless function:", error);
    }
  }

  // Fallback when no keys are available or both failed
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
}
