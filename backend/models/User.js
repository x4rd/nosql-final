const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    full_name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password_hash: { type: String, required: true },
    role: { type: String, enum: ["student", "instructor"], required: true },
    registration_date: { type: Date, default: Date.now },
    profile_information: { type: String }
});

module.exports = mongoose.model("User", userSchema);
