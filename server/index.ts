import express from "express";
import helmet from "helmet";

const app = express();
app.disable("x-powered-by");
app.use(helmet());
app.use(express.json({ limit: "32kb" }));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "bluerank-api", timestamp: new Date().toISOString() });
});

app.get("/api/config", (_req, res) => {
  res.json({
    appName: "BlueRank",
    authConfigured: Boolean(process.env.VITE_NEON_AUTH_URL),
  });
});

const port = Number(process.env.PORT || 3000);
app.listen(port, "0.0.0.0", () => {
  console.log(`BlueRank API listening on ${port}`);
});
