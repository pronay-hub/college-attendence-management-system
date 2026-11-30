document.addEventListener("DOMContentLoaded", () => {
    const attendanceStorageKey = "teacherAttendanceRecords";
    const profileStorageKey = "teacherProfile";

    const students = [
        { id: "BCA001", name: "Priyani Ghosh", email: "priyani@example.com", department: "BCA", semester: "3rd" },
        { id: "BCA002", name: "Ananya Roy", email: "ananya@example.com", department: "BCA", semester: "3rd" },
        { id: "BCA003", name: "Sourav Dey", email: "sourav@example.com", department: "BCA", semester: "2nd" },
        { id: "BCA004", name: "Riya Sen", email: "riya@example.com", department: "BCA", semester: "2nd" },
        { id: "BCA005", name: "Arjun Das", email: "arjun@example.com", department: "BCA", semester: "2nd" },
        { id: "BBA001", name: "Rohan Sen", email: "rohan@example.com", department: "BBA", semester: "1st" }
    ];

    const subjects = [
        { code: "BCA30002", name: "Data Structures", department: "BCA" },
        { code: "BCA30003", name: "JavaScript", department: "BCA" },
        { code: "BCA30004", name: "Database Management System", department: "BCA" }
    ];

    let attendanceRecords = JSON.parse(localStorage.getItem(attendanceStorageKey) || "[]");

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
        }[char]));
    }

    function saveRecords() {
        localStorage.setItem(attendanceStorageKey, JSON.stringify(attendanceRecords));
        updateDashboard();
    }

    function showSection(targetId) {
        document.querySelectorAll(".page-section").forEach(section => {
            section.hidden = section.id !== targetId;
        });

        document.querySelectorAll("#nav-bar a").forEach(link => {
            link.classList.toggle("active", link.getAttribute("href") === `#${targetId}`);
        });
    }

    document.querySelectorAll("#nav-bar a").forEach(link => {
        link.addEventListener("click", event => {
            event.preventDefault();
            const targetId = link.getAttribute("href").slice(1);
            history.replaceState(null, "", `#${targetId}`);
            showSection(targetId);
        });
    });

    const validSections = ["dashboard", "attendance", "students", "reports", "profile", "logout"];
    const initialSection = location.hash.slice(1);
    showSection(validSections.includes(initialSection) ? initialSection : "dashboard");

    function renderSubjects() {
        document.getElementById("dashboard-subjects").innerHTML = subjects.map(subject => `
            <div class="subject-item">
                <strong>${escapeHTML(subject.name)}</strong>
                <small>${escapeHTML(subject.code)} · ${escapeHTML(subject.department)}</small>
            </div>
        `).join("");

        const attendanceSelect = document.getElementById("attendance-subject");
        const reportSelect = document.getElementById("report-subject");

        attendanceSelect.innerHTML = subjects.map(subject =>
            `<option value="${escapeHTML(subject.code)}">${escapeHTML(subject.name)}</option>`
        ).join("");

        reportSelect.innerHTML = '<option value="all">All Subjects</option>' +
            subjects.map(subject =>
                `<option value="${escapeHTML(subject.code)}">${escapeHTML(subject.name)}</option>`
            ).join("");
    }

    function renderStudents() {
        const query = document.getElementById("student-search").value.trim().toLowerCase();
        const filtered = students.filter(student =>
            Object.values(student).some(value => String(value).toLowerCase().includes(query))
        );

        document.getElementById("student-count").textContent = filtered.length;

        document.getElementById("students-table").innerHTML = filtered.length
            ? filtered.map(student => `
                <tr>
                    <td>${escapeHTML(student.id)}</td>
                    <td>${escapeHTML(student.name)}</td>
                    <td>${escapeHTML(student.email)}</td>
                    <td>${escapeHTML(student.department)}</td>
                    <td>${escapeHTML(student.semester)}</td>
                </tr>
            `).join("")
            : '<tr><td class="empty-row" colspan="5">No students found.</td></tr>';
    }

    document.getElementById("student-search").addEventListener("input", renderStudents);

    function renderAttendanceList() {
        const date = document.getElementById("attendance-date").value;
        const subjectCode = document.getElementById("attendance-subject").value;

        const existing = attendanceRecords.find(record =>
            record.date === date && record.subjectCode === subjectCode
        );

        document.getElementById("attendance-student-list").innerHTML = students.map(student => {
            const saved = existing?.students.find(item => item.id === student.id);
            const status = saved ? saved.status : "Present";

            return `
                <tr>
                    <td>${escapeHTML(student.id)}</td>
                    <td>${escapeHTML(student.name)}</td>
                    <td>${escapeHTML(student.department)}</td>
                    <td>${escapeHTML(student.semester)}</td>
                    <td>
                        <select class="status-select" data-student-id="${escapeHTML(student.id)}">
                            <option value="Present" ${status === "Present" ? "selected" : ""}>Present</option>
                            <option value="Absent" ${status === "Absent" ? "selected" : ""}>Absent</option>
                            <option value="Late" ${status === "Late" ? "selected" : ""}>Late</option>
                        </select>
                    </td>
                </tr>
            `;
        }).join("");
    }

    document.getElementById("attendance-date").value = new Date().toISOString().slice(0, 10);
    document.getElementById("attendance-date").addEventListener("change", renderAttendanceList);
    document.getElementById("attendance-subject").addEventListener("change", renderAttendanceList);

    document.getElementById("save-attendance").addEventListener("click", () => {
        const date = document.getElementById("attendance-date").value;
        const subjectCode = document.getElementById("attendance-subject").value;

        if (!date || !subjectCode) {
            alert("Please select a subject and date.");
            return;
        }

        const subject = subjects.find(item => item.code === subjectCode);
        const markedStudents = [...document.querySelectorAll(".status-select")].map(select => {
            const student = students.find(item => item.id === select.dataset.studentId);
            return { id: student.id, name: student.name, status: select.value };
        });

        const record = {
            date,
            subjectCode,
            subjectName: subject.name,
            students: markedStudents
        };

        const existingIndex = attendanceRecords.findIndex(item =>
            item.date === date && item.subjectCode === subjectCode
        );

        if (existingIndex >= 0) {
            attendanceRecords[existingIndex] = record;
        } else {
            attendanceRecords.push(record);
        }

        saveRecords();

        const message = document.getElementById("attendance-message");
        message.textContent = "Attendance saved successfully.";
        message.hidden = false;

        renderReports();
        renderRecentActivity();
    });

    function getFlatRecords() {
        return attendanceRecords.flatMap(record =>
            record.students.map(student => ({
                date: record.date,
                subjectCode: record.subjectCode,
                subjectName: record.subjectName,
                studentId: student.id,
                studentName: student.name,
                status: student.status
            }))
        );
    }

    function renderReports() {
        const subject = document.getElementById("report-subject").value;
        const from = document.getElementById("report-from").value;
        const to = document.getElementById("report-to").value;

        if (from && to && from > to) {
            alert("From Date cannot be after To Date.");
            return;
        }

        const filtered = getFlatRecords().filter(record =>
            (subject === "all" || record.subjectCode === subject) &&
            (!from || record.date >= from) &&
            (!to || record.date <= to)
        );

        const count = status => filtered.filter(record => record.status === status).length;

        document.getElementById("report-present").textContent = count("Present");
        document.getElementById("report-absent").textContent = count("Absent");
        document.getElementById("report-late").textContent = count("Late");

        document.getElementById("report-summary").textContent =
            `${filtered.length} attendance entries found.`;

        document.getElementById("report-table").innerHTML = filtered.length
            ? filtered.map(record => `
                <tr>
                    <td>${escapeHTML(record.date)}</td>
                    <td>${escapeHTML(record.subjectName)}</td>
                    <td>${escapeHTML(record.studentId)}</td>
                    <td>${escapeHTML(record.studentName)}</td>
                    <td>${escapeHTML(record.status)}</td>
                </tr>
            `).join("")
            : '<tr><td class="empty-row" colspan="5">No attendance records found.</td></tr>';
    }

    document.getElementById("filter-report").addEventListener("click", renderReports);
    document.getElementById("report-subject").addEventListener("change", renderReports);
    document.getElementById("print-report").addEventListener("click", () => window.print());

    function updateDashboard() {
        const totalMarked = getFlatRecords();
        const today = new Date().toISOString().slice(0, 10);

        document.getElementById("total-students").textContent = students.length;
        document.getElementById("total-subjects").textContent = subjects.length;
        document.getElementById("total-records").textContent = totalMarked.length;

        const todayClasses = attendanceRecords.filter(record => record.date === today).length;
        document.getElementById("classes-today").textContent = todayClasses;
    }

    function renderRecentActivity() {
        const container = document.getElementById("recent-activity");

        if (!attendanceRecords.length) {
            container.innerHTML = '<p class="muted">No attendance has been marked yet.</p>';
            return;
        }

        container.innerHTML = [...attendanceRecords]
            .sort((a, b) => b.date.localeCompare(a.date))
            .slice(0, 5)
            .map(record => `
                <p class="activity-line">
                    <strong>${escapeHTML(record.subjectName)}</strong> attendance saved for
                    ${escapeHTML(record.date)} (${record.students.length} students).
                </p>
            `).join("");
    }

    document.getElementById("profile-form").addEventListener("submit", event => {
        event.preventDefault();

        const profile = {
            id: document.getElementById("profile-id").value,
            name: document.getElementById("profile-name").value.trim(),
            email: document.getElementById("profile-email").value.trim(),
            department: document.getElementById("profile-department").value.trim(),
            designation: document.getElementById("profile-designation").value.trim()
        };

        localStorage.setItem(profileStorageKey, JSON.stringify(profile));
        updateProfileDisplay();

        const message = document.getElementById("profile-message");
        message.textContent = "Profile updated successfully.";
        message.hidden = false;
    });

    function updateProfileDisplay() {
        const name = document.getElementById("profile-name").value;
        document.getElementById("teacher-name-display").textContent = `👤 ${name}`;
        document.getElementById("welcome-heading").textContent = `Good Morning, ${name} 👋`;
    }

    const savedProfile = JSON.parse(localStorage.getItem(profileStorageKey) || "null");

    if (savedProfile) {
        document.getElementById("profile-id").value = savedProfile.id;
        document.getElementById("profile-name").value = savedProfile.name;
        document.getElementById("profile-email").value = savedProfile.email;
        document.getElementById("profile-department").value = savedProfile.department;
        document.getElementById("profile-designation").value = savedProfile.designation;
        updateProfileDisplay();
    }

    document.getElementById("confirm-logout").addEventListener("click", () => {
        const message = document.getElementById("logout-message");
        message.textContent = "You have been logged out of this demo section.";
        message.hidden = false;
    });

    document.getElementById("cancel-logout").addEventListener("click", () => {
        showSection("dashboard");
    });

    renderSubjects();
    renderStudents();
    renderAttendanceList();
    renderReports();
    updateDashboard();
    renderRecentActivity();
});