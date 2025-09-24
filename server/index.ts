import express, { type Request, type Response } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import authRoutes from "./routes/auth";
import { PORT } from "./config";

const app = express();

// app.use(express.json());
app.use((req, res, next) => {
  if (["POST", "PUT", "PATCH"].includes(req.method)) {
    express.json()(req, res, next);
  } else {
    next();
  }
});

app.use(cookieParser());

app.get("/", (req: Request, res: Response) => {
  res.json({ message: "Hello sir!" });
});

app.use("/api/v1", authRoutes);

app.use(cors());

app.listen(PORT, async () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
