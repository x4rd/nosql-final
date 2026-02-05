const express = require("express");
const router = express.Router();
const courseController = require("../controllers/courseController");
const authMiddleware = require("../middleware/authMiddleware");


router.get("/", authMiddleware(), courseController.getCourses);
router.get("/:id", authMiddleware(), courseController.getCourse);


router.post("/", authMiddleware("instructor"), courseController.createCourse);
router.put("/:id", authMiddleware("instructor"), courseController.updateCourse);
router.delete("/:id", authMiddleware("instructor"), courseController.deleteCourse);
router.get("/:courseId/lessons", authMiddleware(), courseController.getLessonsByCourse);


// Средний прогресс по курсу — авторизованные
router.get("/:id/progress", authMiddleware(), courseController.courseProgress);

// Аналитика: топ курсов по прогрессу
router.get("/analytics/top-progress", authMiddleware(), courseController.topCoursesByProgress);

module.exports = router;
