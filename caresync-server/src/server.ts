import app from "./app.js";
import { connectToMongoDB } from "./config/db.js";

const port = Number(process.env.PORT ?? 5000);

async function startServer() {
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
        throw new Error("PORT must be a valid TCP port.");
    }

    await connectToMongoDB();
    app.listen(port, () => {
        console.info(`CareSync API listening on port ${port}.`);
    });
}

startServer().catch((error: unknown) => {
    console.error("Server startup failed.", error);
    process.exitCode = 1;
});