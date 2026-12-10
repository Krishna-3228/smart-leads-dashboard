import mongoose from "mongoose";
import { seedDefaultUsers } from "./seed";

let connectionPromise: Promise<typeof mongoose> | null = null;

/**
 * Establishes and caches a MongoDB connection across serverless invocations
 * and local server startups.
 */
const connectDB = async (): Promise<typeof mongoose> => {
  if (mongoose.connection.readyState === 1) {
    return mongoose;
  }

  if (!connectionPromise) {
    const mongoUri = process.env.MONGO_URI;
    if (!mongoUri) {
      throw new Error("MONGO_URI environment variable is not defined");
    }

    connectionPromise = mongoose
      .connect(mongoUri)
      .then(async (conn) => {
        console.log("MongoDB connected");
        await seedDefaultUsers();
        return conn;
      })
      .catch((error) => {
        connectionPromise = null;
        throw error;
      });
  }

  return connectionPromise;
};

export default connectDB;
