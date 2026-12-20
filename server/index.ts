import express from "express";
import helmet from "helmet";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { api } from "./routes.js";

const app = express();
app.disable("x-powered-by");
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:"],
      connectSrc: ["'self'", "https://*.neon.tech", "https://*.neon.build"],
    },
  },
}));
app.use(express.json({ limit: "32kb" }));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "bluerank-api", timestamp: new Date().toISOString() });
});

app.get("/api/config", (_req, res) => {
  res.json({ appName: "BlueRank", authConfigured: Boolean(process.env.NEON_AUTH_URL) });
});

app.use("/api", api);

if (process.env.NODE_ENV === "production") {
  const here = path.dirname(fileURLToPath(import.meta.url));
  const webRoot = path.resolve(here, "../../dist");
  app.use(express.static(webRoot));
  app.get("/{*splat}", (_req, res) => res.sendFile(path.join(webRoot, "index.html")));
}

const port = Number(process.env.PORT || 3000);
app.listen(port, "0.0.0.0", () => {
  console.log(`BlueRank server listening on ${port}`);
});
