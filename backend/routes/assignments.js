const express = require("express");
const router = express.Router();
const assignmentController = require("../controllers/assignmentController");
const authMiddleware = require("../middleware/authMiddleware");
const Assignment = require("../models/Assignment");

router.get("/", authMiddleware(), assignmentController.getAssignments);
router.get("/:id", authMiddleware(), assignmentController.getAssignment);


router.post("/", authMiddleware("instructor"), assignmentController.createAssignment);
router.put("/:id", authMiddleware("instructor"), assignmentController.updateAssignment);
router.delete("/:id", authMiddleware("instructor"), assignmentController.deleteAssignment);
router.patch("/add-comment", authMiddleware(), async (req, res) => {
    try {
        const { assignmentId, comment } = req.body;

        if (!assignmentId || !comment) {
            return res.status(400).json({ message: "assignmentId and comment required" });
        }

        const updated = await Assignment.findByIdAndUpdate(
            assignmentId,
            { $push: { comments: comment } },
            { new: true }
        );

        if (!updated) {
            return res.status(404).json({ message: "Assignment not found" });
        }

        res.json(updated);
    } catch (err) {
        console.error("ADD COMMENT ERROR:", err);
        res.status(500).json({ message: err.message });
    }
});


module.exports = router;
