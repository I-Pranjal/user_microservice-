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
    const { name, status, avatar } = req.body;
    const updates = {};
    if (name) updates.name = name;
    if (status) updates.status = status;
    if (avatar) updates.avatar = avatar;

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

// 🟦 6️⃣ Get user settings
const getUserSettings = async (req, res) => {
  try {
    const user = await User.findById(req.user.id, "settings");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json({ settings: user.settings });
  } catch (err) {
    res.status(500).json({ message: "Error fetching settings" });
  }
};

// 🟦 7️⃣ Update user settings
const updateUserSettings = async (req, res) => {
  try {
    const { notifications, privacy, theme } = req.body;
    const updates = {};
    
    if (notifications) updates["settings.notifications"] = { ...notifications };
    if (privacy) updates["settings.privacy"] = { ...privacy };
    if (theme) updates["settings.theme"] = { ...theme };

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $set: updates },
      { new: true, select: "settings" }
    );

    res.json({ settings: user.settings });
  } catch (err) {
    res.status(500).json({ message: "Error updating settings" });
  }
};

// 🟧 8️⃣ Get user contacts
const getUserContacts = async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .populate("contacts.userId", "name contact avatar status online lastSeen");
    
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    
    res.json({ contacts: user.contacts });
  } catch (err) {
    res.status(500).json({ message: "Error fetching contacts" });
  }
};

// 🟧 9️⃣ Add contact
const addContact = async (req, res) => {
  try {
    const { contactId } = req.body;
    
    if (!contactId) {
      return res.status(400).json({ message: "Contact ID is required" });
    }

    const contactUser = await User.findById(contactId);
    if (!contactUser) {
      return res.status(404).json({ message: "Contact user not found" });
    }

    const user = await User.findById(req.user.id);
    const alreadyAdded = user.contacts.some(c => c.userId.toString() === contactId);
    
    if (alreadyAdded) {
      return res.status(400).json({ message: "Contact already added" });
    }

    user.contacts.push({ userId: contactId });
    await user.save();

    res.json({ message: "Contact added successfully", contacts: user.contacts });
  } catch (err) {
    res.status(500).json({ message: "Error adding contact" });
  }
};

// 🟧 🔟 Remove contact
const removeContact = async (req, res) => {
  try {
    const { contactId } = req.params;

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $pull: { contacts: { userId: contactId } } },
      { new: true }
    );

    res.json({ message: "Contact removed successfully", contacts: user.contacts });
  } catch (err) {
    res.status(500).json({ message: "Error removing contact" });
  }
};

// 🟥 1️⃣1️⃣ Get blocked users
const getBlockedUsers = async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .populate("blockedUsers.userId", "name contact avatar");
    
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    
    res.json({ blockedUsers: user.blockedUsers });
  } catch (err) {
    res.status(500).json({ message: "Error fetching blocked users" });
  }
};

// 🟥 1️⃣2️⃣ Block user
const blockUser = async (req, res) => {
  try {
    const { userId, reason } = req.body;
    
    if (!userId) {
      return res.status(400).json({ message: "User ID is required" });
    }

    const user = await User.findById(req.user.id);
    const alreadyBlocked = user.blockedUsers.some(b => b.userId.toString() === userId);
    
    if (alreadyBlocked) {
      return res.status(400).json({ message: "User already blocked" });
    }

    user.blockedUsers.push({ userId, reason: reason || "" });
    await user.save();

    res.json({ message: "User blocked successfully", blockedUsers: user.blockedUsers });
  } catch (err) {
    res.status(500).json({ message: "Error blocking user" });
  }
};

// 🟥 1️⃣3️⃣ Unblock user
const unblockUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $pull: { blockedUsers: { userId } } },
      { new: true }
    );

    res.json({ message: "User unblocked successfully", blockedUsers: user.blockedUsers });
  } catch (err) {
    res.status(500).json({ message: "Error unblocking user" });
  }
};

// 🟪 1️⃣4️⃣ Get account metadata
const getAccountMetadata = async (req, res) => {
  try {
    const user = await User.findById(req.user.id, "accountMetadata");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json({ accountMetadata: user.accountMetadata });
  } catch (err) {
    res.status(500).json({ message: "Error fetching account metadata" });
  }
};

// 🟪 1️⃣5️⃣ Update account metadata
const updateAccountMetadata = async (req, res) => {
  try {
    const { emailVerified, phoneVerified, twoFactorEnabled } = req.body;
    const updates = {};
    
    if (typeof emailVerified === "boolean") updates["accountMetadata.emailVerified"] = emailVerified;
    if (typeof phoneVerified === "boolean") updates["accountMetadata.phoneVerified"] = phoneVerified;
    if (typeof twoFactorEnabled === "boolean") updates["accountMetadata.twoFactorEnabled"] = twoFactorEnabled;

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $set: updates },
      { new: true, select: "accountMetadata" }
    );

    res.json({ accountMetadata: user.accountMetadata });
  } catch (err) {
    res.status(500).json({ message: "Error updating account metadata" });
  }
};

module.exports = {
  initUser,
  getAllUsers,
  getUserById,
  searchUsers,
  updateUser,
  getUserSettings,
  updateUserSettings,
  getUserContacts,
  addContact,
  removeContact,
  getBlockedUsers,
  blockUser,
  unblockUser,
  getAccountMetadata,
  updateAccountMetadata,
};
