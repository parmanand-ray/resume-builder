// JWT auth middleware — har protected route pe lagta hai.
// Token valid ho to req.userId set hota hai, warna 401.
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import env from "../configs/env.js";

const protect = (req, res, next) => {
  const authHeader = req.headers.authorization || "";

  if (!authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Please log in to continue" });
  }

  const token = authHeader.slice(7).trim();

  try {
    const decoded = jwt.verify(token, env.jwtSecret);
    // Token me galat id ho to bhi DB query tak na pahunche
    if (!decoded?.id || !mongoose.isValidObjectId(decoded.id)) {
      return res.status(401).json({ message: "Invalid token" });
    }
    req.userId = decoded.id;
    next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({ message: "Your session has expired. Please log in again." });
    }
    return res.status(401).json({ message: "Invalid session. Please log in again." });
  }
};

export default protect;
