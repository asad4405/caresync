import express from "express";
import cors from "cors";
import "dotenv/config";
import { connectToMongoDB } from "./config/db.js";
import router from "./routes/index.js";
const app = express();
app.use(cors({
    origin: true,
    credentials: true,
}));
app.use(express.json());
async function ensureDatabaseConnected(_req, res, next) {
    try {
        await connectToMongoDB();
        next();
    }
    catch (error) {
        console.error("Database connection error:", error);
        return res.status(503).json({
            success: false,
            message: "Database connection failed.",
        });
    }
}
app.get("/", (_req, res) => {
    res.status(200).json({ success: true, message: "CareSync API is running." });
});
app.use("/api/v1", ensureDatabaseConnected, router);
export default app;
