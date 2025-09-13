const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  tenantId: {
    type: String,
    required: true
  },
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true,
    unique: true
  },
  role: {
    type: String,
    enum: ["Admin", "Member"],
    required: true
  },
  password: {
    type: String,
    required: true
  },
  plan:{
    type:String,
    enum:["Free","Pro"],
    required:true
  }
});

const User = mongoose.model("User", userSchema);
module.exports = User;
