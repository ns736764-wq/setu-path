import { fetchLiveOpportunities } from "../lib/liveFeed.js";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }
  try {
    const payload = await fetchLiveOpportunities();
    res.setHeader("Cache-Control", "s-maxage=300, stale-while-revalidate=600");
    return res.status(200).json(payload);
  } catch (err) {
    return res.status(500).json({
      error: "Failed to fetch live opportunities",
      message: err?.message || "Unknown error",
      items: [],
      sources: [],
    });
  }
}
