const mongoose = require("mongoose");

const enrollmentSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    courseId: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true },
    enrollment_date: { type: Date, default: Date.now },
    progress: { type: Number, default: 0 },
    status: { type: String, enum: ["active", "completed"], default: "active" }
});

enrollmentSchema.index({ userId: 1, courseId: 1 }, { unique: true });

module.exports = mongoose.model("Enrollment", enrollmentSchema);
