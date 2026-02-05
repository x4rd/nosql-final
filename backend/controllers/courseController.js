const Course = require("../models/Course");
const Enrollment = require("../models/Enrollment");

exports.createCourse = async (req, res) => {
    try {
        const course = new Course({
            ...req.body,
            instructor_id: req.user.id
        });
        await course.save();
        res.status(201).json(course);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
};


exports.getCourses = async (req, res) => {
    const courses = await Course.find()
    console.log("hello");
    res.json(courses);
};


exports.getCourse = async (req, res) => {
    const course = await Course.findById(req.params.id).populate("instructor_id", "full_name email");
    res.json(course);
};

exports.updateCourse = async (req, res) => {
    const course = await Course.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(course);
};

exports.deleteCourse = async (req, res) => {
    await Course.findByIdAndDelete(req.params.id);
    res.json({ message: "Course deleted" });
};

exports.courseProgress = async (req, res) => {
    const courseId = req.params.id;
    const progress = await Enrollment.aggregate([
        { $match: { courseId: courseId ? require("mongoose").Types.ObjectId(courseId) : undefined } },
        { $group: { _id: "$courseId", avgProgress: { $avg: "$progress" } } }
    ]);
    res.json(progress);
};


exports.getLessonsByCourse = async (req, res) => {
    try {
        const { courseId } = req.params;
        console.log("Course ID:", courseId);

        const course = await Course.findById(courseId).populate("instructor_id", "full_name email");
        if (!course) {
            return res.status(404).json({ message: "Course not found" });
        }

        console.log("Lessons:", course);
        console.log("Lessons:", course.lessons);
        const lessons = (course.lessons || []).slice().sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
        res.json(lessons);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: err.message });
    }
};


exports.topCoursesByProgress = async (req, res) => {
    try {
        const limit = Number(req.query.limit || 5);
        const data = await Course.aggregate([
            {
                $lookup: {
                    from: "enrollments",
                    let: { courseId: "$_id" },
                    pipeline: [
                        {
                            $match: {
                                $expr: { $eq: ["$courseId", "$$courseId"] },
                                status: { $in: ["active", "completed"] }
                            }
                        },
                        { $project: { progress: 1 } }
                    ],
                    as: "enrollments"
                }
            },
            { $unwind: { path: "$enrollments", preserveNullAndEmptyArrays: true } },
            {
                $group: {
                    _id: "$_id",
                    title: { $first: "$title" },
                    category: { $first: "$category" },
                    avgProgress: { $avg: { $ifNull: ["$enrollments.progress", 0] } },
                    enrollments: {
                        $sum: {
                            $cond: [{ $ifNull: ["$enrollments", false] }, 1, 0]
                        }
                    }
                }
            },
            { $sort: { avgProgress: -1, enrollments: -1 } },
            { $limit: limit },
            {
                $project: {
                    _id: 0,
                    courseId: "$_id",
                    title: 1,
                    category: 1,
                    avgProgress: 1,
                    enrollments: 1
                }
            }
        ]);
        res.json(data);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};
