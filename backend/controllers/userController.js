const User = require("../models/User");
const bcrypt = require("bcryptjs");


exports.getUsers = async (req, res) => {
    try {
        const users = await User.find().select("-password_hash");
        res.json(users);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};


exports.getUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id).select("-password_hash");
        if (!user) return res.status(404).json({ message: "User not found" });
        res.json(user);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};


exports.createUser = async (req, res) => {
    try {
        const { full_name, email, password, role, profile_information } = req.body;

        const existingUser = await User.findOne({ email });
        if (existingUser) return res.status(409).json({ message: "Email already exists" });

        const password_hash = await bcrypt.hash(password, 10);

        const user = new User({
            full_name,
            email,
            password_hash,
            role,
            registration_date: new Date(),
            profile_information
        });

        await user.save();
        res.status(201).json({ message: "User created successfully", user_id: user._id });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};


exports.updateUser = async (req, res) => {
    try {
        const { full_name, profile_information, role, password } = req.body;

        const updateData = { full_name, profile_information, role };
        if (password) {
            updateData.password_hash = await bcrypt.hash(password, 10);
        }

        const user = await User.findByIdAndUpdate(req.params.id, updateData, { new: true }).select("-password_hash");
        if (!user) return res.status(404).json({ message: "User not found" });

        res.json({ message: "User updated successfully", user });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};


exports.deleteUser = async (req, res) => {
    try {
        const user = await User.findByIdAndDelete(req.params.id);
        if (!user) return res.status(404).json({ message: "User not found" });
        res.json({ message: "User deleted successfully" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

