const express = require("express");
const router = express.Router();
const userController = require("../controllers/userController");
const authMiddleware = require("../middleware/authMiddleware");

router.get("/", authMiddleware("instructor"), userController.getUsers);

router.get("/:id", authMiddleware(), userController.getUser);

router.post("/", userController.createUser);

router.put("/:id", authMiddleware(), userController.updateUser);

router.delete("/:id", authMiddleware("instructor"), userController.deleteUser);

module.exports = router;
