document.addEventListener("DOMContentLoaded", () => {
    const storageKey = "collegeAdminRecords";
    const activityKey = "collegeAdminActivity";

    const defaultData = {
        students: [
            { id: "BCA001", name: "Priyani Ghosh", email: "priyani@example.com", department: "BCA", semester: "3rd" },
            { id: "BCA002", name: "Ananya Roy", email: "ananya@example.com", department: "BCA", semester: "3rd" },
            { id: "BBA001", name: "Rohan Sen", email: "rohan@example.com", department: "BBA", semester: "1st" }
        ],
        teachers: [
            { id: "T001", name: "Mr. Roy", email: "roy@example.com", department: "BCA" },
            { id: "T002", name: "Ms. Sen", email: "sen@example.com", department: "BCA" }
        ],
        subjects: [
            { id: "BCA30002", name: "Data Structures", teacher: "Mr. Roy", department: "BCA" },
            { id: "BCA30003", name: "JavaScript", teacher: "Ms. Sen", department: "BCA" },
            { id: "BBA20001", name: "Business Studies", teacher: "Mr. Roy", department: "BBA" }
        ],
        departments: [
            { id: "DEP01", name: "BCA", head: "Dr. Sen" },
            { id: "DEP02", name: "BBA", head: "Dr. Roy" }
        ]
    };

    let data;

    try {
        data = JSON.parse(localStorage.getItem(storageKey)) || structuredClone(defaultData);
    } catch {
        data = JSON.parse(JSON.stringify(defaultData));
    }

    let activities = JSON.parse(localStorage.getItem(activityKey) || "[]");
    let currentType = "";
    let editingId = null;

    const configs = {
        students: {
            title: "Student",
            fields: [
                { key: "id", label: "Student ID", required: true },
                { key: "name", label: "Full Name", required: true },
                { key: "email", label: "Email Address", type: "email", required: true },
                { key: "department", label: "Department", required: true },
                { key: "semester", label: "Semester", required: true }
            ],
            columns: ["id", "name", "email", "department", "semester"]
        },

        teachers: {
            title: "Teacher",
            fields: [
                { key: "id", label: "Teacher ID", required: true },
                { key: "name", label: "Full Name", required: true },
                { key: "email", label: "Email Address", type: "email", required: true },
                { key: "department", label: "Department", required: true }
            ],
            columns: ["id", "name", "email", "department"]
        },

        subjects: {
            title: "Subject",
            fields: [
                { key: "id", label: "Subject Code", required: true },
                { key: "name", label: "Subject Name", required: true },
                { key: "teacher", label: "Assigned Teacher", required: true },
                { key: "department", label: "Department", required: true }
            ],
            columns: ["id", "name", "teacher", "department"]
        },

        departments: {
            title: "Department",
            fields: [
                { key: "id", label: "Department Code", required: true },
                { key: "name", label: "Department Name", required: true },
                { key: "head", label: "Head of Department", required: true }
            ],
            columns: ["id", "name", "head"]
        }
    };

    function saveData() {
        localStorage.setItem(storageKey, JSON.stringify(data));
        updateDashboard();
        updateDepartmentOptions();
    }

    function addActivity(message) {
        activities.unshift({
            message,
            time: new Date().toLocaleString()
        });

        activities = activities.slice(0, 6);

        localStorage.setItem(activityKey, JSON.stringify(activities));
        renderActivity();
    }

    function renderActivity() {
        const list = document.getElementById("activity-list");

        if (!activities.length) {
            list.innerHTML = "<p>No activity yet.</p>";
            return;
        }

        list.innerHTML = activities.map(item => `
            <div class="activity-item">
                ${escapeHTML(item.message)}
                <small>${escapeHTML(item.time)}</small>
            </div>
        `).join("");
    }

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        }[char]));
    }

    function updateDashboard() {
        document.getElementById("student-total").textContent = data.students.length;
        document.getElementById("teacher-total").textContent = data.teachers.length;
        document.getElementById("subject-total").textContent = data.subjects.length;
        document.getElementById("department-total").textContent = data.departments.length;

        document.getElementById("report-students").textContent = data.students.length;
        document.getElementById("report-subjects").textContent = data.subjects.length;
        document.getElementById("report-departments").textContent = data.departments.length;

        document.getElementById("report-summary").textContent =
            `${data.students.length} students, ${data.teachers.length} teachers, ${data.subjects.length} subjects and ${data.departments.length} departments are currently recorded.`;
    }

    function updateDepartmentOptions() {
        const select = document.getElementById("report-department");
        const selected = select.value || "all";

        select.innerHTML = '<option value="all">All Departments</option>' +
            data.departments.map(dept =>
                `<option value="${escapeHTML(dept.name)}">${escapeHTML(dept.name)}</option>`
            ).join("");

        select.value = [...select.options].some(option => option.value === selected)
            ? selected
            : "all";
    }

    function renderTable(type, query = "") {
        const config = configs[type];
        const tbody = document.getElementById(`${type}-table`);
        const count = document.getElementById(`${type}-count`);

        const filtered = data[type].filter(record =>
            Object.values(record).some(value =>
                String(value).toLowerCase().includes(query.toLowerCase())
            )
        );

        count.textContent = filtered.length;

        if (!filtered.length) {
            tbody.innerHTML = `
                <tr>
                    <td class="empty-row" colspan="${config.columns.length + 1}">
                        No records found.
                    </td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = filtered.map(record => `
            <tr>
                ${config.columns.map(key =>
                    `<td>${escapeHTML(record[key])}</td>`
                ).join("")}

                <td>
                    <button class="action-btn edit-btn"
                        data-action="edit"
                        data-type="${type}"
                        data-id="${escapeHTML(record.id)}">
                        Edit
                    </button>

                    <button class="action-btn delete-btn"
                        data-action="delete"
                        data-type="${type}"
                        data-id="${escapeHTML(record.id)}">
                        Delete
                    </button>
                </td>
            </tr>
        `).join("");
    }

    function renderAllTables() {
        Object.keys(configs).forEach(type => {
            const search = document.getElementById(`${type}-search`);

            renderTable(type, search ? search.value : "");
        });
    }

    function showSection(id) {
        document.querySelectorAll(".page-section").forEach(section => {
            section.hidden = section.id !== id;
        });

        document.querySelectorAll("#nav-bar a").forEach(link => {
            link.classList.toggle(
                "active",
                link.getAttribute("href") === `#${id}`
            );
        });
    }

    document.querySelectorAll("#nav-bar a").forEach(link => {
        link.addEventListener("click", event => {
            event.preventDefault();

            const id = link.getAttribute("href").slice(1);

            history.replaceState(null, "", `#${id}`);

            showSection(id);
        });
    });

    const validSections = [
        "dashboard",
        "students",
        "teachers",
        "subjects",
        "departments",
        "reports",
        "settings",
        "logout"
    ];

    const startSection = location.hash.slice(1);

    showSection(
        validSections.includes(startSection)
            ? startSection
            : "dashboard"
    );

    Object.keys(configs).forEach(type => {
        document.getElementById(`${type}-search`).addEventListener("input", event => {
            renderTable(type, event.target.value.trim());
        });
    });

    const dialog = document.getElementById("record-dialog");
    const recordForm = document.getElementById("record-form");
    const fieldsContainer = document.getElementById("form-fields");

    function openRecordForm(type, record = null) {
        currentType = type;
        editingId = record ? record.id : null;

        const config = configs[type];

        document.getElementById("dialog-title").textContent =
            `${record ? "Edit" : "Add"} ${config.title}`;

        fieldsContainer.innerHTML = config.fields.map(field => `
            <label>
                ${field.label}

                <input
                    name="${field.key}"
                    type="${field.type || "text"}"
                    value="${record ? escapeHTML(record[field.key]) : ""}"
                    ${field.required ? "required" : ""}
                    ${field.key === "id" && record ? "readonly" : ""}
                >
            </label>
        `).join("");

        dialog.showModal();
    }

    document.querySelectorAll("[data-add]").forEach(button => {
        button.addEventListener("click", () => {
            openRecordForm(button.dataset.add);
        });
    });

    document.getElementById("close-dialog").addEventListener("click", () => {
        dialog.close();
    });

    document.getElementById("cancel-dialog").addEventListener("click", () => {
        dialog.close();
    });

    recordForm.addEventListener("submit", event => {
        event.preventDefault();

        const formData = new FormData(recordForm);
        const record = Object.fromEntries(formData.entries());

        const existingIndex = data[currentType].findIndex(
            item => item.id === editingId
        );

        if (
            !editingId &&
            data[currentType].some(item =>
                item.id.toLowerCase() === record.id.trim().toLowerCase()
            )
        ) {
            alert("This ID or code already exists. Please use a different one.");
            return;
        }

        if (existingIndex >= 0) {
            data[currentType][existingIndex] = {
                ...data[currentType][existingIndex],
                ...record
            };

            addActivity(
                `${configs[currentType].title} updated: ${record.name || record.id}`
            );
        } else {
            data[currentType].push(record);

            addActivity(
                `${configs[currentType].title} added: ${record.name || record.id}`
            );
        }

        saveData();
        renderAllTables();

        dialog.close();
        recordForm.reset();
    });

    document.addEventListener("click", event => {
        const button = event.target.closest("[data-action]");

        if (!button) return;

        const type = button.dataset.type;
        const id = button.dataset.id;

        const record = data[type].find(item => item.id === id);

        if (!record) return;

        if (button.dataset.action === "edit") {
            openRecordForm(type, record);
        }

        else if (button.dataset.action === "delete") {
            const displayName = record.name || record.id;

            if (confirm(`Are you sure you want to delete ${displayName}?`)) {
                data[type] = data[type].filter(item => item.id !== id);

                saveData();
                renderAllTables();

                addActivity(
                    `${configs[type].title} deleted: ${displayName}`
                );
            }
        }
    });

    document.getElementById("apply-report").addEventListener("click", () => {
        const from = document.getElementById("report-from").value;
        const to = document.getElementById("report-to").value;
        const department = document.getElementById("report-department").value;

        if (from && to && from > to) {
            alert("From Date cannot be after To Date.");
            return;
        }

        const students = department === "all"
            ? data.students
            : data.students.filter(student =>
                student.department === department
            );

        document.getElementById("report-students").textContent = students.length;

        document.getElementById("report-subjects").textContent =
            department === "all"
                ? data.subjects.length
                : data.subjects.filter(subject =>
                    subject.department === department
                ).length;

        document.getElementById("report-departments").textContent =
            department === "all"
                ? data.departments.length
                : (data.departments.some(item =>
                    item.name === department
                ) ? 1 : 0);

        document.getElementById("report-summary").textContent =
            `${students.length} students found for ${department === "all" ? "all departments" : department}. Date range: ${from || "Any"} to ${to || "Any"}. Attendance percentage data is not available until attendance records are connected.`;

        const message = document.getElementById("report-message");

        message.textContent = "Report filter applied.";
        message.hidden = false;
    });

    document.getElementById("print-report").addEventListener("click", () => {
        window.print();
    });

    document.getElementById("settings-form").addEventListener("submit", event => {
        event.preventDefault();

        localStorage.setItem("collegeAdminSettings", JSON.stringify({
            college: document.getElementById("college-name").value,
            year: document.getElementById("academic-year").value,
            admin: document.getElementById("admin-name").value
        }));

        document.querySelector(".admin-badge").textContent =
            `🔐 ${document.getElementById("admin-name").value}`;

        const message = document.getElementById("settings-message");

        message.textContent = "Settings saved successfully.";
        message.hidden = false;
    });

    const savedSettings = JSON.parse(
        localStorage.getItem("collegeAdminSettings") || "null"
    );

    if (savedSettings) {
        document.getElementById("college-name").value = savedSettings.college;
        document.getElementById("academic-year").value = savedSettings.year;
        document.getElementById("admin-name").value = savedSettings.admin;

        document.querySelector(".admin-badge").textContent =
            `🔐 ${savedSettings.admin}`;
    }

    document.getElementById("reset-data").addEventListener("click", () => {
        if (confirm("This will replace all current records with the original sample data. Continue?")) {
            data = JSON.parse(JSON.stringify(defaultData));

            activities = [];

            localStorage.removeItem(activityKey);

            saveData();
            renderAllTables();
            renderActivity();

            addActivity("Sample data restored.");
        }
    });

    document.getElementById("confirm-logout").addEventListener("click", () => {
        const message = document.getElementById("logout-message");

        message.textContent = "You have been logged out of this demo section.";
        message.hidden = false;
    });

    document.getElementById("cancel-logout").addEventListener("click", () => {
        showSection("dashboard");
    });

    renderAllTables();
    updateDashboard();
    updateDepartmentOptions();
    renderActivity();
});