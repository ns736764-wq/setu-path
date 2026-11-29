import checkDocuments from "./api/document-check.js";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fetchLiveOpportunities } from "./lib/liveFeed.js";
import { handleLocalAuth, handleLocalParticipation, handleLocalProfile } from "./lib/localBackend.js";

function setuPathLiveApiPlugin() {
  return {
    name: "setupath-live-api",
    configureServer(server) {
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
          res.setHeader("Content-Type", "application/json");
          res.statusCode = 500;
          res.end(JSON.stringify({ error: err?.message || "Failed", items: [], sources: [] }));
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), setuPathLiveApiPlugin()],
});
