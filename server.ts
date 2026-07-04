import express from "express";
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
      mockReply += "You can reach Rafael directly by using the 'Let's Talk' contact form on the page, or by copying his email address: imadummy72@gmail.com. He would love to hear from you!";
    } else {
      mockReply += "Rafael is a Senior Product Designer focused on design systems, frontend craft, and immersive UI micro-interactions. You can check his professional work, experiences, and direct contact details right here on this page!";
    }

    return res.json({ reply: mockReply });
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

  // Generate realistic organic seed-based contribution fallback data
  function generateMockContributions(username: string) {
    const contributions = [];
    const today = new Date();
    const oneYearAgo = new Date();
    oneYearAgo.setFullYear(today.getFullYear() - 1);
    
    // Deterministic seed based on username to keep the mock layout consistent for a given user
    let seed = 0;
    for (let i = 0; i < username.length; i++) {
      seed += username.charCodeAt(i);
    }
    
    const randomWithSeed = () => {
      const x = Math.sin(seed++) * 10000;
      return x - Math.floor(x);
    };

    let currentDate = new Date(oneYearAgo);
    let totalContributions = 0;
    let maxStreak = 0;
    let currentStreak = 0;
    
    while (currentDate <= today) {
      const dateStr = currentDate.toISOString().split('T')[0];
      const dayOfWeek = currentDate.getDay(); // 0 = Sun, 6 = Sat
      
      // Create organic coding patterns (more on weekdays, weekend dips, some random intense weeks)
      let probability = 0.35;
      if (dayOfWeek === 0 || dayOfWeek === 6) {
        probability = 0.12; // weekend dip
      }
      
      // Add seasonal/monthly waves
      const month = currentDate.getMonth();
      const isHighMonth = month === 1 || month === 4 || month === 9; // high months (Feb, May, Oct)
      if (isHighMonth) probability += 0.18;
      
      let count = 0;
      let level = 0;
      
      if (randomWithSeed() < probability) {
        // Pick active count
        const rand = randomWithSeed();
        if (rand < 0.65) {
          count = Math.floor(randomWithSeed() * 3) + 1; // 1-3
          level = 1;
        } else if (rand < 0.88) {
          count = Math.floor(randomWithSeed() * 4) + 4; // 4-7
          level = 2;
        } else if (rand < 0.96) {
          count = Math.floor(randomWithSeed() * 4) + 8; // 8-11
          level = 3;
        } else {
          count = Math.floor(randomWithSeed() * 6) + 12; // 12-17
          level = 4;
        }
      }
      
      totalContributions += count;
      
      if (count > 0) {
        currentStreak++;
        if (currentStreak > maxStreak) {
          maxStreak = currentStreak;
        }
      } else {
        currentStreak = 0;
      }
      
      contributions.push({
        date: dateStr,
        count,
        level
      });
      
      currentDate.setDate(currentDate.getDate() + 1);
    }
    
    return {
      username,
      totalContributions,
      streak: currentStreak,
      maxStreak,
      contributions,
      isPlaceholder: true
    };
  }

  // Fetch GitHub contribution graph data dynamically and parse it
  app.get("/api/github-contributions", async (req, res) => {
    const rawUsername = req.query.username as string;
    const username = (rawUsername || process.env.GITHUB_USERNAME || "saaikii").trim();

    if (!username) {
      return res.status(400).json({ error: "Username parameter is required" });
    }

    try {
      console.log(`[GitHub Contributions API] Fetching contributions for "${username}"...`);
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 4000);

      const response = await fetch(`https://github.com/users/${username}/contributions`, {
        signal: controller.signal,
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/115.0.0.0 Safari/537.36",
          "Accept": "text/html"
        }
      });
      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`Failed to fetch contributions page (Status: ${response.status})`);
      }

      const html = await response.text();
      
      // Parse day cells using a robust regexp
      const tdRegex = /<td[^>]*class="[^"]*ContributionCalendar-day[^"]*"[^>]*>/g;
      const tdMatches = html.match(tdRegex) || [];
      
      if (tdMatches.length === 0) {
        throw new Error("No contribution cells found in the response HTML.");
      }

      // Parse tooltips to map id -> tooltip text
      const tooltipMap = new Map<string, string>();
      const tooltipRegex = /<tool-tip[^>]*for="([^"]+)"[^>]*>([\s\S]*?)<\/tool-tip>/g;
      let match;
      while ((match = tooltipRegex.exec(html)) !== null) {
        const forId = match[1];
        const text = match[2].trim().replace(/<[^>]*>/g, ""); // Strip nested html tags
        tooltipMap.set(forId, text);
      }

      const contributions = [];
      let totalContributions = 0;
      let currentStreak = 0;
      let maxStreak = 0;

      for (const td of tdMatches) {
        const dateMatch = td.match(/data-date="([^"]+)"/);
        const levelMatch = td.match(/data-level="([^"]+)"/);
        const idMatch = td.match(/id="([^"]+)"/);

        if (dateMatch && levelMatch) {
          const date = dateMatch[1];
          const level = parseInt(levelMatch[1], 10);
          const id = idMatch ? idMatch[1] : null;

          // Resolve count
          let count = 0;
          const tooltipText = id ? tooltipMap.get(id) : null;
          
          if (tooltipText) {
            if (tooltipText.toLowerCase().includes("no contributions")) {
              count = 0;
            } else {
              const countMatch = tooltipText.match(/^([0-9,]+)/);
              if (countMatch) {
                count = parseInt(countMatch[1].replace(/,/g, ""), 10);
              } else {
                // fallback approximation
                count = level === 1 ? 1 : level === 2 ? 3 : level === 3 ? 6 : level === 4 ? 10 : 0;
              }
            }
          } else {
            // fallback approximation
            count = level === 1 ? 1 : level === 2 ? 3 : level === 3 ? 6 : level === 4 ? 10 : 0;
          }

          totalContributions += count;

          contributions.push({
            date,
            count,
            level
          });
        }
      }

      // Sort by date ascending to ensure proper streak calculations
      contributions.sort((a, b) => a.date.localeCompare(b.date));

      // Calculate streaks
      let streakCount = 0;
      for (const day of contributions) {
        if (day.count > 0) {
          streakCount++;
          if (streakCount > maxStreak) {
            maxStreak = streakCount;
          }
        } else {
          streakCount = 0;
        }
      }
      currentStreak = streakCount;

      console.log(`[GitHub Contributions API] Successfully parsed ${contributions.length} days for "${username}". Total: ${totalContributions}`);
      if (totalContributions === 0) {
        console.warn(`[GitHub Contributions API] 0 contributions parsed for "${username}". Utilizing beautiful seed-based mock fallback.`);
        const mockData = generateMockContributions(username);
        return res.json(mockData);
      }

      return res.json({
        username,
        totalContributions,
        streak: currentStreak,
        maxStreak,
        contributions,
        isPlaceholder: false
      });

    } catch (err: any) {
      console.warn(`[GitHub Contributions API] Scrape failed for "${username}", utilizing seed-based beautiful mock data. Reason: ${err.message}`);
      const mockData = generateMockContributions(username);
      return res.json(mockData);
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = __dirname.endsWith("dist") ? __dirname : path.join(__dirname, "dist");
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
