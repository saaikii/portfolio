import express from "express";
import http from "http";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

// Cross-compatible __dirname helper for both dev (ESM via tsx) and production (CJS via esbuild)
let __dirname = "";
try {
  // @ts-ignore
  if (typeof __filename !== "undefined" && __filename) {
    // @ts-ignore
    __dirname = path.dirname(__filename);
  } else {
    // @ts-ignore
    __dirname = path.dirname(fileURLToPath(import.meta.url));
  }
} catch (e) {
  __dirname = process.cwd();
}

async function startServer() {
  const app = express();
  const server = http.createServer(app);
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

    // Try Gemini if GEMINI_API_KEY is available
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
      mockReply += "You can reach Rafael directly by using the 'Let's Talk' contact form on the page, or by copying his email address: abadrafael13@gmail.com. He would love to hear from you!";
    } else {
      mockReply += "Rafael is a Senior Product Designer focused on design systems, frontend craft, and immersive UI micro-interactions. You can check his professional work, experiences, and direct contact details right here on this page!";
    }

    return res.json({ reply: mockReply });
  });

  app.post("/api/contact", async (req, res) => {
    const { name, email, message, websiteUrl, clientDate, clientTime } = req.body || {};

    // Honeypot spam protection check
    if (websiteUrl) {
      console.log(`[Honeypot Triggered] Spam submission blocked. Suppressing email.`);
      return res.status(200).json({
        success: true,
        message: "Message simulation successful (Demo Mode)."
      });
    }

    if (!name || !email || !message) {
      return res.status(400).json({ error: "Name, email, and message are required fields" });
    }

    const resendApiKey = process.env.RESEND_API_KEY;

    if (!resendApiKey || resendApiKey.includes("YOUR_") || resendApiKey === "undefined") {
      console.log("No valid RESEND_API_KEY found. Simulating email send (Demo Mode).");
      return res.status(200).json({
        success: true,
        demo: true,
        message: "Message simulation successful (Demo Mode)."
      });
    }

    try {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${resendApiKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          from: "Portfolio Contact <onboarding@resend.dev>",
          to: "abadrafael13@gmail.com",
          subject: `New Portfolio Message from ${name}`,
        html: `
            <div style="background-color: #fcfcfc; padding: 40px 20px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; color: #1c1917; line-height: 1.5; -webkit-font-smoothing: antialiased;">
              <div style="max-width: 560px; margin: 0 auto; background-color: #ffffff; border: 1px solid #e7e5e4; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.03);">
                
                <!-- Top Accent (Subtle Neutral Line) -->
                <div style="height: 3px; background-color: #1c1917;"></div>
                
                <div style="padding: 40px;">
                  <!-- Logo / Header -->
                  <div style="margin-bottom: 35px; border-bottom: 1px solid #f5f5f4; padding-bottom: 20px;">
                    <table cellpadding="0" cellspacing="0" border="0" style="width: 100%;">
                      <tr>
                        <td>
                          <span style="font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; font-size: 11px; text-transform: uppercase; letter-spacing: 0.15em; color: #78716c; font-weight: 600;">
                            PORTFOLIO INQUIRY // DIRECT
                          </span>
                        </td>
                        <td style="text-align: right;">
                          <span style="font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; font-size: 11px; text-transform: uppercase; letter-spacing: 0.15em; color: #a8a29e;">
                            ${clientDate || new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                          </span>
                        </td>
                      </tr>
                    </table>
                  </div>

                  <!-- Main Headline -->
                  <h1 style="font-size: 28px; font-weight: 400; letter-spacing: -0.03em; margin: 0 0 30px 0; color: #1c1917; line-height: 1.2;">
                    A new message has arrived from <span style="font-weight: 600;">${name}</span>.
                  </h1>

                  <!-- Sender details -->
                  <div style="background-color: #fafaf9; border: 1px solid #f5f5f4; border-radius: 6px; padding: 18px; margin-bottom: 30px;">
                    <table cellpadding="0" cellspacing="0" border="0" style="width: 100%;">
                      <tr>
                        <td style="padding-bottom: 8px; font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: #78716c; width: 100px;">
                          Sender
                        </td>
                        <td style="padding-bottom: 8px; font-size: 14px; font-weight: 500; color: #1c1917;">
                          ${name}
                        </td>
                      </tr>
                      <tr>
                        <td style="padding-bottom: 8px; font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: #78716c;">
                          Email
                        </td>
                        <td style="padding-bottom: 8px; font-size: 14px; color: #2563eb;">
                          <a href="mailto:${email}" style="color: #2563eb; text-decoration: none; border-bottom: 1px solid rgba(37, 99, 235, 0.3); font-weight: 500;">${email}</a>
                        </td>
                      </tr>
                      <tr>
                        <td style="font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: #78716c;">
                          Received
                        </td>
                        <td style="font-size: 14px; color: #57534e;">
                          ${clientTime || new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', timeZoneName: 'short' })}
                        </td>
                      </tr>
                    </table>
                  </div>

                  <!-- Message Content -->
                  <div style="margin-bottom: 35px;">
                    <div style="font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; font-size: 11px; text-transform: uppercase; letter-spacing: 0.1em; color: #78716c; margin-bottom: 12px;">
                      Message
                    </div>
                    <div style="font-family: Georgia, Cambria, 'Times New Roman', Times, serif; font-size: 16px; line-height: 1.7; color: #292524; white-space: pre-wrap; font-style: italic; background-color: #ffffff; border-left: 3px solid #e7e5e4; padding-left: 20px; margin: 0;">${message}</div>
                  </div>

                  <!-- Reply CTA -->
                  <div style="margin-top: 35px; border-top: 1px solid #f5f5f4; padding-top: 25px; text-align: center;">
                    <a href="mailto:${email}?subject=Re:%20Portfolio%20Inquiry" style="display: inline-block; background-color: #1c1917; color: #ffffff; font-size: 12px; font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; text-transform: uppercase; letter-spacing: 0.12em; font-weight: 600; padding: 14px 28px; text-decoration: none; border-radius: 4px;">
                      Open Reply Email
                    </a>
                  </div>

                </div>

                <!-- Minimal Neutral Footer -->
                <div style="background-color: #fafaf9; border-top: 1px solid #e7e5e4; padding: 24px; text-align: center;">
                  <p style="font-size: 11px; color: #78716c; margin: 0; font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; text-transform: uppercase; letter-spacing: 0.05em; line-height: 1.6;">
                    Secure Direct Channel &bull; Designed by Rafael
                  </p>
                </div>

              </div>
            </div>
          `
        })
      });

      const data: any = await response.json();

      if (response.ok) {
        return res.status(200).json({ success: true, data });
      } else {
        console.error("Resend API error response:", data);
        return res.status(response.status).json({ error: data.message || "Failed to send email via Resend" });
      }
    } catch (error: any) {
      console.error("Error sending email via Resend:", error);
      return res.status(500).json({ error: "Internal server error while sending email" });
    }
  });

  function detectTechnologies(repo: any): { name: string; icon: null }[] {
    const detected = new Set<string>();
    
    if (repo.language) {
      detected.add(repo.language);
    }

    const techMap = [
      { name: "React", patterns: ["react", "reactjs", "react-native"] },
      { name: "TypeScript", patterns: ["typescript", "ts"] },
      { name: "JavaScript", patterns: ["javascript", "js", "node"] },
      { name: "Next.js", patterns: ["nextjs", "next.js", "next-"] },
      { name: "Vue", patterns: ["vue", "vuejs", "vue.js", "nuxt"] },
      { name: "Svelte", patterns: ["svelte", "sveltekit"] },
      { name: "Angular", patterns: ["angular", "angularjs"] },
      { name: "Tailwind CSS", patterns: ["tailwind", "tailwindcss", "tailwind-css"] },
      { name: "Node.js", patterns: ["nodejs", "node.js"] },
      { name: "Express", patterns: ["express", "expressjs"] },
      { name: "FastAPI", patterns: ["fastapi"] },
      { name: "Python", patterns: ["python", "django", "flask"] },
      { name: "Go", patterns: ["go", "golang"] },
      { name: "Rust", patterns: ["rust", "cargo"] },
      { name: "Ruby on Rails", patterns: ["ruby", "rails"] },
      { name: "PHP", patterns: ["php", "laravel", "symfony"] },
      { name: "Docker", patterns: ["docker", "dockerfile", "kubernetes"] },
      { name: "PostgreSQL", patterns: ["postgres", "postgresql", "psql"] },
      { name: "MongoDB", patterns: ["mongodb", "mongo"] },
      { name: "Firebase", patterns: ["firebase", "firestore"] },
      { name: "Supabase", patterns: ["supabase"] },
      { name: "GraphQL", patterns: ["graphql", "apollo"] },
      { name: "Prisma", patterns: ["prisma"] },
      { name: "Vite", patterns: ["vite", "vitejs"] },
      { name: "Figma", patterns: ["figma", "design-system", "ui/ux"] },
      { name: "Stripe", patterns: ["stripe", "payment"] },
      { name: "Framer Motion", patterns: ["framer", "framer-motion", "motion"] },
      { name: "Three.js", patterns: ["three", "threejs", "webgl"] },
      { name: "D3.js", patterns: ["d3", "d3js"] },
    ];

    const searchString = `${repo.name || ""} ${repo.description || ""}`.toLowerCase();
    const topics = (repo.topics && Array.isArray(repo.topics)) 
      ? repo.topics.map((t: string) => t.toLowerCase()) 
      : [];

    for (const tech of techMap) {
      if (detected.has(tech.name)) continue;

      const isMatched = tech.patterns.some(pattern => {
        if (topics.some((topic: string) => topic === pattern || topic.includes(pattern))) {
          return true;
        }
        return searchString.includes(pattern);
      });

      if (isMatched) {
        detected.add(tech.name);
      }
    }

    if (detected.size === 0) {
      detected.add("Web Technology");
    }

    return Array.from(detected).slice(0, 5).map(name => ({
      name,
      icon: null
    }));
  }

  // Fetch GitHub repositories dynamically and map them to our Project schema
  app.get("/api/github-projects", async (req, res) => {
    const rawUsername = req.query.username as string;
    const username = (rawUsername || process.env.GITHUB_USERNAME || "saaikii").trim();
    const token = process.env.GITHUB_TOKEN;

    if (!username) {
      return res.status(400).json({ error: "Username query parameter or GITHUB_USERNAME environment variable is required" });
    }

    try {
      const cleanToken = token ? token.trim() : "";
      const hasToken = cleanToken !== "" && !cleanToken.includes("YOUR_") && cleanToken !== "undefined" && cleanToken !== "null";

      let repos: any[] = [];
      let fetchSuccess = false;
      let fallbackCause = "";

      // Attempt 1: If we have a token, first try to fetch the authenticated user's repositories (public + private)
      if (hasToken && !fetchSuccess) {
        try {
          const authValue = cleanToken.toLowerCase().startsWith("bearer ") || cleanToken.toLowerCase().startsWith("token ")
            ? cleanToken
            : `Bearer ${cleanToken}`;

          console.log(`[GitHub API] Attempting fetch for authenticated user's total repos (public & private) via /user/repos...`);
          const response = await fetch("https://api.github.com/user/repos?sort=updated&per_page=100", {
            headers: {
              "Accept": "application/vnd.github.v3+json",
              "User-Agent": "aistudio-portfolio-agent",
              "Authorization": authValue
            }
          });

          if (response.ok) {
            const fetchedRepos = (await response.json()) as any[];
            console.log(`[GitHub API] Received ${fetchedRepos.length} total repos from /user/repos.`);
            
            // Filter to those matching requested username
            const matchedRepos = fetchedRepos.filter(
              (r: any) => r.owner?.login?.toLowerCase() === username.toLowerCase()
            );

            if (matchedRepos.length > 0) {
              repos = matchedRepos;
              fetchSuccess = true;
              console.log(`[GitHub API] Found ${repos.length} matched repos from /user/repos matching "${username}".`);
            } else if (username.toLowerCase() === "saaikii" || username.toLowerCase() === (process.env.GITHUB_USERNAME || "").toLowerCase()) {
              repos = fetchedRepos;
              fetchSuccess = true;
              console.log(`[GitHub API] Loaded all ${repos.length} repos from /user/repos for owner "${username}".`);
            } else {
              console.warn(`[GitHub API] Visited /user/repos, but none matched owner name "${username}".`);
            }
          } else {
            const errText = await response.text();
            fallbackCause = `OAuth fetch for /user/repos returned status ${response.status}: ${errText}`;
            console.warn(`[GitHub API] ${fallbackCause}`);
          }
        } catch (err: any) {
          fallbackCause = `OAuth fetch for /user/repos error: ${err.message}`;
          console.error(`[GitHub API] ${fallbackCause}`);
        }
      }

      // Attempt 2: Fetch specific user's public repos WITH token if requested user is different or Attempt 1 was a skipped/non-matching owner
      if (hasToken && !fetchSuccess) {
        try {
          const authValue = cleanToken.toLowerCase().startsWith("bearer ") || cleanToken.toLowerCase().startsWith("token ")
            ? cleanToken
            : `Bearer ${cleanToken}`;

          console.log(`[GitHub API] Attempting token-based public fetch for user "${username}"...`);
          const response = await fetch(`https://api.github.com/users/${username}/repos?sort=updated&per_page=100`, {
            headers: {
              "Accept": "application/vnd.github.v3+json",
              "User-Agent": "aistudio-portfolio-agent",
              "Authorization": authValue
            }
          });

          if (response.ok) {
            const fetched = (await response.json()) as any[];
            if (fetched && fetched.length > 0) {
              repos = fetched;
              fetchSuccess = true;
              console.log(`[GitHub API] Loaded ${repos.length} public repos for user "${username}" via token.`);
            } else {
              console.log(`[GitHub API] Token-based public fetch for ${username} returned 0 repos.`);
            }
          } else {
            const errText = await response.text();
            console.warn(`[GitHub API] Token fetch for /users/${username}/repos returned ${response.status}: ${errText}`);
          }
        } catch (err: any) {
          console.error(`[GitHub API] Token fetch for /users/${username}/repos error: ${err.message}`);
        }
      }

      // Attempt 3: Fetch anonymously as robust fallback (for standard public items, bypasses any token issues completely)
      if (!fetchSuccess) {
        try {
          console.log(`[GitHub API] Retrying standard anonymous fetch for user "${username}"...`);
          const response = await fetch(`https://api.github.com/users/${username}/repos?sort=updated&per_page=100`, {
            headers: {
              "Accept": "application/vnd.github.v3+json",
              "User-Agent": "aistudio-portfolio-agent"
            }
          });

          if (response.ok) {
            const fetched = (await response.json()) as any[];
            if (fetched && fetched.length > 0) {
              repos = fetched;
              fetchSuccess = true;
              console.log(`[GitHub API] Loaded ${repos.length} repos anonymously for user "${username}".`);
            } else {
              console.log(`[GitHub API] Anonymous fetch for ${username} returned 0 repos.`);
            }
          } else {
            const errText = await response.text();
            console.warn(`[GitHub API] Anonymous fetch returned status ${response.status}: ${errText}`);
          }
        } catch (err: any) {
          console.error(`[GitHub API] Standard anonymous fetch failure: ${err.message}`);
        }
      }

    // Gracefully fallback to gorgeous curated showcases if API failed or returned 0 repositories
    const isPlaceholder = !fetchSuccess || repos.length === 0;
    if (isPlaceholder) {
      console.log(`[GitHub API] Bypassing empty/failed fetch for "${username}". Generating beautiful branded showcases instead.`);
      repos = [
        {
          id: 900001,
          name: "design-system-core",
          full_name: `${username}/design-system-core`,
          description: "A premium, high-performance UI design system styled with Tailwind CSS, custom motion tokens, and fluid typography hierarchies.",
          language: "TypeScript",
          fork: false,
          stargazers_count: 142,
          forks_count: 24,
          watchers_count: 142,
          homepage: `https://github.com/${username}/design-system-core`,
          html_url: `https://github.com/${username}/design-system-core`,
          updated_at: new Date().toISOString(),
          languageStats: { "TypeScript": 154020, "CSS": 34912, "HTML": 10521 }
        },
        {
          id: 900002,
          name: "interactive-physics-canvas",
          full_name: `${username}/interactive-physics-canvas`,
          description: "Stunning 2D physics sandbox and layout controller powering interactive web elements with Matter.js and high-fps rendering.",
          language: "TypeScript",
          fork: false,
          stargazers_count: 89,
          forks_count: 11,
          watchers_count: 89,
          homepage: `https://github.com/${username}/interactive-physics-canvas`,
          html_url: `https://github.com/${username}/interactive-physics-canvas`,
          updated_at: new Date().toISOString(),
          languageStats: { "TypeScript": 98402, "JavaScript": 15410, "HTML": 3410 }
        },
        {
          id: 900003,
          name: "framer-motion-sandbox",
          full_name: `${username}/framer-motion-sandbox`,
          description: "Immersive gestures, smooth layout transitions, and customizable scroll-triggered components to craft fluid digital experiences.",
          language: "TypeScript",
          fork: false,
          stargazers_count: 76,
          forks_count: 7,
          watchers_count: 76,
          homepage: `https://github.com/${username}/framer-motion-sandbox`,
          html_url: `https://github.com/${username}/framer-motion-sandbox`,
          updated_at: new Date().toISOString(),
          languageStats: { "TypeScript": 52104, "CSS": 12040, "HTML": 2100 }
        },
        {
          id: 900004,
          name: "portfolio-showcase-v3",
          full_name: `${username}/portfolio-showcase-v3`,
          description: "The official codebase powering this high-end interactive portfolio template. Fully responsive with modular x-axis layout.",
          language: "React",
          fork: false,
          stargazers_count: 65,
          forks_count: 5,
          watchers_count: 65,
          homepage: `https://github.com/${username}/portfolio-showcase-v3`,
          html_url: `https://github.com/${username}/portfolio-showcase-v3`,
          updated_at: new Date().toISOString(),
          languageStats: { "TypeScript": 210452, "CSS": 54210, "HTML": 12450 }
        }
      ];
    }

    // Filter out forks so we display the user's original work, but fallback to all if none exist
    let filteredRepos = repos.filter(repo => !repo.fork);
    if (filteredRepos.length === 0) {
      filteredRepos = repos;
    }

    // Limit language fetching to first 15 repos for swift API speed and rate-limit guard
    const targetRepos = filteredRepos.slice(0, 15);

    const projects = await Promise.all(targetRepos.map(async (repo, idx) => {
      // Map language to dynamic technology entries using a real detector
      const techList = detectTechnologies(repo);

      // Fetch dynamic languages from the repository's languages_url
      let languageStats: Record<string, number> = repo.languageStats || {};
      
      if (!isPlaceholder && repo.languages_url) {
        try {
          const authValue = cleanToken && hasToken
            ? (cleanToken.toLowerCase().startsWith("bearer ") || cleanToken.toLowerCase().startsWith("token ") 
                ? cleanToken 
                : `Bearer ${cleanToken}`)
            : null;

          const langRes = await fetch(repo.languages_url, {
            headers: authValue ? {
              "Accept": "application/vnd.github.v3+json",
              "User-Agent": "aistudio-portfolio-agent",
              "Authorization": authValue
            } : {
              "Accept": "application/vnd.github.v3+json",
              "User-Agent": "aistudio-portfolio-agent"
            }
          });
          if (langRes.ok) {
            languageStats = (await langRes.json()) as Record<string, number>;
          }
        } catch (e) {
          console.warn(`Error fetching languages for ${repo.name}:`, e);
        }
      }

      // Fallback in case languages_url is empty
      if (Object.keys(languageStats).length === 0 && repo.language) {
        languageStats = { [repo.language]: 100 };
      }

      const tags = [repo.language || "Open Source"];
      if (repo.topics && Array.isArray(repo.topics)) {
        tags.push(...repo.topics.slice(0, 3));
      }

      const year = repo.updated_at ? new Date(repo.updated_at).getFullYear().toString() : "2025";

      // Seed with Unsplash/Picsum to make sure every project looks absolutely gorgeous and themed
      const imageUrl = `https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=80&sig=${repo.id || idx}`;

      return {
        id: repo.id || idx + 1000,
        title: repo.name.replace(/[-_]/g, " ").replace(/\w\S*/g, (txt: string) => {
          return txt.charAt(0).toUpperCase() + txt.substring(1).toLowerCase();
        }),
        year,
        category: repo.language ? `${repo.language} Repo` : "Open Source Project",
        image: imageUrl,
        images: [
          imageUrl,
          `https://images.unsplash.com/photo-1542831371-29b0f74f9713?auto=format&fit=crop&w=1200&q=80&sig=${(repo.id || idx) + 1}`,
        ],
        description: repo.description || `A dynamic open-source project hosted on GitHub: ${repo.name}. Fully open for contribution, testing, and sharing. Star the repository to show support!`,
        technologies: techList,
        tags: Array.from(new Set(tags)),
        liveDemoUrl: repo.homepage || repo.html_url,
        caseStudyUrl: repo.html_url,
        stargazersCount: repo.stargazers_count,
        forksCount: repo.forks_count,
        watchersCount: repo.watchers_count,
        fullName: repo.full_name,
        languageStats,
        updatedAt: repo.pushed_at || repo.updated_at || new Date().toISOString()
      };
    }));

      return res.json({ 
        projects, 
        username, 
        isPlaceholder,
        hasToken,
        debug: fallbackCause || (repos.length === 0 ? "GitHub returned 0 repositories matching search." : null)
      });
    } catch (err: any) {
      console.error("Error fetching GitHub projects:", err);
      return res.status(500).json({ error: err.message || "Internal server error" });
    }
  });

  // Fetch GitHub repository commit activity heatmap data
  app.get("/api/github-commit-activity", async (req, res) => {
    const rawRepo = req.query.repo as string;
    if (!rawRepo) {
      return res.status(400).json({ error: "Repo query parameter is required" });
    }

    const token = process.env.GITHUB_TOKEN;
    const cleanToken = token ? token.trim() : "";
    const hasToken = cleanToken !== "" && !cleanToken.includes("YOUR_") && cleanToken !== "undefined" && cleanToken !== "null";

    let repoName = rawRepo;
    let owner = (process.env.GITHUB_USERNAME || "saaikii").trim();

    if (rawRepo.includes("/")) {
      const parts = rawRepo.split("/");
      owner = parts[0];
      repoName = parts[1];
    }

    const generateMockLocal = (name: string) => {
      const weeks = [];
      const seed = name.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0);
      for (let w = 0; w < 52; w++) {
        const days = [];
        const wave = Math.sin((w / 52) * Math.PI * 4);
        const activityThreshold = (seed % 10) / 10 * 0.3 + 0.2;
        const isSprintWeek = wave + (Math.sin(w + seed) * 0.5) > activityThreshold;
        
        let total = 0;
        for (let d = 0; d < 7; d++) {
          let commits = 0;
          if (isSprintWeek) {
            const isWeekend = d === 0 || d === 6;
            const probability = isWeekend ? 0.2 : 0.6;
            if (Math.sin(w * 7 + d + seed) * 0.5 + 0.5 < probability) {
              commits = Math.floor(((w * 3 + d * 5 + seed) % 6) + 1);
            }
          } else {
            if (Math.sin(w * 13 + d * 7 + seed) * 0.5 + 0.5 < 0.08) {
              commits = 1;
            }
          }
          days.push(commits);
          total += commits;
        }
        const weekStart = Math.floor((Date.now() - (52 - w) * 7 * 24 * 60 * 60 * 1000) / 1000);
        weeks.push({ days, total, week: weekStart });
      }
      return weeks;
    };

    const isMockRepo = ["design-system-core", "interactive-physics-canvas", "framer-motion-sandbox", "portfolio-showcase-v3"].includes(repoName.toLowerCase());

    if (isMockRepo) {
      return res.status(200).json(generateMockLocal(repoName));
    }

    try {
      const url = `https://api.github.com/repos/${owner}/${repoName}/stats/commit_activity`;
      const headers: Record<string, string> = {
        "Accept": "application/vnd.github.v3+json",
        "User-Agent": "aistudio-portfolio-agent"
      };

      if (hasToken) {
        headers["Authorization"] = cleanToken.toLowerCase().startsWith("bearer ") || cleanToken.toLowerCase().startsWith("token ")
          ? cleanToken
          : `Bearer ${cleanToken}`;
      }

      const response = await fetch(url, { headers });

      if (response.status === 202) {
        return res.status(200).json(generateMockLocal(repoName));
      }

      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data) && data.length > 0) {
          return res.status(200).json(data);
        }
      }

      return res.status(200).json(generateMockLocal(repoName));
    } catch (e) {
      return res.status(200).json(generateMockLocal(repoName));
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR === "true" ? false : { server },
      },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = __dirname.endsWith("dist") ? __dirname : path.join(__dirname, "dist");
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
