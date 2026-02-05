const express = require("express");
const router = express.Router();
const lessonController = require("../controllers/lessonController");
const authMiddleware = require("../middleware/authMiddleware");


router.get("/", authMiddleware(), lessonController.getLessons);
router.get("/:id", authMiddleware(), lessonController.getLesson);


router.post("/", authMiddleware("instructor"), lessonController.createLesson);
router.put("/:id", authMiddleware("instructor"), lessonController.updateLesson);
router.delete("/:id", authMiddleware("instructor"), lessonController.deleteLesson);

module.exports = router;
