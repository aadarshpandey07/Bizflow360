import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { User } from "./user.model.js";
import { Organization } from "../orgs/org.model.js";

// Simple JWT auth middleware (could be moved to shared file if reused elsewhere)
function authenticate(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith("Bearer "))
    return res.status(401).json({ error: "Missing authorization header" });
  const token = auth.slice(7);
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || "devsecret");
    req.user = payload; // { sub, role }
    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
}

export const authRouter = express.Router();

authRouter.post("/register", async (req, res) => {
  const { email, password, name, role, orgCode } = req.body;
  if (!email || !password)
    return res.status(400).json({ error: "Email & password required" });
  const existing = await User.findOne({ email });
  if (existing) return res.status(400).json({ error: "Email already used" });
  const allowedRoles = ["Admin", "Manager", "Employee"];
  const finalRole = allowedRoles.includes(role) ? role : "Employee";
  const hash = await bcrypt.hash(password, 10);
  let org = null;
  if (orgCode) {
    org = await Organization.findOne({
      code: String(orgCode).trim().toUpperCase(),
    }).select("_id");
    if (!org)
      return res.status(400).json({ error: "Invalid organization code" });
  }
  const user = await User.create({
    email,
    password: hash,
    role: finalRole,
    name,
    organization: org?._id,
  });
  const expires = process.env.JWT_EXPIRES || "8h";
  const token = jwt.sign(
    { sub: user._id, role: user.role },
    process.env.JWT_SECRET || "devsecret",
    { expiresIn: expires }
  );
  res
    .status(201)
    .json({
      token,
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
        name: user.name,
      },
    });
});

authRouter.post("/login", async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user) return res.status(401).json({ error: "Invalid credentials" });
  const ok = await bcrypt.compare(password, user.password);
  if (!ok) return res.status(401).json({ error: "Invalid credentials" });
  const expires = process.env.JWT_EXPIRES || "8h";
  const token = jwt.sign(
    { sub: user._id, role: user.role },
    process.env.JWT_SECRET || "devsecret",
    { expiresIn: expires }
  );
  res.json({
    token,
    user: { id: user._id, email: user.email, role: user.role, name: user.name },
  });
});

// Current user profile
authRouter.get("/me", authenticate, async (req, res) => {
  const user = await User.findById(req.user.sub).select("email role name");
  if (!user) return res.status(404).json({ error: "User not found" });
  res.json({
    user: { id: user._id, email: user.email, role: user.role, name: user.name },
  });
});

// List users (restricted to managerial roles). Optional role filter via query (?role=Employee)
authRouter.get("/users", authenticate, async (req, res) => {
  const me = await User.findById(req.user.sub).select("role");
  if (!me) return res.status(404).json({ error: "User not found" });
  if (!["Manager", "Admin"].includes(me.role))
    return res.status(403).json({ error: "Forbidden" });
  const filter = {};
  if (req.query.role) filter.role = req.query.role;
  const users = await User.find(filter).select("name email role");
  res.json({ items: users });
});
