const jwt = require("jsonwebtoken");
const User = require("../models/User");

const Note = require("../models/Note");

const auth = async (req, res, next) => {
  const token = req.header("Authorization")?.replace("Bearer ", "");
  if (!token) return res.status(401).json({ error: "No token provided" });

  try {
    const decoded = jwt.verify(token, "SECRET_KEY"); 
    const user = await User.findById(decoded.id);
    if (!user) return res.status(401).json({ error: "User not found" });

    req.user = user; 
    next();
  } catch (err) {
    res.status(401).json({ error: "Invalid token" });
  }
};


const isAdmin = (req, res, next) => {
  if(req.user.role !== "Admin") return res.status(403).json({ error: "Admins only" });
  next();
};


const checkNoteLimit = async (req, res, next) => {
  if(req.user.role === "Admin") return next(); 
  const tenantId = req.user.tenantId;
  const tenantNotesCount = await Note.countDocuments({ tenantId });
  if(req.user.plan === "Free" && tenantNotesCount >= 3) {
    return res.status(403).json({ error: "Free plan limit reached. Ask Admin to upgrade." });
  }
  next();
};

module.exports = { auth, isAdmin, checkNoteLimit };
