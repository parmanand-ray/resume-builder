// MongoDB connection — server crash-loop nahi karega.
// HTTP server pehle start hota hai (Render ko port mil jaata hai), DB background me
// retry ke saath connect hota rehta hai aur logs me saaf reason dikhata hai.
import mongoose from "mongoose";
import env from "./env.js";

// Logs me sirf host dikhao — username/password kabhi print nahi hona chahiye
const hostOf = (uri) => uri.replace(/^mongodb(\+srv)?:\/\//, "").split("@").pop().split(/[/?]/)[0];

// Common Atlas errors ke liye human-friendly hint
const hintFor = (error) => {
  const msg = String(error?.message || "");
  if (/whitelist|ReplicaSetNoPrimary|Could not connect to any servers/i.test(msg)) {
    return "Atlas me Network Access > IP Access List me 0.0.0.0/0 (ya Render ke outbound IPs) add karo.";
  }
  if (/bad auth|Authentication failed/i.test(msg)) {
    return "MongoDB username/password galat hai — Atlas > Database Access check karo (password me special chars ho to URL-encode karo).";
  }
  if (/ENOTFOUND|querySrv/i.test(msg)) {
    return "Cluster ka hostname galat hai ya DNS fail hua — MONGODB_URI dobara copy karo.";
  }
  if (/Invalid scheme|Invalid connection string/i.test(msg)) {
    return "MONGODB_URI 'mongodb://' ya 'mongodb+srv://' se start hona chahiye.";
  }
  return "MONGODB_URI aur Atlas settings check karo.";
};

export const isDbConnected = () => mongoose.connection.readyState === 1;

let retryTimer = null;

const connectDB = async (attempt = 1) => {
  if (!env.mongoUri) {
    console.error(
      "[db] ❌ MONGODB_URI set nahi hai. Render > Environment me MONGODB_URI add karo. " +
        "Tab tak API 503 (database unavailable) return karegi.",
    );
    return false;
  }
  if (!/^mongodb(\+srv)?:\/\//.test(env.mongoUri)) {
    console.error("[db] ❌ MONGODB_URI invalid hai — 'mongodb://' ya 'mongodb+srv://' se start hona chahiye.");
    return false;
  }

  try {
    await mongoose.connect(env.mongoUri, { serverSelectionTimeoutMS: 10000 });
    console.log(`[db] ✅ MongoDB connected (${hostOf(env.mongoUri)})`);
    return true;
  } catch (error) {
    // Exponential backoff: 5s, 10s, 20s ... max 60s
    const delay = Math.min(60000, 5000 * 2 ** (attempt - 1));
    console.error(`[db] ❌ MongoDB connection failed (attempt ${attempt}): ${error.message}`);
    console.error(`[db] 💡 Hint: ${hintFor(error)}`);
    console.error(`[db] 🔁 ${Math.round(delay / 1000)}s baad dobara try karenge...`);
    clearTimeout(retryTimer);
    retryTimer = setTimeout(() => connectDB(attempt + 1), delay);
    retryTimer.unref?.();
    return false;
  }
};

mongoose.connection.on("disconnected", () => {
  if (env.mongoUri) console.warn("[db] ⚠️  MongoDB disconnected — mongoose khud reconnect try karega.");
});

export const disconnectDB = async () => {
  clearTimeout(retryTimer);
  await mongoose.disconnect();
};

export default connectDB;
