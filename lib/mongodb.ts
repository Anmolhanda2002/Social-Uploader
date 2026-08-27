import mongoose from "mongoose";
import Post from "@/models/Post";
import PublishJob from "@/models/PublishJob";
import SocialAccount from "@/models/SocialAccount";

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  throw new Error("❌ MONGODB_URI is not defined in environment variables");
}

type MongooseCache = {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
};

declare global {
  // eslint-disable-next-line no-var
  var mongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache = global.mongooseCache ?? {
  conn: null,
  promise: null,
};

global.mongooseCache = cached;

/**
 * Connect to MongoDB
 */
export async function connectDB() {
  // Already connected
  if (cached.conn && mongoose.connection.readyState === 1) {
    console.log("✅ MongoDB: Using existing connection");
    return cached.conn;
  }

  // Connection already in progress
  if (cached.promise) {
    console.log("⏳ MongoDB: Waiting for existing connection...");
    return cached.promise;
  }

  console.log("🔄 MongoDB: Starting connection...");
  console.log(
    "🌐 MongoDB Host:",
    MONGODB_URI.replace(/\/\/.*?:.*?@/, "//*****:*****@")
  );

  cached.promise = mongoose
    .connect(MONGODB_URI, {
      bufferCommands: false,

      // Fail relatively quickly during development
      serverSelectionTimeoutMS: 10000,

      // Keep connections alive
      socketTimeoutMS: 45000,

      // Connection pool
      maxPoolSize: 10,
      minPoolSize: 1,

      // Retry temporary network failures
      retryWrites: true,
    })
    .then((mongooseInstance) => {
      console.log("========================================");
      console.log("✅ MongoDB CONNECTED SUCCESSFULLY");
      console.log("📦 Database:", mongooseInstance.connection.name);
      console.log("🖥️ Host:", mongooseInstance.connection.host);
      console.log("🚪 Port:", mongooseInstance.connection.port);
      console.log("========================================");

      return mongooseInstance;
    })
    .catch((error) => {
      console.error("========================================");
      console.error("❌ MONGODB CONNECTION FAILED");
      console.error("========================================");
      console.error("Error name:", error?.name);
      console.error("Error message:", error?.message);
      console.error("Full error:", error);
      console.error("========================================");

      cached.promise = null;

      throw error;
    });

  cached.conn = await cached.promise;

  return cached.conn;
}

/**
 * Ping MongoDB
 */
export async function pingDB() {
  try {
    console.log("🏓 MongoDB: Pinging database...");

    const connection = await connectDB();

    if (!connection.connection.db) {
      throw new Error("MongoDB database connection is not available");
    }

    const result = await connection.connection.db.admin().ping();

    console.log("✅ MongoDB PING SUCCESS");
    console.log("📡 Ping result:", result);

    return result;
  } catch (error) {
    console.error("❌ MongoDB PING FAILED");
    console.error(error);

    throw error;
  }
}

/**
 * Check MongoDB connection status
 */
export function getMongoDBStatus() {
  const states: Record<number, string> = {
    0: "DISCONNECTED",
    1: "CONNECTED",
    2: "CONNECTING",
    3: "DISCONNECTING",
  };

  const state = mongoose.connection.readyState;

  console.log("📊 MongoDB Connection Status:", states[state] ?? "UNKNOWN");

  return {
    state,
    status: states[state] ?? "UNKNOWN",
    database: mongoose.connection.name || null,
    host: mongoose.connection.host || null,
    port: mongoose.connection.port || null,
  };
}

/**
 * MongoDB event logging
 */
mongoose.connection.on("connected", () => {
  console.log("🟢 MongoDB event: connected");
});

mongoose.connection.on("disconnected", () => {
  console.log("🟡 MongoDB event: disconnected");
});

mongoose.connection.on("error", (error) => {
  console.error("🔴 MongoDB event: error");
  console.error(error);
});