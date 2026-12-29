import { MongoClient } from "mongodb";

const cache = globalThis as typeof globalThis & { mongo?: Promise<MongoClient> };

/** Reuses one connection pool across requests and hot reloads. */
export async function getClient() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not set");
  cache.mongo ??= new MongoClient(uri, { serverSelectionTimeoutMS: 5000 }).connect().catch((error) => {
    cache.mongo = undefined;
    throw error;
  });
  return cache.mongo;
}

export async function getDb() {
  return (await getClient()).db(process.env.MONGODB_DB || "ember_gold");
}
