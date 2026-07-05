import fetch from "node-fetch";

function generateMockCommitActivity(repoName: string) {
  const weeks = [];
  const seed = repoName.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0);
  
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
    weeks.push({
      days,
      total,
      week: weekStart
    });
  }
  return weeks;
}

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

  const isMockRepo = ["design-system-core", "interactive-physics-canvas", "framer-motion-sandbox", "portfolio-showcase-v3"].includes(repoName.toLowerCase());

  if (isMockRepo) {
    const mockData = generateMockCommitActivity(repoName);
    return res.status(200).json(mockData);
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

    console.log(`[GitHub Activity API] Fetching activity for ${owner}/${repoName}...`);
    const response = await fetch(url, { headers });

    if (response.status === 202) {
      console.log(`[GitHub Activity API] Returned 202 (calculating). Falling back to seeded mock data.`);
      const mockData = generateMockCommitActivity(repoName);
      return res.status(200).json(mockData);
    }

    if (response.ok) {
      const data = await response.json();
      if (Array.isArray(data) && data.length > 0) {
        return res.status(200).json(data);
      }
    }

    console.warn(`[GitHub Activity API] Failed fetch (Status: ${response.status}). Falling back to seeded mock data.`);
    const mockData = generateMockCommitActivity(repoName);
    return res.status(200).json(mockData);

  } catch (error: any) {
    console.error(`[GitHub Activity API] Error:`, error.message);
    const mockData = generateMockCommitActivity(repoName);
    return res.status(200).json(mockData);
  }
}
