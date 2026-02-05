const Assignment = require("../models/Assignment");

exports.createAssignment = async (req, res) => {
    try {
        const assignment = new Assignment(req.body);
        await assignment.save();
        if (assignment.course_id) {
            const Course = require("../models/Course");
            await Course.findByIdAndUpdate(
                assignment.course_id,
                {
                    $push: {
                        assignments: {
                            assignmentId: assignment._id,
                            title: assignment.title,
                            deadline: assignment.deadline || null
                        }
                    }
                }
            );
        }
        res.json(assignment);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
};

exports.getAssignments = async (req, res) => {
    try {
        if (req.user?.role === "instructor") {
            const assignments = await Assignment.find().populate("course_id", "title");
            return res.json(assignments);
        }

        const Enrollment = require("../models/Enrollment");
        const enrollments = await Enrollment.find({ userId: req.user.id }, { courseId: 1 });
        const courseIds = enrollments.map(e => e.courseId);

        const assignments = await Assignment.find({ course_id: { $in: courseIds } })
            .populate("course_id", "title");
        res.json(assignments);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.getAssignment = async (req, res) => {
    const assignment = await Assignment.findById(req.params.id).populate("course_id", "title");
    res.json(assignment);
};

exports.updateAssignment = async (req, res) => {
    const assignment = await Assignment.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (assignment?.course_id) {
        const Course = require("../models/Course");
        await Course.updateOne(
            { _id: assignment.course_id, "assignments.assignmentId": assignment._id },
            {
                $set: {
                    "assignments.$.title": assignment.title,
                    "assignments.$.deadline": assignment.deadline || null
                }
            }
        );
    }
    res.json(assignment);
};

exports.deleteAssignment = async (req, res) => {
    const assignment = await Assignment.findByIdAndDelete(req.params.id);
    if (assignment?.course_id) {
        const Course = require("../models/Course");
        await Course.updateOne(
            { _id: assignment.course_id },
            { $pull: { assignments: { assignmentId: assignment._id } } }
        );
    }
    res.json({ message: "Assignment deleted" });
};
