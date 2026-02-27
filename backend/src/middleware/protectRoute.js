import { requireAuth } from "@clerk/express";
import User from "../models/User.js";
import { ENV } from "../lib/env.js";
import { upsertStreamUser } from "../lib/stream.js";

async function fetchClerkUser(clerkId) {
  const secret = ENV.CLERK_SECRET_KEY;
  if (!secret) return null;

  const url = `https://api.clerk.com/v1/users/${clerkId}`;
  try {
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${secret}`, "Content-Type": "application/json" },
    });
    if (!res.ok) return null;
    return await res.json();
  } catch (err) {
    console.error("Error fetching Clerk user:", err);
    return null;
  }
}

export const protectRoute = [
  requireAuth(),
  async (req, res, next) => {
    try {
      const clerkId = req.auth().userId;

      if (!clerkId) return res.status(401).json({ message: "Unauthorized - invalid token" });

      // find user in db by clerk ID
      let user = await User.findOne({ clerkId });

      // If user doesn't exist yet, fetch from Clerk API and create
      if (!user) {
        const clerkUser = await fetchClerkUser(clerkId);
        if (!clerkUser) return res.status(404).json({ message: "User not found" });

        const { id, email_addresses = [], first_name = "", last_name = "", image_url = "" } = clerkUser;
        const email = email_addresses[0]?.email_address || "";
        const name = `${first_name} ${last_name}`.trim() || "";

        // Check if user with this email already exists
        let existingUser = email ? await User.findOne({ email }) : null;

        if (existingUser) {
          // Merge: update existing user with clerkId and other Clerk data
          existingUser.clerkId = id;
          existingUser.name = name;
          existingUser.profileImage = image_url || "";
          user = await existingUser.save();
        } else {
          // Create new user
          user = await User.create({
            clerkId: id,
            email,
            name,
            profileImage: image_url || "",
          });
        }

        // upsert stream user for chat/video
        try {
          await upsertStreamUser({ id: user.clerkId.toString(), name: user.name, image: user.profileImage });
        } catch (e) {
          console.warn("Stream upsert failed:", e.message || e);
        }
      }

      // attach user to req
      req.user = user;

      next();
    } catch (error) {
      console.error("Error in protectRoute middleware", error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  },
];
