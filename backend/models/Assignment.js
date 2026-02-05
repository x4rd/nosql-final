const mongoose = require("mongoose");

const assignmentSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: String,
    deadline: Date,
    course_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Course",
        required: true
    },
    comments: {
        type: [String],
        default: []
    }
});

assignmentSchema.index({ course_id: 1, deadline: 1 });

module.exports = mongoose.model("Assignment", assignmentSchema);
