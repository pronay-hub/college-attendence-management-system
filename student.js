document.addEventListener("DOMContentLoaded", () => {
    /* ----1. NAVIGATION & SPA SECTION SWITCHING -----*/
    const navLinks = document.querySelectorAll("#nav-bar a");
    const sections = [
        document.getElementById("dashboard"),
        document.getElementById("subjects"),
        document.getElementById("attendance"),
        document.getElementById("reports"),
        document.getElementById("profile"),
        document.getElementById("logout")
    ].filter(Boolean);

    function showSection(targetId) {
        // Toggle active class on links
        navLinks.forEach(link => {
            const href = link.getAttribute("href").replace("#", "");
            link.classList.toggle("active", href === targetId);
        });

        // Toggle visibility on sections
        sections.forEach(sec => {
            if (sec.id === targetId) {
                sec.classList.remove("section-hidden");
                sec.style.display = (sec.id === "logout") ? "flex" : "block";
            } else {
                sec.classList.add("section-hidden");
                sec.style.display = "none";
            }
        });
    }

    // Handle clicks on sidebar links
    navLinks.forEach(link => {
        link.addEventListener("click", (e) => {
            e.preventDefault();
            const targetId = link.getAttribute("href").replace("#", "");
            window.location.hash = targetId;
            showSection(targetId);
        });
    });

    // Initialize initial view from URL hash or default to dashboard
    const initialHash = window.location.hash.replace("#", "");
    const validSections = ["dashboard", "subjects", "attendance", "reports", "profile", "logout"];
    if (validSections.includes(initialHash)) {
        showSection(initialHash);
    } else {
        showSection("dashboard");
    }

    /* ----2. SUBJECTS: REAL-TIME SEARCH FILTER----*/
    const subjectSearchInput = document.getElementById("subject-search");
    const subjectCards = document.querySelectorAll("#subject-cards .subject-card");
    const noSubjectsNotice = document.getElementById("no-subjects");

    if (subjectSearchInput) {
        subjectSearchInput.addEventListener("input", (e) => {
            const query = e.target.value.trim().toLowerCase();
            let matches = 0;

            subjectCards.forEach(card => {
                const name = (card.dataset.name || "").toLowerCase();
                const code = (card.dataset.code || "").toLowerCase();
                const faculty = (card.dataset.faculty || "").toLowerCase();

                const isMatch = name.includes(query) || code.includes(query) || faculty.includes(query);
                card.style.display = isMatch ? "block" : "none";
                if (isMatch) matches++;
            });

            if (noSubjectsNotice) {
                noSubjectsNotice.hidden = matches > 0;
            }
        });
    }

    /* ----3. ATTENDANCE: FILTER & SEARCH TABLE RECORDS---- */
    const attendanceFilter = document.getElementById("attendance-filter");
    const attendanceSearch = document.getElementById("attendance-search");
    const attendanceRows = document.querySelectorAll("#attendance-records tr");
    const attendanceEmpty = document.getElementById("attendance-empty");

    function filterAttendanceRecords() {
        const selectedStatus = attendanceFilter ? attendanceFilter.value.toLowerCase() : "all";
        const query = attendanceSearch ? attendanceSearch.value.trim().toLowerCase() : "";
        let visibleCount = 0;

        attendanceRows.forEach(row => {
            const subject = row.children[1]?.textContent.trim().toLowerCase() || "";
            const status = row.children[3]?.textContent.trim().toLowerCase() || "";

            const matchesStatus = (selectedStatus === "all") || (status === selectedStatus);
            const matchesQuery = !query || subject.includes(query);

            if (matchesStatus && matchesQuery) {
                row.style.display = "";
                visibleCount++;
            } else {
                row.style.display = "none";
            }
        });

        if (attendanceEmpty) {
            attendanceEmpty.hidden = visibleCount > 0;
        }
    }

    if (attendanceFilter) {
        attendanceFilter.addEventListener("change", filterAttendanceRecords);
    }
    if (attendanceSearch) {
        attendanceSearch.addEventListener("input", filterAttendanceRecords);
    }

    /* ----4. REPORTS: DATE FILTER & DOWNLOAD---- */
    const applyReportFilterBtn = document.getElementById("apply-report-filter");
    const downloadReportBtn = document.getElementById("download-report");
    const reportMsg = document.getElementById("report-message");

    if (applyReportFilterBtn) {
        applyReportFilterBtn.addEventListener("click", () => {
            const fromDate = document.getElementById("report-from").value;
            const toDate = document.getElementById("report-to").value;

            if (!fromDate || !toDate) {
                alert("Please select both From and To dates.");
                return;
            }

            if (new Date(fromDate) > new Date(toDate)) {
                alert("'From Date' cannot be after 'To Date'.");
                return;
            }

            // Status message feedback
            if (reportMsg) {
                reportMsg.textContent = `Report filtered from ${fromDate} to ${toDate}.`;
                reportMsg.hidden = false;
                setTimeout(() => { reportMsg.hidden = true; }, 3500);
            }
        });
    }

    if (downloadReportBtn) {
        downloadReportBtn.addEventListener("click", () => {
            window.print();
        });
    }

    /* ----5. PROFILE: EDIT MODE & INSTANT PHOTO PREVIEW---- */
    const editProfileBtn = document.getElementById("edit-profile");
    const cancelProfileBtn = document.getElementById("cancel-profile");
    const profileForm = document.getElementById("profile-form");
    const profileActions = document.getElementById("profile-actions");
    const profileMessage = document.getElementById("profile-message");

    // Editable input targets
    const editableInputs = [
        document.getElementById("profile-name"),
        document.getElementById("profile-email"),
        document.getElementById("profile-phone"),
        document.getElementById("profile-semester"),
        document.getElementById("profile-address")
    ].filter(Boolean);

    let profileBackup = {};

    function toggleEditState(enable) {
        editableInputs.forEach(input => {
            input.disabled = !enable;
        });
        profileActions.hidden = !enable;
        editProfileBtn.style.display = enable ? "none" : "inline-block";
    }

    if (editProfileBtn) {
        editProfileBtn.addEventListener("click", () => {
            // Save initial values for cancel recovery
            editableInputs.forEach(input => {
                profileBackup[input.id] = input.value;
            });
            toggleEditState(true);
        });
    }

    if (cancelProfileBtn) {
        cancelProfileBtn.addEventListener("click", () => {
            // Revert changes
            editableInputs.forEach(input => {
                if (profileBackup[input.id] !== undefined) {
                    input.value = profileBackup[input.id];
                }
            });
            toggleEditState(false);
        });
    }

    if (profileForm) {
        profileForm.addEventListener("submit", (e) => {
            e.preventDefault();

            // Update visible badge/header elements
            const newName = document.getElementById("profile-name").value;
            const displayName = document.getElementById("profile-display-name");
            const headerName = document.getElementById("student-name");

            if (displayName) displayName.textContent = newName;
            if (headerName) headerName.textContent = `👤 ${newName.split(" ")[0]}`;

            toggleEditState(false);

            if (profileMessage) {
                profileMessage.textContent = "Profile updated successfully!";
                profileMessage.hidden = false;
                setTimeout(() => { profileMessage.hidden = true; }, 3000);
            }
        });
    }

    // Profile photo upload instant preview
    const profileUpload = document.getElementById("profile-upload");
    const profileImage = document.getElementById("profile-image");

    if (profileUpload && profileImage) {
        profileUpload.addEventListener("change", (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (event) => {
                    profileImage.src = event.target.result;
                };
                reader.readAsDataURL(file);
            }
        });
    }

    // Security / Password update validation
    const passwordForm = document.getElementById("password-form");
    const passwordMessage = document.getElementById("password-message");

    if (passwordForm) {
        passwordForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const currentPass = document.getElementById("current-password").value;
            const newPass = document.getElementById("new-password").value;

            if (currentPass === newPass) {
                alert("New password cannot be identical to the current password.");
                return;
            }

            passwordForm.reset();
            if (passwordMessage) {
                passwordMessage.textContent = "Password updated successfully!";
                passwordMessage.hidden = false;
                setTimeout(() => { passwordMessage.hidden = true; }, 3000);
            }
        });
    }

    /* ----6. LOGOUT MODAL / SECTION ACTIONS---- */
    const cancelLogoutBtn = document.getElementById("cancel-logout");
    const confirmLogoutBtn = document.getElementById("confirm-logout");

    if (cancelLogoutBtn) {
        cancelLogoutBtn.addEventListener("click", () => {
            // Return back to dashboard view
            window.location.hash = "dashboard";
            showSection("dashboard");
        });
    }

    if (confirmLogoutBtn) {
        confirmLogoutBtn.addEventListener("click", () => {
            alert("Logging out...");
            // Redirect to login endpoint or reload
            window.location.href = "#dashboard";
            window.location.reload();
        });
    }
});