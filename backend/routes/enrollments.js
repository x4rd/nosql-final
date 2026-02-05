const express = require("express");
const router = express.Router();

const enrollmentController = require("../controllers/enrollmentController");
const authMiddleware = require("../middleware/authMiddleware");

router.get("/", authMiddleware(), enrollmentController.getEnrollments);

router.post("/", authMiddleware(), enrollmentController.enroll);

router.patch("/progress", authMiddleware(), enrollmentController.incrementProgress);

router.delete("/unenroll/:courseId", authMiddleware(), enrollmentController.unenroll);

router.get("/avg-progress", authMiddleware(), enrollmentController.avgProgressAllCourses);

module.exports = router;
