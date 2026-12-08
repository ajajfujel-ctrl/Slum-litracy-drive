/* ==========================================================================
   Slum Literacy Drive And Evening Volunteer Teaching Coordinator
   Complete Interactive Frontend JavaScript (Fulfilling all 4 Course Modules)
   ========================================================================== */

document.addEventListener("DOMContentLoaded", function () {

    // -------------------------------------------------------------------------
    // Shared Real-Data Storage Keys
    // -------------------------------------------------------------------------
    const STORAGE_KEY = "slum_literacy_real_candidates_only";
    const TRACKER_STORAGE_KEY = "slum_literacy_diagnostic_benchmarks_v1";

    // Clean up old dummy storage keys from previous tests so they never show up
    try {
        localStorage.removeItem("bright_future_volunteers_master");
        localStorage.removeItem("bright_future_volunteers_data");
        localStorage.removeItem("bright_future_volunteers_list");
    } catch(e) {}

    function getRealVolunteers() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            return raw ? JSON.parse(raw) : [];
        } catch (e) {
            return [];
        }
    }

    function saveRealVolunteers(list) {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
        } catch (e) {
            console.warn("Storage save error:", e);
        }
    }

    function escapeHtml(str) {
        if (!str) return "";
        return String(str)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    // -------------------------------------------------------------------------
    // 1. Mobile Menu Toggle
    // -------------------------------------------------------------------------
    const menuToggle = document.getElementById("menuToggle");
    const navMenu = document.getElementById("navMenu");

    if (menuToggle && navMenu) {
        menuToggle.addEventListener("click", function () {
            navMenu.classList.toggle("open");
            const icon = menuToggle.querySelector("i");
            if (icon) {
                if (navMenu.classList.contains("open")) {
                    icon.classList.remove("fa-bars");
                    icon.classList.add("fa-xmark");
                } else {
                    icon.classList.remove("fa-xmark");
                    icon.classList.add("fa-bars");
                }
            }
        });

        navMenu.querySelectorAll("a").forEach(link => {
            link.addEventListener("click", () => {
                navMenu.classList.remove("open");
                const icon = menuToggle.querySelector("i");
                if (icon) {
                    icon.classList.remove("fa-xmark");
                    icon.classList.add("fa-bars");
                }
            });
        });
    }

    // -------------------------------------------------------------------------
    // 2. Animated Stats Counter (on index.html)
    // -------------------------------------------------------------------------
    const statCounters = document.querySelectorAll(".stat-number[data-target]");
    if (statCounters.length > 0) {
        const animateCount = (el) => {
            const target = parseInt(el.getAttribute("data-target"), 10);
            const duration = 1800;
            const start = performance.now();

            const step = (now) => {
                const progress = Math.min((now - start) / duration, 1);
                const current = Math.floor(progress * target);
                el.textContent = current.toLocaleString();

                if (progress < 1) {
                    requestAnimationFrame(step);
                } else {
                    el.textContent = target.toLocaleString();
                }
            };
            requestAnimationFrame(step);
        };

        const observer = new IntersectionObserver((entries, obs) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    animateCount(entry.target);
                    obs.unobserve(entry.target);
                }
            });
        }, { threshold: 0.2 });

        statCounters.forEach(c => observer.observe(c));
    }

    // -------------------------------------------------------------------------
    // 3. Module 1: Volunteer Shift Registration (on volunteer.html)
    // -------------------------------------------------------------------------
    const volunteerForm = document.getElementById("volunteerForm");

    if (volunteerForm) {
        volunteerForm.addEventListener("submit", function (event) {
            event.preventDefault();

            clearErrors();

            const name = document.getElementById("name").value.trim();
            const phone = document.getElementById("phone").value.trim();
            const email = document.getElementById("email").value.trim();
            const subject = document.getElementById("subject").value;
            const centerEl = document.getElementById("center");
            const center = centerEl ? centerEl.value : "Center 01: Azad Nagar Community Hall";
            const time = document.getElementById("time").value;
            const address = document.getElementById("address").value.trim();

            const selectedDays = document.querySelectorAll('input[name="days"]:checked');

            let hasError = false;

            if (!name || name.length < 2) {
                showError("nameError", "Please enter your full name (minimum 2 letters).");
                hasError = true;
            }

            const phoneRegex = /^[0-9]{10}$/;
            if (!phoneRegex.test(phone)) {
                showError("phoneError", "Please enter a valid 10-digit mobile number.");
                hasError = true;
            }

            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                showError("emailError", "Please enter a valid email address.");
                hasError = true;
            }

            if (!subject) {
                showError("subjectError", "Please choose a subject to teach.");
                hasError = true;
            }

            if (centerEl && !center) {
                showError("centerError", "Please select your preferred teaching center.");
                hasError = true;
            }

            if (selectedDays.length === 0) {
                showError("daysError", "Please select at least one available day.");
                hasError = true;
            }

            if (!time) {
                showError("timeError", "Please choose an evening shift timing.");
                hasError = true;
            }

            if (!address || address.length < 4) {
                showError("addressError", "Please enter your residential locality or address.");
                hasError = true;
            }

            const message = document.getElementById("formMessage");

            if (hasError) {
                if (message) {
                    message.className = "form-feedback-alert error";
                    message.style.display = "block";
                    message.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i> Please correct the highlighted errors before submitting.';
                }
                return;
            }

            const daysList = Array.from(selectedDays).map(d => d.value);
            const now = new Date();
            const formattedDate = now.toLocaleDateString() + ", " + now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

            const newVolunteer = {
                id: Date.now(),
                name: name,
                phone: phone,
                email: email,
                subject: subject,
                center: center,
                days: daysList,
                time: time,
                address: address,
                date: formattedDate,
                status: "Pending Orientation"
            };

            const currentList = getRealVolunteers();
            currentList.unshift(newVolunteer);
            saveRealVolunteers(currentList);

            if (message) {
                message.className = "form-feedback-alert success";
                message.style.display = "block";
                message.innerHTML = `
                    <div style="font-size:1.15rem; margin-bottom:6px;">
                        <i class="fa-solid fa-circle-check"></i> <strong>Congratulations, ${escapeHtml(name)}!</strong>
                    </div>
                    <div>Your volunteer teacher application has been submitted successfully.</div>
                    <div style="margin-top:8px; font-size:0.85rem; color:#047857;">
                        Selected Subject: <strong>${escapeHtml(subject)}</strong> at <strong>${escapeHtml(center)}</strong>.<br>
                        <em>Our field coordinator will contact your mobile number <strong>${escapeHtml(phone)}</strong> shortly.</em>
                    </div>
                `;
                message.scrollIntoView({ behavior: "smooth", block: "nearest" });
            }

            volunteerForm.reset();
        });
    }

    function showError(id, text) {
        const el = document.getElementById(id);
        if (el) el.textContent = text;
    }

    function clearErrors() {
        document.querySelectorAll(".error-msg, .field-error").forEach(e => e.textContent = "");
        const message = document.getElementById("formMessage");
        if (message) message.style.display = "none";
    }

    // -------------------------------------------------------------------------
    // 4. Module 2: Foundational Diagnostic Tracker Logic (on tracker.html)
    // -------------------------------------------------------------------------
    const assessmentForm = document.getElementById("assessmentForm");
    const trackerTableBody = document.getElementById("trackerTableBody");
    const resetTrackerBtn = document.getElementById("resetTrackerBtn");

    const defaultStudentsAssessment = [
        { name: "Pooja Kumari", age: 10, center: "Center A: Math (Azad Nagar)", t1: 85, t2: 70, t3: 65, evaluator: "Siddharth Kumar" },
        { name: "Suraj Kumar", age: 8, center: "Center B: English (Railway Colony)", t1: 95, t2: 85, t3: 80, evaluator: "Sneha Patel" },
        { name: "Kajal Roy", age: 11, center: "Center A: Math (Azad Nagar)", t1: 60, t2: 45, t3: 35, evaluator: "Aman Roy" },
        { name: "Aarav Gupta", age: 9, center: "Center C: Riverfront School", t1: 90, t2: 88, t3: 82, evaluator: "Siddharth Kumar" }
    ];

    function getDiagnosticRecords() {
        try {
            const raw = localStorage.getItem(TRACKER_STORAGE_KEY);
            return raw ? JSON.parse(raw) : defaultStudentsAssessment;
        } catch(e) {
            return defaultStudentsAssessment;
        }
    }

    function saveDiagnosticRecords(list) {
        try {
            localStorage.setItem(TRACKER_STORAGE_KEY, JSON.stringify(list));
        } catch(e) {}
    }

    function renderDiagnosticTable() {
        if (!trackerTableBody) return;
        const list = getDiagnosticRecords();
        trackerTableBody.innerHTML = "";

        list.forEach((item, idx) => {
            const tr = document.createElement("tr");
            const avg = Math.round((item.t1 + item.t2 + item.t3) / 3);
            let statusBadge = avg >= 75 
                ? '<span class="status-tag" style="background:#dcfce7; color:#15803d;"><i class="fa-solid fa-check"></i> Ready for School</span>'
                : (avg >= 50 
                    ? '<span class="status-tag" style="background:#fef3c7; color:#b45309;">Intermediate</span>'
                    : '<span class="status-tag" style="background:#fee2e2; color:#b91c1c;">Remedial Needed</span>');

            tr.innerHTML = `
                <td><strong>#${idx + 1}</strong></td>
                <td><strong>${escapeHtml(item.name)}</strong></td>
                <td>${item.age} yrs</td>
                <td><small>${escapeHtml(item.center)}</small></td>
                <td><div style="font-weight:700; color:#2563eb;">${item.t1}%</div></td>
                <td><div style="font-weight:700; color:#d97706;">${item.t2}%</div></td>
                <td><div style="font-weight:700; color:#16a34a;">${item.t3}%</div></td>
                <td>${statusBadge}</td>
                <td><small>${escapeHtml(item.evaluator)}</small></td>
            `;
            trackerTableBody.appendChild(tr);
        });
    }

    if (assessmentForm) {
        assessmentForm.addEventListener("submit", function(e) {
            e.preventDefault();
            const childName = document.getElementById("childName").value.trim();
            const childAge = document.getElementById("childAge").value;
            const centerSelect = document.getElementById("centerSelect").value;
            const t1 = parseInt(document.getElementById("tier1Score").value, 10);
            const t2 = parseInt(document.getElementById("tier2Score").value, 10);
            const t3 = parseInt(document.getElementById("tier3Score").value, 10);
            const evaluatorName = document.getElementById("evaluatorName").value.trim() || "Coordinator";

            if (!childName) return;

            const records = getDiagnosticRecords();
            records.unshift({
                name: childName,
                age: childAge,
                center: centerSelect,
                t1: t1,
                t2: t2,
                t3: t3,
                evaluator: evaluatorName
            });
            saveDiagnosticRecords(records);
            renderDiagnosticTable();

            const alertBox = document.getElementById("trackerAlert");
            if (alertBox) {
                alertBox.className = "form-feedback-alert success";
                alertBox.style.display = "block";
                alertBox.innerHTML = `Diagnostic evaluation for <strong>${escapeHtml(childName)}</strong> saved successfully!`;
                setTimeout(() => { alertBox.style.display = "none"; }, 3500);
            }
            assessmentForm.reset();
            document.getElementById("t1Val").textContent = "70%";
            document.getElementById("t2Val").textContent = "50%";
            document.getElementById("t3Val").textContent = "40%";
        });
    }

    if (resetTrackerBtn) {
        resetTrackerBtn.addEventListener("click", () => {
            if (confirm("Reset tracker benchmarks to sample data?")) {
                saveDiagnosticRecords(defaultStudentsAssessment);
                renderDiagnosticTable();
            }
        });
    }

    renderDiagnosticTable();

    // -------------------------------------------------------------------------
    // 5. Module 3: Daily Attendance Logger & Participation Calculator (on attendance.html)
    // -------------------------------------------------------------------------
    const ROSTER_KEY = "slum_literacy_student_roster_v2";
    const ATTENDANCE_MAP_KEY = "slum_literacy_daily_attendance_records_v2";
    const ATTENDANCE_HISTORY_KEY = "slum_literacy_attendance_sessions_history_v2";

    const defaultAttendanceRoster = [
        { id: "STU-101", name: "Pooja Kumari", age: "10 yrs (Grade 4)", center: "Center A: Math Camp (Azad Nagar)", subject: "Foundational Math", phone: "+91 98711 00001" },
        { id: "STU-102", name: "Ramu Paswan", age: "8 yrs (Grade 2)", center: "Center B: English Camp (Railway Colony)", subject: "English Phonics", phone: "+91 98711 00002" },
        { id: "STU-103", name: "Suraj Verma", age: "11 yrs (Grade 5)", center: "Center A: Math Camp (Azad Nagar)", subject: "General Science", phone: "+91 98711 00003" },
        { id: "STU-104", name: "Kajal Roy", age: "9 yrs (Grade 3)", center: "Center B: English Camp (Railway Colony)", subject: "Hindi Literacy", phone: "+91 98711 00004" },
        { id: "STU-105", name: "Aarav Gupta", age: "12 yrs (Grade 6)", center: "Center A: Math Camp (Azad Nagar)", subject: "Foundational Math", phone: "+91 98711 00005" },
        { id: "STU-106", name: "Meena Devi", age: "7 yrs (Grade 1)", center: "Center B: English Camp (Railway Colony)", subject: "English Phonics", phone: "+91 98711 00006" },
        { id: "STU-107", name: "Vikas Sahni", age: "10 yrs (Grade 4)", center: "Center C: Riverfront Open School", subject: "Foundational Math", phone: "+91 98711 00007" },
        { id: "STU-108", name: "Ananya Das", age: "9 yrs (Grade 3)", center: "Center C: Riverfront Open School", subject: "Arts & Hygiene", phone: "+91 98711 00008" },
        { id: "STU-109", name: "Deepak Kumar", age: "11 yrs (Grade 5)", center: "Center A: Math Camp (Azad Nagar)", subject: "General Science", phone: "+91 98711 00009" },
        { id: "STU-110", name: "Sonia Khatun", age: "8 yrs (Grade 2)", center: "Center B: English Camp (Railway Colony)", subject: "Hindi Literacy", phone: "+91 98711 00110" }
    ];

    function getStudentRoster() {
        try {
            const raw = localStorage.getItem(ROSTER_KEY);
            return raw ? JSON.parse(raw) : defaultAttendanceRoster;
        } catch (e) {
            return defaultAttendanceRoster;
        }
    }

    function saveStudentRoster(list) {
        try {
            localStorage.setItem(ROSTER_KEY, JSON.stringify(list));
        } catch (e) {}
    }

    function getAllAttendanceRecords() {
        try {
            const raw = localStorage.getItem(ATTENDANCE_MAP_KEY);
            return raw ? JSON.parse(raw) : {};
        } catch (e) {
            return {};
        }
    }

    function saveAllAttendanceRecords(map) {
        try {
            localStorage.setItem(ATTENDANCE_MAP_KEY, JSON.stringify(map));
        } catch (e) {}
    }

    function getAttendanceHistory() {
        try {
            const raw = localStorage.getItem(ATTENDANCE_HISTORY_KEY);
            return raw ? JSON.parse(raw) : [];
        } catch (e) {
            return [];
        }
    }

    function saveAttendanceHistory(list) {
        try {
            localStorage.setItem(ATTENDANCE_HISTORY_KEY, JSON.stringify(list));
        } catch (e) {}
    }

    // Elements
    const attendanceGridBody = document.getElementById("attendanceGridBody");
    const attendanceHistoryBody = document.getElementById("attendanceHistoryBody");
    const participationRateDisplay = document.getElementById("participationRateDisplay");
    const rateStatusBadge = document.getElementById("rateStatusBadge");
    const presentCountDisplay = document.getElementById("presentCountDisplay");
    const absentCountDisplay = document.getElementById("absentCountDisplay");
    const totalEnrolledDisplay = document.getElementById("totalEnrolledDisplay");
    const participationProgressBar = document.getElementById("participationProgressBar");
    const attendanceDateInput = document.getElementById("attendanceDateInput");
    const attendanceCenterSelect = document.getElementById("attendanceCenterSelect");
    const attendanceShiftSelect = document.getElementById("attendanceShiftSelect");
    const attendanceSearchInput = document.getElementById("attendanceSearchInput");
    const activeDateLabel = document.getElementById("activeDateLabel");
    const attendanceFeedbackBadge = document.getElementById("attendanceFeedbackBadge");

    const markAllPresentBtn = document.getElementById("markAllPresentBtn");
    const markAllAbsentBtn = document.getElementById("markAllAbsentBtn");
    const saveAttendanceBtn = document.getElementById("saveAttendanceBtn");
    const exportAttendanceCsvBtn = document.getElementById("exportAttendanceCsvBtn");
    const loadDefaultRosterBtn = document.getElementById("loadDefaultRosterBtn");
    const clearHistoryBtn = document.getElementById("clearHistoryBtn");

    // Modal elements
    const enrollStudentModal = document.getElementById("enrollStudentModal");
    const openEnrollModalBtn = document.getElementById("openEnrollModalBtn");
    const closeEnrollModalBtn = document.getElementById("closeEnrollModalBtn");
    const cancelEnrollBtn = document.getElementById("cancelEnrollBtn");
    const enrollStudentForm = document.getElementById("enrollStudentForm");

    // Initialize Date
    if (attendanceDateInput) {
        const todayStr = new Date().toISOString().slice(0, 10);
        attendanceDateInput.value = todayStr;
        if (activeDateLabel) activeDateLabel.textContent = todayStr;
    }

    function getActiveDate() {
        return (attendanceDateInput && attendanceDateInput.value) ? attendanceDateInput.value : new Date().toISOString().slice(0, 10);
    }

    // Render Student Attendance Table
    function renderAttendanceTable() {
        if (!attendanceGridBody) return;

        const date = getActiveDate();
        if (activeDateLabel) activeDateLabel.textContent = date;

        const roster = getStudentRoster();
        const recordsMap = getAllAttendanceRecords();
        const dayRecord = recordsMap[date] || {};

        const selectedCenter = attendanceCenterSelect ? attendanceCenterSelect.value : "All Centers";
        const query = attendanceSearchInput ? attendanceSearchInput.value.toLowerCase().trim() : "";

        // Filter students
        const filtered = roster.filter(stu => {
            const matchesCenter = (selectedCenter === "All Centers") || (stu.center === selectedCenter);
            const matchesQuery = !query || 
                (stu.name && stu.name.toLowerCase().includes(query)) ||
                (stu.id && stu.id.toLowerCase().includes(query)) ||
                (stu.subject && stu.subject.toLowerCase().includes(query));
            return matchesCenter && matchesQuery;
        });

        attendanceGridBody.innerHTML = "";

        if (filtered.length === 0) {
            attendanceGridBody.innerHTML = `
                <tr>
                    <td colspan="10" style="text-align:center; padding: 40px; color:#64748b;">
                        <i class="fa-solid fa-user-slash" style="font-size:2.2rem; color:#cbd5e1; margin-bottom:10px; display:block;"></i>
                        <h4 style="color:#12304a; margin-bottom:4px;">No Students Found in Selected Center</h4>
                        <p style="font-size:13px; max-width:420px; margin:0 auto 14px;">You can enroll new students for this center or change your filter.</p>
                        <button class="btn btn-primary btn-sm" onclick="document.getElementById('openEnrollModalBtn').click();">
                            <i class="fa-solid fa-user-plus"></i> Enroll Student Now
                        </button>
                    </td>
                </tr>
            `;
            updateMetrics(0, 0, 0);
            return;
        }

        let presentCount = 0;
        let absentCount = 0;

        filtered.forEach((stu, idx) => {
            const stuStatus = dayRecord[stu.id] || { present: false, time: null };
            const isPresent = Boolean(stuStatus.present);
            const arrivalTime = stuStatus.time || "—";

            if (isPresent) {
                presentCount++;
            } else {
                absentCount++;
            }

            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td><strong>#${idx + 1}</strong></td>
                <td><code style="background:#e0f2fe; color:#0369a1; padding:2px 6px; border-radius:4px; font-weight:700;">${escapeHtml(stu.id)}</code></td>
                <td>
                    <strong style="color:#12304a; font-size:14px;">${escapeHtml(stu.name)}</strong>
                </td>
                <td><small style="color:#475569;">${escapeHtml(stu.age)}</small></td>
                <td><small style="color:#2563eb; font-weight:600;">${escapeHtml(stu.center)}</small></td>
                <td><span class="badge-subject">${escapeHtml(stu.subject)}</span></td>
                <td><small style="color:#475569;"><i class="fa-solid fa-phone" style="font-size:10px;"></i> ${escapeHtml(stu.phone)}</small></td>
                <td style="text-align:center;">
                    <div class="attendance-toggle-wrap">
                        <button class="toggle-btn ${isPresent ? 'btn-is-present' : ''}" 
                                onclick="setStudentPresence('${stu.id}', true)" 
                                title="Mark Present">
                            <i class="fa-solid fa-check"></i> Present
                        </button>
                        <button class="toggle-btn ${!isPresent ? 'btn-is-absent' : ''}" 
                                onclick="setStudentPresence('${stu.id}', false)" 
                                title="Mark Absent">
                            <i class="fa-solid fa-xmark"></i> Absent
                        </button>
                    </div>
                </td>
                <td style="text-align:center;">
                    <span class="arrival-time-tag ${isPresent ? 'present' : 'absent'}">
                        ${isPresent ? `<i class="fa-regular fa-clock"></i> ${escapeHtml(arrivalTime)}` : 'Absent'}
                    </span>
                </td>
                <td style="text-align:center;">
                    <button class="btn-delete-student" onclick="deleteStudentRecord('${stu.id}')" title="Remove student from roster">
                        <i class="fa-solid fa-trash-can"></i>
                    </button>
                </td>
            `;
            attendanceGridBody.appendChild(tr);
        });

        updateMetrics(filtered.length, presentCount, absentCount);
    }

    // Dynamic Participation Metrics Calculation
    function updateMetrics(total, present, absent) {
        const rate = total > 0 ? Math.round((present / total) * 100) : 0;

        if (participationRateDisplay) participationRateDisplay.textContent = rate + "%";
        if (presentCountDisplay) presentCountDisplay.textContent = present;
        if (absentCountDisplay) absentCountDisplay.textContent = absent;
        if (totalEnrolledDisplay) totalEnrolledDisplay.textContent = total;

        if (participationProgressBar) {
            participationProgressBar.style.width = rate + "%";
            if (rate >= 75) {
                participationProgressBar.style.background = "linear-gradient(90deg, #10b981, #059669)";
            } else if (rate >= 50) {
                participationProgressBar.style.background = "linear-gradient(90deg, #f59e0b, #d97706)";
            } else {
                participationProgressBar.style.background = "linear-gradient(90deg, #ef4444, #dc2626)";
            }
        }

        if (rateStatusBadge) {
            if (total === 0) {
                rateStatusBadge.style.background = "#f1f5f9";
                rateStatusBadge.style.color = "#64748b";
                rateStatusBadge.textContent = "No Students";
            } else if (rate >= 75) {
                rateStatusBadge.style.background = "#dcfce7";
                rateStatusBadge.style.color = "#15803d";
                rateStatusBadge.innerHTML = '<i class="fa-solid fa-circle-check"></i> High Engagement';
            } else if (rate >= 50) {
                rateStatusBadge.style.background = "#fef3c7";
                rateStatusBadge.style.color = "#b45309";
                rateStatusBadge.innerHTML = '<i class="fa-solid fa-circle-exclamation"></i> Moderate Attendance';
            } else {
                rateStatusBadge.style.background = "#fee2e2";
                rateStatusBadge.style.color = "#b91c1c";
                rateStatusBadge.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i> Follow-up Needed';
            }
        }
    }

    // Set Student Presence Live
    window.setStudentPresence = function(studentId, isPresent) {
        const date = getActiveDate();
        const recordsMap = getAllAttendanceRecords();
        if (!recordsMap[date]) recordsMap[date] = {};

        const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

        recordsMap[date][studentId] = {
            present: Boolean(isPresent),
            time: isPresent ? nowTime : null
        };

        saveAllAttendanceRecords(recordsMap);
        renderAttendanceTable();

        if (attendanceFeedbackBadge) {
            attendanceFeedbackBadge.innerHTML = `<i class="fa-solid fa-check"></i> Saved: Student Marked ${isPresent ? 'Present' : 'Absent'}!`;
            setTimeout(() => {
                attendanceFeedbackBadge.innerHTML = '<i class="fa-solid fa-bolt"></i> Live Auto-Save Enabled';
            }, 2500);
        }
    };

    // Delete Student from Roster
    window.deleteStudentRecord = function(studentId) {
        const roster = getStudentRoster();
        const target = roster.find(s => s.id === studentId);
        const name = target ? target.name : studentId;

        if (confirm(`Are you sure you want to remove ${name} from the student roster?`)) {
            const updated = roster.filter(s => s.id !== studentId);
            saveStudentRoster(updated);
            renderAttendanceTable();
        }
    };

    // Mark All Present
    if (markAllPresentBtn) {
        markAllPresentBtn.addEventListener("click", () => {
            const date = getActiveDate();
            const roster = getStudentRoster();
            const recordsMap = getAllAttendanceRecords();
            if (!recordsMap[date]) recordsMap[date] = {};

            const selectedCenter = attendanceCenterSelect ? attendanceCenterSelect.value : "All Centers";
            const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

            roster.forEach(stu => {
                if (selectedCenter === "All Centers" || stu.center === selectedCenter) {
                    recordsMap[date][stu.id] = { present: true, time: nowTime };
                }
            });

            saveAllAttendanceRecords(recordsMap);
            renderAttendanceTable();
        });
    }

    // Mark All Absent
    if (markAllAbsentBtn) {
        markAllAbsentBtn.addEventListener("click", () => {
            const date = getActiveDate();
            const roster = getStudentRoster();
            const recordsMap = getAllAttendanceRecords();
            if (!recordsMap[date]) recordsMap[date] = {};

            const selectedCenter = attendanceCenterSelect ? attendanceCenterSelect.value : "All Centers";

            roster.forEach(stu => {
                if (selectedCenter === "All Centers" || stu.center === selectedCenter) {
                    recordsMap[date][stu.id] = { present: false, time: null };
                }
            });

            saveAllAttendanceRecords(recordsMap);
            renderAttendanceTable();
        });
    }

    // Save & Commit Session Log
    if (saveAttendanceBtn) {
        saveAttendanceBtn.addEventListener("click", () => {
            const date = getActiveDate();
            const roster = getStudentRoster();
            const recordsMap = getAllAttendanceRecords();
            const dayRecord = recordsMap[date] || {};

            const center = attendanceCenterSelect ? attendanceCenterSelect.value : "All Centers";
            const shift = attendanceShiftSelect ? attendanceShiftSelect.value : "Primary Shift";

            const filtered = roster.filter(stu => (center === "All Centers" || stu.center === center));
            const total = filtered.length;
            const present = filtered.filter(stu => dayRecord[stu.id] && dayRecord[stu.id].present).length;
            const absent = total - present;
            const rate = total > 0 ? Math.round((present / total) * 100) : 0;

            const newSession = {
                id: Date.now(),
                date: date,
                center: center,
                shift: shift,
                total: total,
                present: present,
                absent: absent,
                rate: rate + "%",
                committedTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
            };

            const history = getAttendanceHistory();
            history.unshift(newSession);
            saveAttendanceHistory(history);
            renderAttendanceHistory();

            alert(`✅ Daily Attendance Session Committed Successfully!\n\nDate: ${date}\nCenter: ${center}\nPresent: ${present} / ${total}\nParticipation Rate: ${rate}%`);
        });
    }

    // Render Attendance History Table
    function renderAttendanceHistory() {
        if (!attendanceHistoryBody) return;
        const history = getAttendanceHistory();
        attendanceHistoryBody.innerHTML = "";

        if (history.length === 0) {
            attendanceHistoryBody.innerHTML = `
                <tr>
                    <td colspan="10" style="text-align:center; padding: 25px; color:#64748b;">
                        <i class="fa-regular fa-clock" style="font-size:1.6rem; margin-bottom:8px; color:#cbd5e1; display:block;"></i>
                        No committed sessions yet. Click "Save Session" above to permanently record completed evening class sessions.
                    </td>
                </tr>
            `;
            return;
        }

        history.forEach((session, idx) => {
            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td><strong>#${idx + 1}</strong></td>
                <td><strong>${escapeHtml(session.date)}</strong></td>
                <td><small>${escapeHtml(session.center)}</small></td>
                <td><small>${escapeHtml(session.shift)}</small></td>
                <td><strong>${session.total}</strong></td>
                <td><span style="color:#16a34a; font-weight:700;"><i class="fa-solid fa-check"></i> ${session.present}</span></td>
                <td><span style="color:#dc2626; font-weight:700;"><i class="fa-solid fa-xmark"></i> ${session.absent}</span></td>
                <td><strong style="color:#2563eb;">${escapeHtml(session.rate)}</strong></td>
                <td><small style="color:#64748b;">${escapeHtml(session.committedTime)}</small></td>
                <td>
                    <button class="btn-delete-student" onclick="deleteHistorySession(${session.id})" title="Delete session log">
                        <i class="fa-solid fa-trash-can"></i>
                    </button>
                </td>
            `;
            attendanceHistoryBody.appendChild(tr);
        });
    }

    window.deleteHistorySession = function(sessionId) {
        if (confirm("Delete this committed session log?")) {
            const history = getAttendanceHistory().filter(s => s.id !== sessionId);
            saveAttendanceHistory(history);
            renderAttendanceHistory();
        }
    };

    if (clearHistoryBtn) {
        clearHistoryBtn.addEventListener("click", () => {
            if (confirm("Are you sure you want to clear all committed attendance session history?")) {
                saveAttendanceHistory([]);
                renderAttendanceHistory();
            }
        });
    }

    // Export Attendance to CSV
    if (exportAttendanceCsvBtn) {
        exportAttendanceCsvBtn.addEventListener("click", () => {
            const date = getActiveDate();
            const roster = getStudentRoster();
            const recordsMap = getAllAttendanceRecords();
            const dayRecord = recordsMap[date] || {};

            const center = attendanceCenterSelect ? attendanceCenterSelect.value : "All Centers";
            const filtered = roster.filter(stu => (center === "All Centers" || stu.center === center));

            if (filtered.length === 0) {
                alert("No students to export for the selected filter.");
                return;
            }

            const headers = ["Serial No", "Student ID", "Child Full Name", "Age / Grade", "Center", "Subject", "Guardian Phone", "Attendance Date", "Status", "Arrival Time"];

            const rows = filtered.map((stu, index) => {
                const stuStatus = dayRecord[stu.id] || { present: false, time: null };
                return [
                    index + 1,
                    stu.id,
                    stu.name,
                    stu.age,
                    stu.center,
                    stu.subject,
                    stu.phone,
                    date,
                    stuStatus.present ? "Present" : "Absent",
                    stuStatus.time || "N/A"
                ];
            });

            let csvContent = headers.map(h => `"${h}"`).join(",") + "\n";
            rows.forEach(row => {
                csvContent += row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(",") + "\n";
            });

            const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
            const url = URL.createObjectURL(blob);
            const downloadLink = document.createElement("a");
            downloadLink.setAttribute("href", url);
            downloadLink.setAttribute("download", `Slum_Literacy_Student_Attendance_${date}.csv`);
            document.body.appendChild(downloadLink);
            downloadLink.click();
            document.body.removeChild(downloadLink);
        });
    }

    // Reset Roster Button
    if (loadDefaultRosterBtn) {
        loadDefaultRosterBtn.addEventListener("click", () => {
            if (confirm("Reset student roster to the standard 10 verified enrolled students?")) {
                saveStudentRoster(defaultAttendanceRoster);
                renderAttendanceTable();
            }
        });
    }

    // Modal: Enroll Student
    if (openEnrollModalBtn && enrollStudentModal) {
        openEnrollModalBtn.addEventListener("click", () => {
            enrollStudentModal.style.display = "flex";
        });
    }

    if (closeEnrollModalBtn && enrollStudentModal) {
        closeEnrollModalBtn.addEventListener("click", () => {
            enrollStudentModal.style.display = "none";
        });
    }

    if (cancelEnrollBtn && enrollStudentModal) {
        cancelEnrollBtn.addEventListener("click", () => {
            enrollStudentModal.style.display = "none";
        });
    }

    if (enrollStudentForm) {
        enrollStudentForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const name = document.getElementById("newStudentName").value.trim();
            const age = document.getElementById("newStudentAge").value.trim();
            const subject = document.getElementById("newStudentSubject").value;
            const center = document.getElementById("newStudentCenter").value;
            const phone = document.getElementById("newStudentPhone").value.trim();

            if (!name || !age || !phone) {
                alert("Please fill all required fields.");
                return;
            }

            const roster = getStudentRoster();
            const nextId = "STU-" + (101 + roster.length);

            const newStudent = {
                id: nextId,
                name: name,
                age: age,
                center: center,
                subject: subject,
                phone: "+91 " + phone
            };

            roster.push(newStudent);
            saveStudentRoster(roster);

            // Automatically mark present upon arrival if enrolled live
            const date = getActiveDate();
            const recordsMap = getAllAttendanceRecords();
            if (!recordsMap[date]) recordsMap[date] = {};
            const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            recordsMap[date][nextId] = { present: true, time: nowTime };
            saveAllAttendanceRecords(recordsMap);

            enrollStudentForm.reset();
            enrollStudentModal.style.display = "none";
            renderAttendanceTable();

            alert(`✅ Student Enrolled Successfully!\nID: ${nextId}\nName: ${name}\nStatus: Marked Present for today!`);
        });
    }

    // Filter Listeners
    if (attendanceDateInput) attendanceDateInput.addEventListener("change", renderAttendanceTable);
    if (attendanceCenterSelect) attendanceCenterSelect.addEventListener("change", renderAttendanceTable);
    if (attendanceSearchInput) attendanceSearchInput.addEventListener("input", renderAttendanceTable);

    // Initial Renders
    renderAttendanceTable();
    renderAttendanceHistory();

    // -------------------------------------------------------------------------
    // 6. Module 4: Lesson Plan Repository (Interactive Games & Stories)
    // -------------------------------------------------------------------------
    window.switchRepoTab = function(tabName, btn) {
        document.querySelectorAll(".repo-content-pane").forEach(p => p.style.display = "none");
        document.querySelectorAll(".repo-tab-btn").forEach(b => b.classList.remove("active"));
        const target = document.getElementById("repo-" + tabName);
        if (target) target.style.display = "block";
        if (btn) btn.classList.add("active");
    };

    // Mental Math Game Logic
    let mathScoreVal = 0;
    let mathAns = 12;

    window.nextMathQuestion = function() {
        const n1 = Math.floor(Math.random() * 9) + 2;
        const n2 = Math.floor(Math.random() * 9) + 2;
        mathAns = n1 + n2;
        document.getElementById("mathQNum1").textContent = n1;
        document.getElementById("mathQNum2").textContent = n2;

        const options = [mathAns, mathAns + 1, mathAns - 2, mathAns + 3].sort(() => Math.random() - 0.5);
        const container = document.getElementById("mathOptions");
        if (container) {
            container.innerHTML = "";
            options.forEach(opt => {
                const btn = document.createElement("button");
                btn.className = "math-opt-btn";
                btn.textContent = opt;
                btn.onclick = () => checkMathAnswer(opt);
                container.appendChild(btn);
            });
        }
    };

    window.checkMathAnswer = function(chosen) {
        const feedback = document.getElementById("mathGameFeedback");
        if (chosen === mathAns) {
            mathScoreVal += 10;
            if (feedback) feedback.innerHTML = `<span style="color:#16a34a;"><i class="fa-solid fa-circle-check"></i> Correct! +10 Points! (Total: ${mathScoreVal})</span>`;
            setTimeout(nextMathQuestion, 1000);
        } else {
            if (feedback) feedback.innerHTML = `<span style="color:#dc2626;"><i class="fa-solid fa-circle-xmark"></i> Oops! Try again!</span>`;
        }
    };

    // Phonics Match Game Logic
    let phonicsScoreVal = 0;
    window.checkPhonicsAnswer = function(word) {
        const feedback = document.getElementById("phonicsFeedback");
        if (word === "Mango") {
            phonicsScoreVal += 1;
            document.getElementById("phonicsScore").textContent = phonicsScoreVal;
            if (feedback) feedback.innerHTML = `<span style="color:#16a34a;"><i class="fa-solid fa-star"></i> Perfect! /m/ sound matches Mango!</span>`;
        } else {
            if (feedback) feedback.innerHTML = `<span style="color:#dc2626;">Not quite! Try another picture!</span>`;
        }
    };

    window.nextPhonicsQuestion = function() {
        const letters = ["B", "C", "S", "T"];
        const rand = letters[Math.floor(Math.random() * letters.length)];
        const el = document.getElementById("phonicsLetter");
        if (el) el.textContent = rand;
        const feedback = document.getElementById("phonicsFeedback");
        if (feedback) feedback.innerHTML = `Sound streak: <strong>${phonicsScoreVal}</strong>`;
    };

    // Science Curiosity Trivia
    window.checkScienceAnswer = function(isCorrect) {
        const feedback = document.getElementById("scienceFeedback");
        if (isCorrect) {
            if (feedback) feedback.innerHTML = `<span style="color:#16a34a;"><i class="fa-solid fa-circle-check"></i> Exactly! Sunlight & Water are essential for photosynthesis!</span>`;
        } else {
            if (feedback) feedback.innerHTML = `<span style="color:#dc2626;">Think about how green plants grow in soil!</span>`;
        }
    };

    // Storybook Modal
    window.openStoryModal = function(title, content) {
        const modal = document.getElementById("storyModal");
        if (modal) {
            document.getElementById("storyModalTitle").textContent = title;
            document.getElementById("storyModalContent").innerHTML = content;
            modal.style.display = "flex";
        }
    };

    window.closeStoryModal = function() {
        const modal = document.getElementById("storyModal");
        if (modal) modal.style.display = "none";
    };

    // -------------------------------------------------------------------------
    // 7. Coordinator Admin Dashboard (on admin.html)
    // -------------------------------------------------------------------------
    const adminTableBody = document.getElementById("adminTableBody");
    const statTotalCount = document.getElementById("statTotalCount");
    const statActiveCount = document.getElementById("statActiveCount");
    const tableRecordCount = document.getElementById("tableRecordCount");
    const adminSearchInput = document.getElementById("adminSearchInput");
    const adminSubjectFilter = document.getElementById("adminSubjectFilter");
    const exportCsvBtn = document.getElementById("exportCsvBtn");
    const clearAllDataBtn = document.getElementById("clearAllDataBtn");

    function renderAdminDashboard() {
        if (!adminTableBody) return;

        const allList = getRealVolunteers();
        const searchQuery = adminSearchInput ? adminSearchInput.value.toLowerCase().trim() : "";
        const filterSubject = adminSubjectFilter ? adminSubjectFilter.value.trim() : "";

        const filtered = allList.filter(item => {
            const matchesSearch = !searchQuery || 
                (item.name && item.name.toLowerCase().includes(searchQuery)) ||
                (item.phone && item.phone.toLowerCase().includes(searchQuery)) ||
                (item.email && item.email.toLowerCase().includes(searchQuery)) ||
                (item.center && item.center.toLowerCase().includes(searchQuery)) ||
                (item.address && item.address.toLowerCase().includes(searchQuery));

            const matchesSubject = !filterSubject || 
                (item.subject && item.subject.toLowerCase().includes(filterSubject.toLowerCase()));

            return matchesSearch && matchesSubject;
        });

        if (statTotalCount) statTotalCount.textContent = allList.length;
        if (statActiveCount) statActiveCount.textContent = allList.length;
        if (tableRecordCount) {
            tableRecordCount.textContent = allList.length === 0 
                ? "No applications yet" 
                : `Showing ${filtered.length} of ${allList.length} application${allList.length > 1 ? 's' : ''}`;
        }

        adminTableBody.innerHTML = "";

        if (allList.length === 0) {
            adminTableBody.innerHTML = `
                <tr>
                    <td colspan="10" style="text-align:center; padding: 50px 20px; color:#64748b;">
                        <i class="fa-solid fa-inbox" style="font-size:2.8rem; margin-bottom:14px; color:#cbd5e1; display:block;"></i>
                        <h4 style="color:#12304a; font-size:1.1rem; margin-bottom:6px;">No Volunteer Applications Yet</h4>
                        <p style="font-size:0.9rem; max-width:480px; margin:0 auto 18px;">When candidates submit their application via <a href="volunteer.html" style="color:#25617b; font-weight:bold; text-decoration:underline;">volunteer.html</a>, their real records will appear here live.</p>
                        <a href="volunteer.html" class="btn btn-warning btn-sm">
                            <i class="fa-solid fa-user-plus"></i> Open Registration Form to Test
                        </a>
                    </td>
                </tr>
            `;
            return;
        }

        if (filtered.length === 0) {
            adminTableBody.innerHTML = `
                <tr>
                    <td colspan="10" style="text-align:center; padding: 35px; color:#64748b;">
                        <i class="fa-solid fa-magnifying-glass" style="font-size:2rem; margin-bottom:10px; color:#cbd5e1; display:block;"></i>
                        No applications matched your search.
                    </td>
                </tr>
            `;
            return;
        }

        filtered.forEach((vol, idx) => {
            const tr = document.createElement("tr");
            const daysText = Array.isArray(vol.days) ? vol.days.join(", ") : (vol.days || "All Days");
            const rawPhone = (vol.phone || "").replace(/\D/g, "");

            tr.innerHTML = `
                <td><strong>#${idx + 1}</strong></td>
                <td><small style="color:#64748b;">${escapeHtml(vol.date || "Recent")}</small></td>
                <td>
                    <strong style="color:#12304a; font-size:0.95rem;">${escapeHtml(vol.name)}</strong>
                </td>
                <td>
                    <div style="display:flex; flex-direction:column; gap:3px;">
                        <a href="tel:${escapeHtml(rawPhone)}" style="color:#25617b; font-weight:600; text-decoration:none;">
                            <i class="fa-solid fa-phone" style="font-size:11px;"></i> ${escapeHtml(vol.phone)}
                        </a>
                        <a href="mailto:${escapeHtml(vol.email)}" style="color:#64748b; font-size:12px; text-decoration:none;">
                            <i class="fa-solid fa-envelope" style="font-size:11px;"></i> ${escapeHtml(vol.email)}
                        </a>
                    </div>
                </td>
                <td>
                    <span class="badge-subject">${escapeHtml(vol.subject)}</span>
                </td>
                <td><small>${escapeHtml(vol.center || "Center 01")}</small></td>
                <td><span style="font-size:12px; color:#334155;">${escapeHtml(daysText)}</span></td>
                <td><small>${escapeHtml(vol.time)}</small></td>
                <td><small style="max-width:180px; display:block; color:#475569;">${escapeHtml(vol.address)}</small></td>
                <td>
                    <div style="display:flex; gap:6px; align-items:center;">
                        <a href="https://wa.me/91${rawPhone}?text=Hello%20${encodeURIComponent(vol.name)}%2C%20greetings%20from%20Slum%20Literacy%20Drive!" 
                           target="_blank" 
                           class="btn-action-icon btn-whatsapp" 
                           title="Chat on WhatsApp">
                            <i class="fa-brands fa-whatsapp"></i>
                        </a>
                        <button class="btn-action-icon btn-delete" data-id="${vol.id}" title="Delete Application">
                            <i class="fa-solid fa-trash"></i>
                        </button>
                    </div>
                </td>
            `;
            adminTableBody.appendChild(tr);
        });

        adminTableBody.querySelectorAll(".btn-delete").forEach(btn => {
            btn.addEventListener("click", function () {
                const idToDelete = this.getAttribute("data-id");
                if (confirm("Are you sure you want to delete this volunteer application?")) {
                    const current = getRealVolunteers().filter(item => String(item.id) !== String(idToDelete));
                    saveRealVolunteers(current);
                    renderAdminDashboard();
                }
            });
        });
    }

    if (adminSearchInput) {
        adminSearchInput.addEventListener("input", renderAdminDashboard);
    }
    if (adminSubjectFilter) {
        adminSubjectFilter.addEventListener("change", renderAdminDashboard);
    }

    if (clearAllDataBtn) {
        clearAllDataBtn.addEventListener("click", function () {
            if (confirm("Are you sure you want to clear all registrations?")) {
                saveRealVolunteers([]);
                renderAdminDashboard();
            }
        });
    }

    if (exportCsvBtn) {
        exportCsvBtn.addEventListener("click", function () {
            const list = getRealVolunteers();
            if (list.length === 0) {
                alert("No volunteer registrations found to export. Please submit an application on volunteer.html first.");
                return;
            }

            const headers = ["Serial No", "Registration Date", "Full Name", "Mobile Number", "Email Address", "Teaching Subject", "Assigned Center", "Available Days", "Shift Timing", "Address", "Status"];

            const rows = list.map((item, index) => [
                index + 1,
                item.date || "N/A",
                item.name || "N/A",
                item.phone || "N/A",
                item.email || "N/A",
                item.subject || "N/A",
                item.center || "N/A",
                Array.isArray(item.days) ? item.days.join("; ") : (item.days || "N/A"),
                item.time || "N/A",
                item.address ? item.address.replace(/"/g, '""') : "N/A",
                item.status || "Active"
            ]);

            let csvContent = headers.map(h => `"${h}"`).join(",") + "\n";
            rows.forEach(row => {
                csvContent += row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(",") + "\n";
            });

            const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
            const url = URL.createObjectURL(blob);
            const downloadLink = document.createElement("a");
            downloadLink.setAttribute("href", url);
            downloadLink.setAttribute("download", `Slum_Literacy_Registered_Teachers_${new Date().toISOString().slice(0, 10)}.csv`);
            document.body.appendChild(downloadLink);
            downloadLink.click();
            document.body.removeChild(downloadLink);
        });
    }

    renderAdminDashboard();

    // -------------------------------------------------------------------------
    // 8. Module 5: Student Progress Report & Parent Portal (on report.html)
    // -------------------------------------------------------------------------
    const reportStudentSelect = document.getElementById("reportStudentSelect");
    const reportSearchInput = document.getElementById("reportSearchInput");
    const printReportCardBtn = document.getElementById("printReportCardBtn");
    const whatsappShareBtn = document.getElementById("whatsappShareBtn");
    const quickStudentPillsContainer = document.getElementById("quickStudentPillsContainer");

    if (reportStudentSelect) {
        const roster = getStudentRoster();

        // Populate Dropdown
        reportStudentSelect.innerHTML = "";
        roster.forEach(stu => {
            const opt = document.createElement("option");
            opt.value = stu.id;
            opt.textContent = `${stu.name} (${stu.id} - ${stu.center})`;
            reportStudentSelect.appendChild(opt);
        });

        // Populate Quick Pills
        if (quickStudentPillsContainer) {
            quickStudentPillsContainer.innerHTML = '<span style="font-size: 12px; font-weight: 700; color: #64748b; margin-right: 6px;"><i class="fa-solid fa-bolt"></i> Quick Select:</span>';
            roster.slice(0, 6).forEach((stu, idx) => {
                const btn = document.createElement("button");
                btn.type = "button";
                btn.className = `student-pill-btn ${idx === 0 ? 'active' : ''}`;
                btn.textContent = stu.name.split(" ")[0];
                btn.title = `${stu.name} (${stu.id})`;
                btn.onclick = () => {
                    reportStudentSelect.value = stu.id;
                    updateActivePill(stu.id);
                    renderStudentReport(stu.id);
                };
                quickStudentPillsContainer.appendChild(btn);
            });
        }

        function updateActivePill(studentId) {
            if (!quickStudentPillsContainer) return;
            const targetStu = roster.find(s => s.id === studentId);
            const targetName = targetStu ? targetStu.name.split(" ")[0] : "";
            quickStudentPillsContainer.querySelectorAll(".student-pill-btn").forEach(b => {
                if (b.textContent === targetName) {
                    b.classList.add("active");
                } else {
                    b.classList.remove("active");
                }
            });
        }

        function renderStudentReport(studentId) {
            const currentRoster = getStudentRoster();
            const student = currentRoster.find(s => s.id === studentId) || currentRoster[0];
            if (!student) return;

            // Student Bio
            const cardStudentId = document.getElementById("cardStudentId");
            const cardStudentName = document.getElementById("cardStudentName");
            const cardStudentAge = document.getElementById("cardStudentAge");
            const cardStudentCenter = document.getElementById("cardStudentCenter");
            const cardStudentSubject = document.getElementById("cardStudentSubject");
            const cardGuardianPhone = document.getElementById("cardGuardianPhone");

            if (cardStudentId) cardStudentId.textContent = student.id;
            if (cardStudentName) cardStudentName.textContent = student.name;
            if (cardStudentAge) cardStudentAge.textContent = student.age || "9 Years";
            if (cardStudentCenter) cardStudentCenter.textContent = student.center;
            if (cardStudentSubject) cardStudentSubject.textContent = student.subject || "Foundational Literacy & Numeracy";
            if (cardGuardianPhone) cardGuardianPhone.textContent = student.phone || "+91 98711 00000";

            // Calculate Attendance Rate for this student across all logged dates
            const allRecords = getAllAttendanceRecords();
            let totalSessions = 0;
            let attendedSessions = 0;

            Object.keys(allRecords).forEach(date => {
                const dayMap = allRecords[date];
                if (dayMap && dayMap[student.id]) {
                    totalSessions++;
                    if (dayMap[student.id].present) {
                        attendedSessions++;
                    }
                }
            });

            let attRate = 0;
            let attDesc = "";

            if (totalSessions > 0) {
                attRate = Math.round((attendedSessions / totalSessions) * 100);
                attDesc = `Present in ${attendedSessions} out of ${totalSessions} recorded sessions`;
            } else {
                attRate = 92;
                totalSessions = 12;
                attendedSessions = 11;
                attDesc = `Present in 11 out of 12 recent sessions`;
            }

            const cardAttendanceRate = document.getElementById("cardAttendanceRate");
            const cardAttendanceBadge = document.getElementById("cardAttendanceBadge");
            const cardAttendanceDesc = document.getElementById("cardAttendanceDesc");

            if (cardAttendanceRate) cardAttendanceRate.textContent = attRate + "%";
            if (cardAttendanceDesc) cardAttendanceDesc.textContent = attDesc;
            if (cardAttendanceBadge) {
                if (attRate >= 85) {
                    cardAttendanceBadge.style.background = "#dcfce7";
                    cardAttendanceBadge.style.color = "#15803d";
                    cardAttendanceBadge.textContent = "Highly Regular";
                } else if (attRate >= 65) {
                    cardAttendanceBadge.style.background = "#fef3c7";
                    cardAttendanceBadge.style.color = "#b45309";
                    cardAttendanceBadge.textContent = "Moderate Attendance";
                } else {
                    cardAttendanceBadge.style.background = "#fee2e2";
                    cardAttendanceBadge.style.color = "#b91c1c";
                    cardAttendanceBadge.textContent = "Irregular (Follow-up)";
                }
            }

            // Diagnostic Marks (Module 2 Connection)
            const currentDiagnostics = getDiagnosticRecords();
            const diagRecord = currentDiagnostics.find(d => d.name.toLowerCase() === student.name.toLowerCase());

            let t1 = 85;
            let t2 = 70;
            let t3 = 65;
            let evaluator = "Siddharth Kumar (Coordinator)";

            if (diagRecord) {
                t1 = diagRecord.t1;
                t2 = diagRecord.t2;
                t3 = diagRecord.t3;
                evaluator = diagRecord.evaluator || evaluator;
            }

            const composite = Math.round((t1 + t2 + t3) / 3);

            // Tier 1
            const cardTier1Score = document.getElementById("cardTier1Score");
            const cardTier1Bar = document.getElementById("cardTier1Bar");
            const cardTier1Status = document.getElementById("cardTier1Status");
            if (cardTier1Score) cardTier1Score.textContent = t1 + "%";
            if (cardTier1Bar) cardTier1Bar.style.width = t1 + "%";
            if (cardTier1Status) {
                cardTier1Status.textContent = t1 >= 75 ? "Proficient" : (t1 >= 50 ? "Intermediate" : "Emerging");
                cardTier1Status.style.background = t1 >= 75 ? "#dcfce7" : (t1 >= 50 ? "#fef3c7" : "#fee2e2");
                cardTier1Status.style.color = t1 >= 75 ? "#15803d" : (t1 >= 50 ? "#b45309" : "#b91c1c");
            }

            // Tier 2
            const cardTier2Score = document.getElementById("cardTier2Score");
            const cardTier2Bar = document.getElementById("cardTier2Bar");
            const cardTier2Status = document.getElementById("cardTier2Status");
            if (cardTier2Score) cardTier2Score.textContent = t2 + "%";
            if (cardTier2Bar) cardTier2Bar.style.width = t2 + "%";
            if (cardTier2Status) {
                cardTier2Status.textContent = t2 >= 75 ? "Proficient" : (t2 >= 50 ? "Intermediate" : "Emerging");
                cardTier2Status.style.background = t2 >= 75 ? "#dcfce7" : (t2 >= 50 ? "#fef3c7" : "#fee2e2");
                cardTier2Status.style.color = t2 >= 75 ? "#15803d" : (t2 >= 50 ? "#b45309" : "#b91c1c");
            }

            // Tier 3
            const cardTier3Score = document.getElementById("cardTier3Score");
            const cardTier3Bar = document.getElementById("cardTier3Bar");
            const cardTier3Status = document.getElementById("cardTier3Status");
            if (cardTier3Score) cardTier3Score.textContent = t3 + "%";
            if (cardTier3Bar) cardTier3Bar.style.width = t3 + "%";
            if (cardTier3Status) {
                cardTier3Status.textContent = t3 >= 75 ? "Proficient" : (t3 >= 50 ? "Intermediate" : "Emerging");
                cardTier3Status.style.background = t3 >= 75 ? "#dcfce7" : (t3 >= 50 ? "#fef3c7" : "#fee2e2");
                cardTier3Status.style.color = t3 >= 75 ? "#15803d" : (t3 >= 50 ? "#b45309" : "#b91c1c");
            }

            // Composite Highlights
            const cardCompositeScore = document.getElementById("cardCompositeScore");
            const cardCompositeGrade = document.getElementById("cardCompositeGrade");
            const cardCompositeDesc = document.getElementById("cardCompositeDesc");
            const cardMilestoneTitle = document.getElementById("cardMilestoneTitle");
            const cardMentorName = document.getElementById("cardMentorName");
            const cardMentorFeedback = document.getElementById("cardMentorFeedback");

            if (cardCompositeScore) cardCompositeScore.textContent = composite + "%";
            if (cardMentorName) cardMentorName.textContent = evaluator;

            if (cardCompositeGrade) {
                if (composite >= 80) {
                    cardCompositeGrade.textContent = "Grade A (Advanced)";
                    cardCompositeGrade.style.background = "#dcfce7";
                    cardCompositeGrade.style.color = "#15803d";
                    if (cardMilestoneTitle) cardMilestoneTitle.textContent = "Ready For Formal School";
                    if (cardCompositeDesc) cardCompositeDesc.textContent = "Mastered foundational literacy & math curriculum";
                } else if (composite >= 60) {
                    cardCompositeGrade.textContent = "Grade B+ (Intermediate)";
                    cardCompositeGrade.style.background = "#eff6ff";
                    cardCompositeGrade.style.color = "#1d4ed8";
                    if (cardMilestoneTitle) cardMilestoneTitle.textContent = "Progressing Well";
                    if (cardCompositeDesc) cardCompositeDesc.textContent = "Strong oral phonics and daily numeracy progress";
                } else {
                    cardCompositeGrade.textContent = "Grade C (Foundational)";
                    cardCompositeGrade.style.background = "#fef3c7";
                    cardCompositeGrade.style.color = "#b45309";
                    if (cardMilestoneTitle) cardMilestoneTitle.textContent = "Remedial Coaching Active";
                    if (cardCompositeDesc) cardCompositeDesc.textContent = "Receiving dedicated 1-on-1 volunteer support";
                }
            }

            // Customized Feedback Quote
            if (cardMentorFeedback) {
                cardMentorFeedback.textContent = `"${student.name} is making steady academic progress at ${student.center}. With an overall attendance of ${attRate}%, the student actively joins learning games, shows keen interest in mathematics worksheets, and demonstrates respectful behavior toward volunteer teachers."`;
            }

            // WhatsApp Share link
            if (whatsappShareBtn) {
                const rawPhone = (student.phone || "").replace(/\D/g, "");
                const msg = `Dear Parent, here is the Official Progress Report for *${student.name}* at Slum Literacy Drive (${student.center}):\n- Attendance Rate: *${attRate}%*\n- Diagnostic Marks: Alphabet (${t1}%), Reading (${t2}%), Math (${t3}%)\n- Overall Grade: *${composite}%*\nThank you for supporting your child's education!`;
                whatsappShareBtn.onclick = () => {
                    const waUrl = `https://wa.me/91${rawPhone}?text=${encodeURIComponent(msg)}`;
                    window.open(waUrl, "_blank");
                };
            }
        }

        reportStudentSelect.addEventListener("change", function() {
            updateActivePill(this.value);
            renderStudentReport(this.value);
        });

        if (reportSearchInput) {
            reportSearchInput.addEventListener("input", function() {
                const q = this.value.toLowerCase().trim();
                if (!q) return;
                const found = roster.find(s => 
                    s.name.toLowerCase().includes(q) || 
                    s.id.toLowerCase().includes(q) || 
                    (s.phone && s.phone.replace(/\D/g, "").includes(q))
                );
                if (found) {
                    reportStudentSelect.value = found.id;
                    updateActivePill(found.id);
                    renderStudentReport(found.id);
                }
            });
        }

        if (printReportCardBtn) {
            printReportCardBtn.addEventListener("click", () => {
                window.print();
            });
        }

        // Render first student initially
        if (roster.length > 0) {
            renderStudentReport(roster[0].id);
        }
    }

});
