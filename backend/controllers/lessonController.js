const mongoose = require("mongoose");
const Course = require("../models/Course");

exports.createLesson = async (req, res) => {
    try {
        const { title, content, course_id, duration, order } = req.body;

        if (!title || !course_id) {
            return res.status(400).json({ message: "title and course_id are required" });
        }

        const course = await Course.findById(course_id);
        if (!course) return res.status(404).json({ message: "Course not found" });

        const nextOrder = (course.lessons?.length || 0) + 1;
        const lesson = {
            lessonId: new mongoose.Types.ObjectId(),
            title,
            content: content || "",
            duration: Number.isFinite(Number(duration)) ? Number(duration) : 0,
            order: Number.isFinite(Number(order)) ? Number(order) : nextOrder
        };

        course.lessons.push(lesson);
        await course.save();

        res.json(lesson);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.getLessons = async (req, res) => {
    try {
        if (req.user?.role === "student") {
            const Enrollment = require("../models/Enrollment");
            const enrollments = await Enrollment.find({ userId: req.user.id }, { courseId: 1 });
            const courseIds = enrollments.map(e => e.courseId);
            const courses = await Course.find({ _id: { $in: courseIds } }, { title: 1, lessons: 1 });
            const lessons = courses.flatMap(c =>
                (c.lessons || []).map(l => ({
                    ...l.toObject(),
                    course_id: c._id,
                    course_title: c.title
                }))
            );
            return res.json(lessons);
        }

        const courses = await Course.find({}, { title: 1, lessons: 1 });
        const lessons = courses.flatMap(c =>
            (c.lessons || []).map(l => ({
                ...l.toObject(),
                course_id: c._id,
                course_title: c.title
            }))
        );
        res.json(lessons);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.getLesson = async (req, res) => {
    try {
        const lessonId = req.params.id;
        const lessonIdObj = mongoose.Types.ObjectId.isValid(lessonId)
            ? new mongoose.Types.ObjectId(lessonId)
            : lessonId;
        const course = await Course.findOne(
            { "lessons.lessonId": lessonIdObj },
            { title: 1, lessons: { $elemMatch: { lessonId: lessonIdObj } } }
        );

        if (!course || !course.lessons?.length) {
            return res.status(404).json({ message: "Lesson not found" });
        }

        const lesson = course.lessons[0].toObject();
        res.json({ ...lesson, course_id: course._id, course_title: course.title });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.updateLesson = async (req, res) => {
    try {
        const lessonId = req.params.id;
        const lessonIdObj = mongoose.Types.ObjectId.isValid(lessonId)
            ? new mongoose.Types.ObjectId(lessonId)
            : lessonId;
        const update = req.body || {};

        const course = await Course.findOneAndUpdate(
            { "lessons.lessonId": lessonIdObj },
            {
                $set: {
                    "lessons.$.title": update.title,
                    "lessons.$.content": update.content,
                    "lessons.$.duration": update.duration,
                    "lessons.$.order": update.order
                }
            },
            { new: true }
        );

        if (!course) return res.status(404).json({ message: "Lesson not found" });

        const lesson = course.lessons.find(l => String(l.lessonId) === String(lessonIdObj));
        res.json(lesson);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.deleteLesson = async (req, res) => {
    try {
        const lessonId = req.params.id;
        const lessonIdObj = mongoose.Types.ObjectId.isValid(lessonId)
            ? new mongoose.Types.ObjectId(lessonId)
            : lessonId;
        const course = await Course.findOneAndUpdate(
            { "lessons.lessonId": lessonIdObj },
            { $pull: { lessons: { lessonId: lessonIdObj } } },
            { new: true }
        );

        if (!course) return res.status(404).json({ message: "Lesson not found" });
        res.json({ message: "Lesson deleted" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};
