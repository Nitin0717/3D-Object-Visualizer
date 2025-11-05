import { MongoClient, type Db } from "mongodb"

let cachedClient: MongoClient | null = null
let cachedDb: Db | null = null

export async function connectToDatabase() {
  if (cachedClient && cachedDb) {
    return { client: cachedClient, db: cachedDb }
  }

  const uri = process.env.MONGODB_URI
  if (!uri) {
    throw new Error("MONGODB_URI environment variable is not set")
  }

  const client = new MongoClient(uri)
  await client.connect()

  const db = client.db("3d-visualizer")

  // Create collections if they don't exist
  const collections = await db.listCollections().toArray()
  const collectionNames = collections.map((c) => c.name)

  if (!collectionNames.includes("users")) {
    await db.createCollection("users")
    await db.collection("users").createIndex({ email: 1 }, { unique: true })
  }

  if (!collectionNames.includes("models")) {
    await db.createCollection("models")
    await db.collection("models").createIndex({ userId: 1 })
  }

  if (!collectionNames.includes("sessions")) {
    await db.createCollection("sessions")
    await db.collection("sessions").createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 })
  }

  cachedClient = client
  cachedDb = db

  return { client, db }
}
