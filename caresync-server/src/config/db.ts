import "dotenv/config";
import { MongoClient, type Db } from "mongodb";

const globalForMongo = globalThis as typeof globalThis & {
    __caresyncServerMongoClient?: MongoClient;
    __caresyncServerMongoDb?: Db;
    __caresyncServerMongoPromise?: Promise<Db>;
};

export async function connectToMongoDB(): Promise<Db> {
    if (globalForMongo.__caresyncServerMongoDb) {
        return globalForMongo.__caresyncServerMongoDb;
    }

    if (globalForMongo.__caresyncServerMongoPromise) {
        return globalForMongo.__caresyncServerMongoPromise;
    }

    const url = process.env.MONGODB_URL;
    if (!url) {
        throw new Error("MONGODB_URL is not configured.");
    }

    const connectPromise = (async () => {
        const client =
            globalForMongo.__caresyncServerMongoClient ??
            new MongoClient(url, {
                maxPoolSize: 10,
                serverSelectionTimeoutMS: 10000,
            });
        globalForMongo.__caresyncServerMongoClient = client;

        try {
            await client.connect();
            const connectedDatabase = client.db("caresync");
            await connectedDatabase.command({ ping: 1 });
            globalForMongo.__caresyncServerMongoDb = connectedDatabase;
            console.info("Connected to MongoDB.");
            return connectedDatabase;
        } catch (error) {
            await client.close().catch(() => {});
            globalForMongo.__caresyncServerMongoClient = undefined;
            globalForMongo.__caresyncServerMongoDb = undefined;
            throw error;
        } finally {
            globalForMongo.__caresyncServerMongoPromise = undefined;
        }
    })();

    globalForMongo.__caresyncServerMongoPromise = connectPromise;
    return connectPromise;
}

export function getDb(): Db {
    if (!globalForMongo.__caresyncServerMongoDb) {
        throw new Error("MongoDB has not been connected.");
    }
    return globalForMongo.__caresyncServerMongoDb;
}

// Call this only when your application terminates
export async function disconnectFromMongoDB() {
    const client = globalForMongo.__caresyncServerMongoClient;
    if (!client) return;
    await client.close();
    globalForMongo.__caresyncServerMongoClient = undefined;
    globalForMongo.__caresyncServerMongoDb = undefined;
    globalForMongo.__caresyncServerMongoPromise = undefined;
}
