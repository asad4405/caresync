import express, { type Express, type Request, type Response } from "express";
import cors from "cors";
import "dotenv/config";
import router from "./routes/index.js";

const app: Express = express();

app.use(cors());
app.use(express.json());

app.use("/api/v1", router);

app.get("/", (_req: Request, res: Response) => {
    res.status(200).json({ success: true, message: "CareSync API is running." });
});

export default app;