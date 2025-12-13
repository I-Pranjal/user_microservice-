const express = require("express");
const auth = require("../middleware/auth.js");
const {
  getAllUsers,
  getUserById,
  searchUsers,
  updateUser,
  initUser,
} = require("../controllers/userController.js");

const router = express.Router();

// router.get("/", auth, getAllUsers);
router.get("/", getAllUsers);
router.get("/:id", auth, getUserById);
router.get("/search", auth, searchUsers);
router.put("/update", auth, updateUser);
router.post("/init", initUser);

module.exports = router;
