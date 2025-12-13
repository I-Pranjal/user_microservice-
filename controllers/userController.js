// controllers/userController.js
const User = require("../models/User.js");

// 🟩 1️⃣ Create (internal call)
const initUser = async (req, res) => {
    // console.log("Init User called with body:", req.body);
  try {
    const { userId, name, contact, password } = req.body;

    if (!userId || !name || !contact || !password) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const existingUser = await User.findOne({ userId });
    if (existingUser) {
      return res.status(200).json({ message: "User profile already exists" });
    }

    const newProfile = new User({ userId, name, contact, password });
    await newProfile.save();
    console.log("New user profile created");

    res.status(201).json({ message: "Profile created successfully", profile: newProfile });
  } catch (error) {
    console.error("Error initializing user:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// 🟩 2️⃣ Get all users
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({}, "name contact status online lastSeen");
    res.json({ users });
  } catch (err) {
    res.status(500).json({ message: "Error fetching users" });
  }
};

// 🟩 3️⃣ Get single user
const getUserById = async (req, res) => {
  try {
    const userID = req.params.id;
    const user = await User.findById(userID, "-password");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json({ user });
  } catch (err) {
    res.status(500).json({ message: "Error fetching user" });
  }
};

// 🟩 4️⃣ Search user
const searchUsers = async (req, res) => {
  try {
    const query = req.query.query?.trim();
    if (!query) {
      return res.status(400).json({ message: "Invalid search query" });
    }

    const users = await User.find(
      {
        $or: [
          { name: { $regex: query, $options: "i" } },
          { contact: { $regex: query, $options: "i" } },
        ],
      },
      "name contact status online lastSeen"
    );
    res.json({ users });
  } catch (err) {
    res.status(500).json({ message: "Error searching users" });
  }
};

// 🟩 5️⃣ Update user
const updateUser = async (req, res) => {
  try {
    const { name, status } = req.body;
    const updates = {};
    if (name) updates.name = name;
    if (status) updates.status = status;

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $set: updates },
      { new: true, select: "-password" }
    );

    res.json({ user });
  } catch (err) {
    res.status(500).json({ message: "Error updating user profile" });
  }
};

module.exports = {
  initUser,
  getAllUsers,
  getUserById,
  searchUsers,
  updateUser,
};
