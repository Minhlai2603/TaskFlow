import "dotenv/config";
import app from "./app";

const PORT = process.env.PORT ?? 3001;

// ─── Start Server ─────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`🚀 TaskFlow API running on http://localhost:${PORT}`);
  console.log(`📊 Environment: ${process.env.NODE_ENV ?? "development"}`);
});
