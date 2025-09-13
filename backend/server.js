const express = require("express");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const cors = require("cors");
const User = require("./models/User");
const Note = require("./models/Note");
const dotenv=require('dotenv');
dotenv.config()

const { auth, checkNoteLimit,isAdmin } = require("./middleware/auth");
const connectionDb = require("./models/connection");

const app = express();
app.use(express.json());
app.use(express.urlencoded())
app.use(cors())
app.use(async(req,res,next)=>{
  try {
    await connectionDb();
    next();
  } catch (error) {
    res.json({
      message:"connection failed"
    })
  }
})
app.get('/signup',async(req,res,next)=>{
  const users = [
    { name: "Admin Acme", email: "admin@acme.test", role: "Admin", tenantId: "Acme", password: "password" },
    { name: "User Acme", email: "user@acme.test", role: "Member", tenantId: "Acme", password: "password" },
    { name: "Admin Globex", email: "admin@globex.test", role: "Admin", tenantId: "Globex", password: "password" },
    { name: "User Globex", email: "user@globex.test", role: "Member", tenantId: "Globex", password: "password" },
  ];

  for (let u of users) {
    // Check if user already exists
    const exists = await User.findOne({ email: u.email });
    if (!exists) {
      const hashedPassword = await bcrypt.hash(u.password, 10);
      await User.create({ ...u, password: hashedPassword, plan: "Free" });
      console.log(` Created user: ${u.email}`);
    } else {
      console.log(` User already exists: ${u.email}`);
    }
  }
})


app.post("/login", async (req, res) => {
  const { email, password } = req.body;
  if(!email || !password) return res.status(400).json({ error: "Email and password required" });

  const user = await User.findOne({ email });
  if(!user) return res.status(400).json({ error: "Invalid credentials" });

  const isMatch = await bcrypt.compare(password, user.password);
  if(!isMatch) return res.status(400).json({ error: "Invalid credentials" });

  const token = jwt.sign({ id: user._id }, "SECRET_KEY", { expiresIn: "1h" });
  res.json({ token, role: user.role, tenantId: user.tenantId, plan: user.plan });
});
app.post("/notes", auth, checkNoteLimit, async (req, res) => {
  // console.log(req.body);
  try {
    const { content } = req.body;
    console.log(content);
    if(!content) return res.status(400).json({ error: "Content required" });

    const note = await Note.create({
      tenantId: req.user.tenantId,
      content,
      createdBy: req.user._id
    });
    res.status(201).json(note);
  } catch(err) {
    res.status(400).json({ error: err.message });
  }
});


app.get("/notes", auth, async (req, res) => {
  const notes = await Note.find({ tenantId: req.user.tenantId });
  res.json(notes);
});
app.delete("/notes/:id",async(req,res)=>{
  await Note.deleteOne({_id:req.params.id});
  res.json({
    message:"Delete"
  })
})
app.post("/tenants/:slug/upgrade", auth, isAdmin, async (req, res) => {
  const tenantSlug = req.params.slug;
  await User.updateMany({ tenantId: tenantSlug }, { plan: "Pro" });
  res.json({ message: `${tenantSlug} upgraded to Pro` });
});
module.exports=app;