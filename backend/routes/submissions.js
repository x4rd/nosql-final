const express = require("express");
const router = express.Router();
const submissionController = require("../controllers/submissionController");
const authMiddleware = require("../middleware/authMiddleware");

router.get("/", authMiddleware(), submissionController.getSubmissions)

router.post("/", authMiddleware(), submissionController.submitAssignment);

router.put("/:id", authMiddleware("instructor"), submissionController.updateGrade);
router.delete("/:id", authMiddleware("instructor"), submissionController.deleteSubmission);


module.exports = router;
