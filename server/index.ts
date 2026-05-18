import express from "express";
import cors from "cors";
import path from "path";
import rateLimit from "express-rate-limit";
import authRoutes from "./routes/authRoutes";
import bookmarkRoutes from "./routes/bookmarkRoutes";
import collectionRoutes from "./routes/collectionRoutes";
import tagRoutes from "./routes/tagRoutes";

const app = express();
const PORT = 5000;

app.set("trust proxy", 1);
app.use(cors());
app.use(express.json({ limit: "10mb" }));

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { error: "Too many attempts, please try again later" },
});

app.use("/api/auth/login", authLimiter);
app.use("/api/auth/register", authLimiter);

app.use("/api/auth", authRoutes);
app.use("/api/bookmarks", bookmarkRoutes);
app.use("/api/collections", collectionRoutes);
app.use("/api/tags", tagRoutes);

const clientDist = path.join(process.cwd(), "client", "dist");
app.use(express.static(clientDist));
app.get("/{*splat}", (_req, res) => {
  res.sendFile(path.join(clientDist, "index.html"));
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
});
