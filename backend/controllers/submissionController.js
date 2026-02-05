const Submission = require("../models/Submission");

exports.submitAssignment = async (req, res) => {
    try {
        const { assignmentId, courseId, content } = req.body;
        if (!assignmentId || !courseId || !content) {
            return res.status(400).json({ message: "assignmentId, courseId and content are required" });
        }

        const submission = new Submission({
            assignmentId,
            courseId,
            userId: req.user.id,
            content
        });
        await submission.save();
        res.json(submission);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
};

// submissionController.js


exports.getSubmissions = async (req, res) => {
    try {
        const userId = req.user.id; // из authMiddleware
        const submissions = await Submission.find({ userId })
            .populate("assignmentId", "title description deadline")
            .populate("courseId", "title category");

        res.json(submissions);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: err.message });
    }
};



exports.updateGrade = async (req, res) => {
    const { grade, feedback } = req.body;
    const submission = await Submission.findByIdAndUpdate(
        req.params.id,
        { $set: { grade, feedback } },
        { new: true }
    );
    res.json(submission);
};

exports.deleteSubmission = async (req, res) => {
    await Submission.findByIdAndDelete(req.params.id);
    res.json({ message: "Submission deleted" });
};
