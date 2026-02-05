// --------------------
// Base URL for API
// --------------------
const API_BASE = "http://localhost:5050/api";

function formatDate(value) {
    if (!value) return "—";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "—";
    return date.toLocaleDateString();
}

async function loadTopProgressCourses(limit = 5) {
    const session = getUserSession();
    const res = await fetch(`${API_BASE}/courses/analytics/top-progress?limit=${limit}`, {
        headers: {
            Authorization: `Bearer ${session.token}`
        }
    });
    if (!res.ok) {
        throw new Error("Failed to fetch top progress courses");
    }
    return res.json();
}

// --------------------
// USERS
// --------------------
async function registerUser(full_name, email, password, role, profile_information = "") {
    const res = await fetch(`${API_BASE}/users`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ full_name, email, password, role, profile_information })
    });
    return res.json();
}

async function loginUser(email, password) {
    const res = await fetch(`${API_BASE}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
    });

    const data = await res.json();

    if (res.ok) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("userId", data.user._id);
        localStorage.setItem("role", data.user.role);
    } else {
        throw new Error(data.message);
    }

    return data;
}



async function getUser(userId) {
    const token = localStorage.getItem("token");
    const res = await fetch(`${API_BASE}/users/${userId}`, {
        headers: { 
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        }
    });
    return res.json();
}


async function updateUser(userId, data) {
    const res = await fetch(`${API_BASE}/users/${userId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
    });
    return res.json();
}

// --------------------
// COURSES
// --------------------
async function createCourse(courseData) {
    const session = getUserSession();
    if (!session?.token) {
        window.location.href = "register.html";
        return;
    }

    const res = await fetch(`${API_BASE}/courses`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${session.token}`
        },
        body: JSON.stringify(courseData)
    });
    console.log(courseData);
    console.log(res.json);
    
    

    if (!res.ok) {
        throw new Error("Unauthorized or failed to create course");
    }

    return res.json();
}



async function getCourses() {
    const session = getUserSession();
    if (!session.userId || !session.token) {
        window.location.href = "register.html";
    }

    const res = await fetch(`${API_BASE}/courses`, {
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${session.token}`
        }
    });
    if (!res.ok) throw new Error("Unauthorized or failed to fetch courses");
    return res.json();
}

async function getAssignments() {
    const session = getUserSession();
if (!session.userId || !session.token) {
    window.location.href = "register.html";
}

    const res = await fetch(`${API_BASE}/assignments`, {
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${session.token}`
        }
    });
    if (!res.ok) throw new Error("Unauthorized or failed to fetch assignments");
    return res.json();
}


async function getCourse(courseId) {
    const session = getUserSession();
    if (!courseId) throw new Error("Invalid courseId");

    const res = await fetch(`${API_BASE}/courses/${courseId}`, {
        headers: { Authorization: `Bearer ${session.token}` }
    });

    if (!res.ok) throw new Error("Unauthorized or failed to fetch course");
    return res.json();
}


async function updateCourse(courseId, data) {
    const res = await fetch(`${API_BASE}/courses/${courseId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
    });
    return res.json();
}

async function deleteCourse(courseId) {
    const res = await fetch(`${API_BASE}/courses/${courseId}`, { method: "DELETE" });
    return res.json();
}

async function loadCourses() {
    const courses = await getCourses();
    let assignmentsByCourse = {};
    try {
        const assignments = await getAssignments();
        assignmentsByCourse = assignments.reduce((acc, a) => {
            const courseId = a.course_id?._id || a.course_id;
            if (!courseId) return acc;
            if (!acc[courseId]) acc[courseId] = [];
            acc[courseId].push(a);
            return acc;
        }, {});
    } catch (err) {
        assignmentsByCourse = {};
    }

    document.getElementById("courses-list").innerHTML =
        courses.map(c => `
            <div class="course-item">
                <div class="course-head">
                    <div>
                        <h3>${c.title}</h3>
                        <p class="muted">${c.description || ""}</p>
                    </div>
                    <div class="course-actions">
                        <button class="secondary" onclick="loadLessons('${c._id}')">Refresh Lessons</button>
                    </div>
                </div>
                <div class="course-assignments">
                    <h4>Assignments</h4>
                    ${(() => {
                        const list = assignmentsByCourse[c._id] || c.assignments || [];
                        return Array.isArray(list) && list.length
                            ? `<ul class="chip-list">${list.map(a => `
                                <li>
                                    <span class="chip-title">${a.title || "Untitled"}</span>
                                    <span class="chip-meta">Deadline: ${formatDate(a.deadline)}</span>
                                </li>
                            `).join("")}</ul>`
                            : `<p class="muted">No assignments</p>`;
                    })()}
                </div>
                <div class="lessons-list" id="lessons-${c._id}"><p class="muted">Loading lessons...</p></div>
            </div>
        `).join("");

    for (const c of courses) {
        loadLessons(c._id);
    }
}

// -------------------------------
// Enrollments
// -------------------------------
async function loadCoursesForEnrollment() {
    try {
        const courses = await getCourses();
        const select = document.getElementById("courseSelect");
        select.innerHTML = `<option value="">-- Choose a course --</option>`;
        courses.forEach(course => {
            const option = document.createElement("option");
            option.value = course._id;
            option.textContent = course.title;
            select.appendChild(option);
        });
    } catch (err) {
        console.error("Error loading courses:", err);
    }
}

async function enrollSelectedCourse() {
    const session = getUserSession();
    const courseId = document.getElementById("courseSelect").value;
    if (!courseId) return alert("Please select a course!");

    try {
        const res = await fetch(`${API_BASE}/enrollments`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${session.token}`
            },
            body: JSON.stringify({ courseId })
        });

        if (!res.ok) {
            const errData = await res.json();
            throw new Error(errData.message || "Failed to enroll");
        }

        alert("Enrolled successfully!");
        await loadEnrollments();
        await loadAverageProgress();
        document.getElementById("courseSelect").value = "";
    } catch (err) {
        console.error(err);
        alert("Ошибка при записи на курс: " + err.message);
    }
}

async function loadEnrollments() {
    try {
        let enrollments = await getEnrollments();
        if (!Array.isArray(enrollments)) enrollments = [];

        const container = document.getElementById("enrollments-list");
        container.innerHTML = "";

        if (enrollments.length === 0) {
            container.innerHTML = "<p>You are not enrolled in any courses.</p>";
            return;
        }

        for (const e of enrollments) {
            const course = e.courseId;
            if (!course) continue;

            const div = document.createElement("div");
            div.className = "enrollment-item";
            const progress = Number.isFinite(e.progress) ? e.progress : 0;
            div.innerHTML = `
                <div>
                    <div><strong>${course.title}</strong></div>
                    <div class="meta">Progress: ${progress}%</div>
                </div>
                <div class="progress-controls">
                    <button onclick="incrementProgressUI('${e._id}', 10)">+10%</button>
                    <button onclick="incrementProgressUI('${e._id}', -10)">-10%</button>
                    <input type="number" min="-100" max="100" step="1" id="progress-input-${e._id}" placeholder="Custom %">
                    <button class="secondary" onclick="applyCustomProgress('${e._id}')">Apply</button>
                    <button onclick="unenrollUI('${course._id}')">Remove</button>
                </div>
            `;
            container.appendChild(div);
        }
    } catch (err) {
        console.error("Error fetching enrollments:", err);
        document.getElementById("enrollments-list").innerHTML = "<p>Failed to load enrollments.</p>";
    }
}

function applyCustomProgress(enrollmentId) {
    const input = document.getElementById(`progress-input-${enrollmentId}`);
    if (!input) return;
    const value = Number(input.value);
    if (Number.isNaN(value)) {
        alert("Enter a valid number");
        return;
    }
    incrementProgressUI(enrollmentId, value);
    input.value = "";
}

async function incrementProgressUI(enrollmentId, increment) {
    try {
        const session = getUserSession();
        const res = await fetch(`${API_BASE}/enrollments/progress`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${session.token}`
            },
            body: JSON.stringify({ enrollmentId, increment })
        });

        if (!res.ok) {
            const errData = await res.json();
            throw new Error(errData.message || "Failed to increment progress");
        }

        await loadEnrollments();
        await loadAverageProgress();
    } catch (err) {
        console.error(err);
        alert("Error updating progress: " + err.message);
    }
}

async function unenrollUI(courseId) {
    try {
        const session = getUserSession();
        const res = await fetch(`${API_BASE}/enrollments/unenroll/${courseId}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${session.token}` }
        });
        if (!res.ok) throw new Error("Failed to unenroll");

        alert("Unenrolled successfully!");
        await loadEnrollments();
        await loadAverageProgress();
    } catch (err) {
        console.error(err);
        alert("Error unenrolling: " + err.message);
    }
}

async function loadAverageProgress() {
    try {
        const session = getUserSession();
        const res = await fetch(`${API_BASE}/enrollments/avg-progress`, {
            headers: { Authorization: `Bearer ${session.token}` }
        });
        if (!res.ok) throw new Error("Failed to fetch average progress");

        const data = await res.json();
        document.getElementById("avg-progress").innerHTML = `<p>${data.avgProgress.toFixed(1)}%</p>`;
    } catch (err) {
        console.error(err);
        document.getElementById("avg-progress").innerHTML = "<p>Failed to load average progress.</p>";
    }
}

async function enroll(user_id, course_id) {
    try {
        const token = localStorage.getItem("token");
        if (!token) throw new Error("Пользователь не авторизован");

        const res = await fetch(`${API_BASE}/enrollments`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({
                user_id,
                course_id,
                progress: 0,
            })
        });

        const data = await res.json();
        if (!res.ok) {
            throw new Error(data.message || "Не удалось записаться на курс");
        }

        return data;
    } catch (err) {
        console.error("Ошибка при записи на курс:", err.message);
        throw err;
    }
}


async function getEnrollments() {
    const token = localStorage.getItem("token");
    const res = await fetch(`${API_BASE}/enrollments`, {
        headers: { 
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}` 
        }
    });
    const data = await res.json();

    if (!res.ok) {
        console.error("Error fetching enrollments:", data.message);
        return [];
    }

    return data;
}



async function updateProgress(enrollmentId, progress, status) {
    const res = await fetch(`${API_BASE}/enrollments/${enrollmentId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ progress, status })
    });
    return res.json();
}


// --------------------
// ASSIGNMENTS
// --------------------
async function createAssignment(title, description, course_id, deadline) {
    try {
        const token = localStorage.getItem("token");
        if (!token) {
            throw new Error("Пользователь не авторизован: токен отсутствует");
        }

        const res = await fetch(`${API_BASE}/assignments`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({ title, description, course_id, deadline })
        });

        const data = await res.json();
        if (!res.ok) {
            throw new Error(data.message || "Не удалось создать задание");
        }

        return data;
    } catch (err) {
        console.error("Ошибка при создании задания:", err.message);
        throw err;
    }
}



async function getAssignment(assignmentId) {
    const res = await fetch(`${API_BASE}/assignments/${assignmentId}`);
    return res.json();
}

async function updateAssignment(assignmentId, data) {
    const res = await fetch(`${API_BASE}/assignments/${assignmentId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
    });
    return res.json();
}

async function deleteAssignment(assignmentId) {
    const res = await fetch(`${API_BASE}/assignments/${assignmentId}`, { method: "DELETE" });
    return res.json();
}

// --------------------
// LESSONS
// --------------------
async function createLesson(title, content, course_id, duration, order) {
    try {
        const token = localStorage.getItem("token");
        if (!token) {
            throw new Error("Пользователь не авторизован: токен отсутствует");
        }

        const res = await fetch(`${API_BASE}/lessons`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({ title, content, course_id, duration, order })
        });

        const data = await res.json();
        if (!res.ok) {
            throw new Error(data.message || "Не удалось создать урок");
        }

        return data;
    } catch (err) {
        console.error("Ошибка при создании урока:", err.message);
        throw err;
    }
}


async function getLessons() {
    const session = getUserSession();
    const res = await fetch(`${API_BASE}/lessons`, {
        headers: {
            Authorization: `Bearer ${session.token}`
        }
    });
    return res.json();
}

async function getLesson(lessonId) {
    const session = getUserSession();
    const res = await fetch(`${API_BASE}/lessons/${lessonId}`, {
        headers: {
            Authorization: `Bearer ${session.token}`
        }
    });
    return res.json();
}

async function updateLesson(lessonId, data) {
    const session = getUserSession();
    const res = await fetch(`${API_BASE}/lessons/${lessonId}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.token}`
        },
        body: JSON.stringify(data)
    });
    return res.json();
}

async function deleteLesson(lessonId) {
    const session = getUserSession();
    const res = await fetch(`${API_BASE}/lessons/${lessonId}`, {
        method: "DELETE",
        headers: {
            Authorization: `Bearer ${session.token}`
        }
    });
    return res.json();
}

async function loadLessons(courseId) {
    try {
        const lessons = await getLessonsByCourse(courseId);
        const div = document.getElementById(`lessons-${courseId}`);
        div.innerHTML = lessons.length === 0
            ? "<p>No lessons yet</p>"
            : lessons.map(l => {
                    const order = l.order != null ? l.order : "";
                    const duration = l.duration != null ? l.duration : 0;
                    return `
                        <div class="lesson-row">
                            <div class="lesson-main">
                                <div class="lesson-title">${order ? `${order}. ` : ""}${l.title}</div>
                                <div class="lesson-meta">${duration} min</div>
                            </div>
                            <div class="lesson-actions">
                                <button onclick="openLessonEditor('${l.lessonId}')">Edit</button>
                            </div>
                        </div>
                    `;
                }).join("");
    } catch (err) {
        console.error(err);
        alert("Failed to load lessons: " + err.message);
    }
}

async function getLessonsByCourse(courseId) {
    const session = getUserSession();
    const res = await fetch(`${API_BASE}/courses/${courseId}/lessons`, {
        headers: { Authorization: `Bearer ${session.token}` }
    });

    if (!res.ok) {
        const text = await res.text();
        throw new Error(text || "Failed to fetch lessons");
    }

    return res.json();
}


let currentLessonEdit = null;

async function openLessonEditor(lessonId) {
    try {
        const session = getUserSession();
        if (session.role !== "instructor") {
            alert("Only instructors can edit lessons");
            return;
        }

        const lesson = await getLesson(lessonId);
        currentLessonEdit = {
            lessonId,
            courseId: lesson.course_id || null
        };

        const modal = document.getElementById("lesson-editor");
        if (!modal) return;

        document.getElementById("edit-lesson-id").value = lessonId;
        document.getElementById("edit-lesson-title").value = lesson.title || "";
        document.getElementById("edit-lesson-content").value = lesson.content || "";
        document.getElementById("edit-lesson-duration").value = lesson.duration ?? 0;
        document.getElementById("edit-lesson-order").value = lesson.order ?? 0;

        modal.classList.add("open");
    } catch (err) {
        console.error(err);
        alert("Failed to update lesson: " + err.message);
    }
}

async function saveLessonEdits() {
    try {
        const lessonId = document.getElementById("edit-lesson-id").value;
        const title = document.getElementById("edit-lesson-title").value;
        const content = document.getElementById("edit-lesson-content").value;
        const duration = Number(document.getElementById("edit-lesson-duration").value || 0);
        const order = Number(document.getElementById("edit-lesson-order").value || 0);

        await updateLesson(lessonId, { title, content, duration, order });
        closeLessonEditor();

        if (currentLessonEdit?.courseId) {
            await loadLessons(currentLessonEdit.courseId);
        } else {
            await loadCourses();
        }
    } catch (err) {
        console.error(err);
        alert("Failed to update lesson: " + err.message);
    }
}

function closeLessonEditor() {
    const modal = document.getElementById("lesson-editor");
    if (modal) modal.classList.remove("open");
}

async function loadLessonsPage() {
    const lessons = await getLessons();
    window.__lessonsCache = lessons;

    const courseSelect = document.getElementById("lesson-course-filter");
    const courses = Array.from(new Set(lessons.map(l => l.course_title).filter(Boolean)));
    courseSelect.innerHTML = `<option value="">All courses</option>` +
        courses.map(c => `<option value="${c}">${c}</option>`).join("");

    renderLessonsList(lessons);
}

function renderLessonsList(lessons) {
    const list = document.getElementById("lessons-page-list");
    if (!list) return;

    const sorted = lessons.slice().sort((a, b) => {
        if ((a.course_title || "") !== (b.course_title || "")) {
            return (a.course_title || "").localeCompare(b.course_title || "");
        }
        return (a.order ?? 0) - (b.order ?? 0);
    });

    list.innerHTML = sorted.length
        ? sorted.map(l => `
                <div class="lesson-card">
                    <div class="lesson-card-main">
                        <h3>${l.title}</h3>
                        <p class="meta">${l.course_title || "Unknown course"} • Order ${l.order ?? 0} • ${l.duration ?? 0} min</p>
                        <p class="muted">${l.content || ""}</p>
                    </div>
                    <div class="lesson-card-actions">
                        <button onclick="openLessonEditor('${l.lessonId}')">Edit</button>
                    </div>
                </div>
            `).join("")
        : "<p class=\"muted\">No lessons found.</p>";
}

function applyLessonsFilters() {
    const search = document.getElementById("lesson-search").value.toLowerCase();
    const course = document.getElementById("lesson-course-filter").value;
    const minDuration = Number(document.getElementById("lesson-min-duration").value || 0);

    const lessons = (window.__lessonsCache || []).filter(l => {
        const matchesSearch = !search ||
            (l.title || "").toLowerCase().includes(search) ||
            (l.content || "").toLowerCase().includes(search);
        const matchesCourse = !course || l.course_title === course;
        const matchesDuration = (l.duration ?? 0) >= minDuration;
        return matchesSearch && matchesCourse && matchesDuration;
    });

    renderLessonsList(lessons);
}

// --------------------
// SUBMISSIONS
// --------------------
async function submitAssignment(assignmentId, courseId, content) {
    const session = getUserSession();
    const res = await fetch(`${API_BASE}/submissions`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.token}`
        },
        body: JSON.stringify({ assignmentId, courseId, content })
    });
    return res.json();
}

async function getSubmissions() {
    const session = getUserSession();

    const res = await fetch(`${API_BASE}/submissions`, {
        headers: {
            Authorization: `Bearer ${session.token}`
        }
    });

    if (!res.ok) {
        throw new Error("Unauthorized");
    }

    return res.json();
}


async function updateGrade(submissionId, grade, feedback) {
    const res = await fetch(`${API_BASE}/submissions/${submissionId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ grade, feedback })
    });
    return res.json();
}

async function deleteSubmission(submissionId) {
    const res = await fetch(`${API_BASE}/submissions/${submissionId}`, { method: "DELETE" });
    return res.json();
}



// --------------------
// UTILS
// --------------------

function saveUserSession(user) {
    localStorage.setItem("userId", user._id);
    localStorage.setItem("role", user.role);
}

function getUserSession() {
    return {
        userId: localStorage.getItem("userId"),
        role: localStorage.getItem("role"),
        token: localStorage.getItem("token")
    };
}

function requireAuth() {
    const session = getUserSession();
    if (!session.userId || !session.token) {
        window.location.href = "register.html";
        return null;
    }
    return session;
}

function logout() {
    localStorage.removeItem("userId");
    localStorage.removeItem("role");
    window.location.href = "register.html";
}

document.addEventListener("DOMContentLoaded", () => {
    const registerForm = document.getElementById('register-form');
    if (registerForm) {
        registerForm.addEventListener('submit', async e => {
            e.preventDefault();
        });
    }

    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', async e => {
            e.preventDefault();
        });
    }
});
