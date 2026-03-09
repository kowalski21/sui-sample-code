import express from "express";
import morgan from "morgan";
import { createTerminus } from "@godaddy/terminus";
import db from "./database.js";
import { suiClient } from "./client";
import { isValidSuiId } from "./helpers/utils";

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(morgan("combined"));
app.use(express.json());

// API Routes
app.get("/api/post", async (req, res) => {
  try {
    const posts = await db("post_events").select("*").orderBy("created_at", "desc");
    const ids = posts.map((item) => item.suit_id);

    const validIds = ids.filter(isValidSuiId);

    const response = await suiClient.multiGetObjects({
      ids: validIds,
      options: {
        showContent: true,
        showOwner: true,
        showType: true,
      },
    });
    res.json({
      success: true,
      data: posts,
      response,
    });
  } catch (error) {
    console.error("Error fetching posts:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch posts",
    });
  }
});

// Health check endpoint
app.get("/health", (req, res) => {
  res.json({ status: "OK" });
});

// Graceful shutdown handlers
async function onSignal() {
  console.log("Server is starting cleanup");
  await db.destroy();
  console.log("Database connection closed");
}

function onShutdown() {
  console.log("Cleanup finished, server is shutting down");
}

// Create server with terminus
const server = app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

createTerminus(server, {
  signal: "SIGINT",
  healthChecks: {
    "/health": () => Promise.resolve(),
  },
  onSignal,
  onShutdown,
});

export default app;
