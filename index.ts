import express from "express";
import cors from "cors";
import { toNodeHandler, fromNodeHeaders } from "better-auth/node";
import { auth } from "./auth.js";
import path from "node:path";
import { requirePageAuth } from "./middleware/requireAuth.js";
import adminRoutes from "./routes/admin.js";

const app = express();
const port = process.env.PORT || 3000;

app.all("/api/auth/*splat", toNodeHandler(auth));

app.use(adminRoutes);

app.use(
  cors({
    origin: [`http://localhost:${port}`, `http://127.0.0.1:${port}`],
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    credentials: true,
  })
);
app.use(express.json());

const publicDir = path.resolve("frontend_public");
const privateDir = path.resolve("frontend_private");

app.use(express.static(publicDir));
app.use("/", requirePageAuth, express.static(privateDir));

app.get("/secure_page", async (req, res) => {
  const session = await auth.api.getSession({
    headers: fromNodeHeaders(req.headers),
  });

  if (!session) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  return res.json({ user: session.user, session: session.session, message: "You have access to this secure page!" });
});

app.get("/health", (req, res) => {
  res.status(200).send("Server is healthy");
});

app.listen(port, () => {
  console.log(`Ready at http://localhost:${port}`);
});

export default app;