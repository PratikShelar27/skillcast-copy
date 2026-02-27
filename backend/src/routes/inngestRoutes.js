import express from "express";
import { connectDB } from "../lib/db.js";
import User from "../models/User.js";
import { upsertStreamUser, deleteStreamUser } from "../lib/stream.js";

const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const payload = req.body || {};
    const event = payload.event || payload;
    const name = event?.name || payload?.name || payload?.type || '';

    if (name.includes('user.created') || name.includes('clerk/user.created')) {
      await connectDB();
      const { id, email_addresses = [], first_name, last_name, image_url } = event.data || event || {};
      const email = email_addresses[0]?.email_address;
      const userName = `${first_name || ''} ${last_name || ''}`.trim();

      // Check if user with this clerkId already exists
      let user = await User.findOne({ clerkId: id });
      
      if (!user && email) {
        // If not, check if a user with this email exists and merge
        user = await User.findOne({ email });
        if (user) {
          user.clerkId = id;
          user.name = userName || user.name;
          user.profileImage = image_url || user.profileImage;
          await user.save();
        }
      }
      
      if (!user) {
        // Create new user
        user = await User.create({
          clerkId: id,
          email: email || "",
          name: userName,
          profileImage: image_url || "",
        });
      }

      await upsertStreamUser({
        id: user.clerkId.toString(),
        name: user.name,
        image: user.profileImage,
      });

      return res.status(200).json({ ok: true });
    }

    if (name.includes('user.deleted') || name.includes('clerk/user.deleted')) {
      await connectDB();
      const { id } = event.data || event || {};
      await User.deleteOne({ clerkId: id });
      await deleteStreamUser(id.toString());
      return res.status(200).json({ ok: true });
    }

    return res.status(204).send();
  } catch (err) {
    console.error('Webhook handler error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
