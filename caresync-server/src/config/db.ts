import "dotenv/config";
import { MongoClient, type Db } from "mongodb";

let client: MongoClient | undefined;
let database: Db | undefined;

export async function connectToMongoDB(): Promise<Db> {
    if (database) return database;

    const url = process.env.MONGODB_URL;
    if (!url) {
        throw new Error("MONGODB_URL is not configured.");
    }

    client ??= new MongoClient(url);
    try {
        await client.connect();
        const connectedDatabase = client.db("caresync");
        await connectedDatabase.command({ ping: 1 });
        database = connectedDatabase;
        console.info("Connected to MongoDB.");
        return connectedDatabase;
    } catch (error) {
        await client.close();
        client = undefined;
        throw error;
    }
}

export function getDb(): Db {
    if (!database) {
        throw new Error("MongoDB has not been connected.");
    }
    return database;
}

// Call this only when your application terminates
export async function disconnectFromMongoDB() {
    if (!client) return;
    await client.close();
    client = undefined;
    database = undefined;
}