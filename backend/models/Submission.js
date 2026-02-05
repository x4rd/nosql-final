// models/Submission.js
const mongoose = require("mongoose");
const { Schema } = mongoose;

const submissionSchema = new Schema({
    assignmentId: {
        type: Schema.Types.ObjectId,
        ref: "Assignment",
        required: true
    },
    courseId: {
        type: Schema.Types.ObjectId,
        ref: "Course",
        required: true
    },
    userId: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    submittedAt: {
        type: Date,
        default: Date.now
    },
    content: {
        type: String,
        required: true
    },
    grade: {
        type: Number,
        default: null
    },
    feedback: {
        type: String,
        default: ""
    }
});

submissionSchema.index({ userId: 1, assignmentId: 1 }, { unique: true });

module.exports = mongoose.model("Submission", submissionSchema);
