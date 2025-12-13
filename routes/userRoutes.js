const express = require("express");
const auth = require("../middleware/auth.js");
const {
  getAllUsers,
  getUserById,
  searchUsers,
  updateUser,
  initUser,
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
} = require("../controllers/userController.js");

const router = express.Router();

// User profile routes
router.get("/", getAllUsers);
router.get("/:id", auth, getUserById);
router.get("/search", auth, searchUsers);
router.put("/update", auth, updateUser);
router.post("/init", initUser);

// Settings routes
router.get("/settings/me", auth, getUserSettings);
router.put("/settings/update", auth, updateUserSettings);

// Contacts routes
router.get("/contacts/me", auth, getUserContacts);
router.post("/contacts/add", auth, addContact);
router.delete("/contacts/:contactId", auth, removeContact);

// Blocked users routes
router.get("/blocked/me", auth, getBlockedUsers);
router.post("/blocked/add", auth, blockUser);
router.delete("/blocked/:userId", auth, unblockUser);

// Account metadata routes
router.get("/metadata/me", auth, getAccountMetadata);
router.put("/metadata/update", auth, updateAccountMetadata);

module.exports = router;
