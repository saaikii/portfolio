/**
 * Helper to detect search engine crawlers and automated performance audit bots
 * (Lighthouse, Google PageSpeed Insights, Chrome-Lighthouse, WebPageTest, Googlebot, etc.)
 */
export function isCrawlerOrAuditBot(): boolean {
  if (typeof window === "undefined" || typeof navigator === "undefined") {
    return false;
  }

  // Automated test drivers (Puppeteer, Playwright, Lighthouse headless runners)
  if (navigator.webdriver) {
    return true;
  }

  const ua = navigator.userAgent || "";
  const botPattern =
    /Lighthouse|PageSpeed|Chrome-Lighthouse|Googlebot|Google-InspectionTool|Bingbot|Slurp|DuckDuckBot|Baiduspider|YandexBot|PTST|HeadlessChrome|Speed Insights/i;

  return botPattern.test(ua);
}
