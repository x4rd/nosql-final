const mongoose = require("mongoose");

const LessonSchema = new mongoose.Schema({
    lessonId: { type: mongoose.Schema.Types.ObjectId, default: () => new mongoose.Types.ObjectId() },
    title: { type: String, required: true },
    content: { type: String, default: "" },
    duration: { type: Number, default: 0 },
    order: { type: Number, default: 0 } 
});


const CourseSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: String,
    category: String,
    difficulty_level: String,
    instructor_id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    lessons: [LessonSchema],
    assignments: [
        {
            assignmentId: { type: mongoose.Schema.Types.ObjectId, default: () => new mongoose.Types.ObjectId() },
            title: String,
            deadline: Date
        }
    ],
    createdAt: { type: Date, default: Date.now }
});

CourseSchema.index({ category: 1, difficulty_level: 1 });

module.exports = mongoose.model("Course", CourseSchema);
