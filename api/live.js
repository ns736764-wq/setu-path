import { fetchLiveOpportunities } from "../lib/liveFeed.js";
import { applyApiSecurity } from "../lib/apiSecurity.js";

export default async function handler(req, res) {
  if (applyApiSecurity(req, res, ["GET"])) return;
  res.setHeader("Content-Type", "application/json");
  if (req.method !== "GET") {
    res.statusCode = 405;
    res.end(JSON.stringify({ error: "Method not allowed" }));
    return;
  }
  try {
    const payload = await fetchLiveOpportunities();
    res.setHeader("Cache-Control", "s-maxage=300, stale-while-revalidate=600");
    res.statusCode = 200;
    res.end(JSON.stringify(payload));
  } catch (err) {
    console.error("Live feed fetch failed:", err);
    res.setHeader("Cache-Control", "no-store");
    res.statusCode = 500;
    res.end(JSON.stringify({
      error: "Failed to fetch live opportunities",
      items: [],
      sources: [],
    }));
  }
}
