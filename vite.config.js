import checkDocuments from "./api/document-check.js";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fetchLiveOpportunities } from "./lib/liveFeed.js";
import { handleLocalAuth, handleLocalParticipation, handleLocalProfile } from "./lib/localBackend.js";

const SITE_URL = "https://setu-path.vercel.app";
const SITEMAP_VIEWS = [
  { path: "/", priority: "1.0", changefreq: "daily" },
  { path: "/?view=discover", priority: "0.9", changefreq: "daily" },
  { path: "/?view=notice", priority: "0.8", changefreq: "weekly" },
  { path: "/?view=tracker", priority: "0.7", changefreq: "weekly" },
  { path: "/?view=profile", priority: "0.6", changefreq: "monthly" },
];

function buildSitemapXml() {
  const lastmod = new Date().toISOString().slice(0, 10);
  const escapeXml = (str) => str.replace(/&/g, "&amp;");
  const entries = SITEMAP_VIEWS.map(({ path, priority, changefreq }) => {
    const base = `${SITE_URL}${path}`;
    const sep = path.includes("?") ? "&" : "?";
    const enUrl = escapeXml(base);
    const hiUrl = escapeXml(`${base}${sep}lang=hi`);
    const mrUrl = escapeXml(`${base}${sep}lang=mr`);
    return [
      "  <url>",
      `    <loc>${enUrl}</loc>`,
      `    <lastmod>${lastmod}</lastmod>`,
      `    <changefreq>${changefreq}</changefreq>`,
      `    <priority>${priority}</priority>`,
      `    <xhtml:link rel="alternate" hreflang="en-IN" href="${enUrl}" />`,
      `    <xhtml:link rel="alternate" hreflang="hi-IN" href="${hiUrl}" />`,
      `    <xhtml:link rel="alternate" hreflang="mr-IN" href="${mrUrl}" />`,
      `    <xhtml:link rel="alternate" hreflang="x-default" href="${enUrl}" />`,
      "  </url>",
    ].join("\n");
  });
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...entries,
    "</urlset>",
    "",
  ].join("\n");
}

function setuPathLiveApiPlugin() {
  return {
    name: "setupath-live-api",
    configureServer(server) {
      server.middlewares.use("/sitemap.xml", (_req, res) => {
        res.setHeader("Content-Type", "application/xml; charset=utf-8");
        res.statusCode = 200;
        res.end(buildSitemapXml());
      });
      server.middlewares.use("/api/document-check", checkDocuments);
      server.middlewares.use("/api/auth", handleLocalAuth);
      server.middlewares.use("/api/profile", handleLocalProfile);
      server.middlewares.use("/api/participation", handleLocalParticipation);
      server.middlewares.use("/api/live", async (req, res) => {
        if (req.method !== "GET") {
          res.statusCode = 405;
          res.end(JSON.stringify({ error: "Method not allowed" }));
          return;
        }
        try {
          const payload = await fetchLiveOpportunities();
          res.setHeader("Content-Type", "application/json");
          res.statusCode = 200;
          res.end(JSON.stringify(payload));
        } catch (err) {
          console.error("Local live feed fetch failed:", err);
          res.setHeader("Content-Type", "application/json");
          res.statusCode = 500;
          res.end(JSON.stringify({ error: "Failed to fetch live opportunities", items: [], sources: [] }));
        }
      });
    },
    generateBundle() {
      this.emitFile({
        type: "asset",
        fileName: "sitemap.xml",
        source: buildSitemapXml(),
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), setuPathLiveApiPlugin()],
});
