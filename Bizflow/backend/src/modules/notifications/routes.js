import express from "express";
import jwt from "jsonwebtoken";
import { Notification } from "./notification.model.js";
import { User } from "../auth/user.model.js";

const router = express.Router();

function auth(req, res, next) {
  const h = req.headers.authorization;
  if (!h?.startsWith("Bearer "))
    return res.status(401).json({ error: "Unauthorized" });
  try {
    req.user = jwt.verify(h.slice(7), process.env.JWT_SECRET || "devsecret");
    next();
  } catch {
    return res.status(401).json({ error: "Invalid token" });
  }
}

// Create a broadcast notification (Manager/Admin only)
router.post("/broadcast", auth, async (req, res) => {
  const me = await User.findById(req.user.sub).select("role organization");
  if (!me) return res.status(404).json({ error: "User not found" });
  if (!["Manager", "Admin"].includes(me.role))
    return res.status(403).json({ error: "Forbidden" });
  const { title, message, audience } = req.body || {};
  if (!message || String(message).trim().length === 0)
    return res.status(400).json({ error: "Message is required" });
  const aud =
    audience && ["All", "Employees"].includes(audience)
      ? audience
      : "Employees";
  const doc = await Notification.create({
    title: title?.trim() || null,
    message: String(message).trim(),
    audience: aud,
    organization: me.organization || null,
    createdBy: me._id,
  });
  res.status(201).json({ item: doc });
});

// List notifications visible to the current user
router.get("/", auth, async (req, res) => {
  const me = await User.findById(req.user.sub).select("role organization");
  if (!me) return res.status(404).json({ error: "User not found" });
  const q = {};
  // If in an org, show org-specific and global (organization: null). Else show global only
  if (me.organization)
    q.$or = [{ organization: me.organization }, { organization: null }];
  else q.organization = null;
  // Audience filtering
  if (me.role === "Employee") q.audience = { $in: ["All", "Employees"] };
  // Managers/Admins can also see all audiences
  const items = await Notification.find(q).sort({ createdAt: -1 }).limit(200);
  res.json({ items });
});

// Mark as read (optional)
router.post("/:id/read", auth, async (req, res) => {
  const id = req.params.id;
  await Notification.updateOne(
    { _id: id },
    { $addToSet: { readBy: req.user.sub } }
  );
  res.json({ ok: true });
});

export const notificationsRouter = router;
