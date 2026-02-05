const Enrollment = require("../models/Enrollment");

exports.enroll = async (req, res) => {
    const { courseId } = req.body;
    const userId = req.user.id;

    if (!courseId || !userId) {
        return res.status(400).json({ message: "courseId and userId are required" });
    }

    try {
        const existing = await Enrollment.findOne({ courseId, userId });
        if (existing) {
            return res.status(400).json({ message: "Already enrolled" });
        }

        const enrollment = new Enrollment({ courseId, userId, progress: 0, status: "active" });
        await enrollment.save();
        res.json(enrollment);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.getEnrollments = async (req, res) => {
    try {
        const enrollments = await Enrollment.find({ userId: req.user.id }).populate("courseId");
        res.json(enrollments);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.incrementProgress = async (req, res) => {
    const { enrollmentId, increment } = req.body;

    try {
        const incValue = Number(increment) || 0;

        let enrollment = await Enrollment.findByIdAndUpdate(
            enrollmentId,
            { $inc: { progress: incValue } },
            { new: true }
        );

        if (!enrollment) return res.status(404).json({ message: "Enrollment not found" });

        const clamped = Math.max(0, Math.min(100, enrollment.progress));
        const newStatus = clamped === 100 ? "completed" : "active";

        if (clamped !== enrollment.progress || enrollment.status !== newStatus) {
            enrollment = await Enrollment.findByIdAndUpdate(
                enrollmentId,
                { $set: { progress: clamped, status: newStatus } },
                { new: true }
            );
        }

        res.json(enrollment);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.unenroll = async (req, res) => {
    const { courseId } = req.params;
    try {
        await Enrollment.findOneAndDelete({ courseId, userId: req.user.id });
        res.json({ message: "Unenrolled successfully" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.avgProgressAllCourses = async (req, res) => {
    try {
        const mongoose = require("mongoose");
        const userId = req.user?.id;
        if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(400).json({ message: "Invalid user id" });
        }
        const result = await Enrollment.aggregate([
            { $match: { userId: new mongoose.Types.ObjectId(userId) } },
            { $group: { _id: null, avgProgress: { $avg: "$progress" } } }
        ]);
        res.json({ avgProgress: result[0]?.avgProgress || 0 });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};
