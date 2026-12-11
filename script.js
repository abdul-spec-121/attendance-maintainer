
let employees = JSON.parse(localStorage.getItem("employees")) || [];
let records = JSON.parse(localStorage.getItem("records")) || [];

let currentUser = "";
let currentRole = "";

function saveData() {
    localStorage.setItem("employees", JSON.stringify(employees));
    localStorage.setItem("records", JSON.stringify(records));
}

function today() {
    return new Date().toLocaleDateString("en-CA");
}

function currentTime() {
    return new Date().toLocaleTimeString();
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// LOGIN

function login() {
    const name = document.getElementById("username").value.trim();
    const role = document.getElementById("role").value;

    if (!name) {
        alert("Please enter your name");
        return;
    }

    currentUser = name;
    currentRole = role;

    document.getElementById("loginPage").classList.add("hidden");
    document.getElementById("dashboard").classList.remove("hidden");

    document.getElementById("welcome").textContent =
        "Welcome, " + currentUser + " (" + currentRole + ")";

    document.getElementById("hrSection").classList.toggle(
        "hidden", role !== "HR"
    );

    document.getElementById("employeeSection").classList.toggle(
        "hidden", role !== "Employee"
    );

    updateDashboard();
}

function logout() {
    currentUser = "";
    currentRole = "";

    document.getElementById("dashboard").classList.add("hidden");
    document.getElementById("loginPage").classList.remove("hidden");
    document.getElementById("username").value = "";
}

// ADD EMPLOYEE

function addEmployee() {
    const name = document.getElementById("empName").value.trim();
    const id = document.getElementById("empId").value.trim();

    if (!name || !id) {
        alert("Enter employee name and ID");
        return;
    }

    if (employees.some(emp => emp.id.toLowerCase() === id.toLowerCase())) {
        alert("Employee ID already exists");
        return;
    }

    employees.push({ name, id });

    saveData();

    document.getElementById("empName").value = "";
    document.getElementById("empId").value = "";

    alert("Employee added successfully!");

    updateDashboard();
}

// GET TODAY'S RECORD

function getRecord(name) {
    return records.find(record =>
        record.name.toLowerCase() === name.toLowerCase() &&
        record.date === today()
    );
}

// MARK ATTENDANCE

function markAttendance(name, status) {
    let record = getRecord(name);

    if (!record) {
        record = {
            name: name,
            date: today(),
            status: status,
            checkIn: "",
            checkOut: ""
        };

        records.push(record);
    } else {
        record.status = status;
    }

    saveData();
    updateDashboard();
}

// EMPLOYEE CHECK-IN

function checkIn() {
    let record = getRecord(currentUser);

    if (!record) {
        record = {
            name: currentUser,
            date: today(),
            status: "Present",
            checkIn: currentTime(),
            checkOut: ""
        };

        records.push(record);
    } else if (!record.checkIn) {
        record.status = "Present";
        record.checkIn = currentTime();
    } else {
        alert("You have already checked in!");
        return;
    }

    saveData();
    updateDashboard();

    alert("Check-in successful!");
}

// EMPLOYEE CHECK-OUT

function checkOut() {
    let record = getRecord(currentUser);

    if (!record || !record.checkIn) {
        alert("Please check in first!");
        return;
    }

    if (record.checkOut) {
        alert("You have already checked out!");
        return;
    }

    record.checkOut = currentTime();

    saveData();
    updateDashboard();

    alert("Check-out successful!");
}

// UPDATE DASHBOARD

function updateDashboard() {
    const date = today();

    const todayRecords = records.filter(
        record => record.date === date
    );

    document.getElementById("total").textContent = employees.length;

    document.getElementById("present").textContent =
        todayRecords.filter(r => r.status === "Present").length;

    document.getElementById("absent").textContent =
        todayRecords.filter(r => r.status === "Absent").length;

    // EMPLOYEE LIST FOR HR

    const employeeList = document.getElementById("employeeList");

    employeeList.innerHTML = employees.map(emp => `
        <div class="employee-item">
            <strong>${escapeHTML(emp.name)}</strong>
            (${escapeHTML(emp.id)})
            <button onclick="markAttendance('${encodeURIComponent(emp.name)}','Present')">
                Present
            </button>
            <button onclick="markAttendance('${encodeURIComponent(emp.name)}','Absent')">
                Absent
            </button>
        </div>
    `).join("");

    // ATTENDANCE TABLE

    const table = document.getElementById("attendanceTable");

    let visibleRecords = currentRole === "HR"
        ? records
        : records.filter(r =>
            r.name.toLowerCase() === currentUser.toLowerCase()
        );

    table.innerHTML = visibleRecords.map(record => `
        <tr>
            <td>${escapeHTML(record.name)}</td>
            <td>${escapeHTML(record.date)}</td>
            <td class="status">${escapeHTML(record.status)}</td>
            <td>${escapeHTML(record.checkIn || "-")}</td>
            <td>${escapeHTML(record.checkOut || "-")}</td>
        </tr>
    `).join("");

    // EMPLOYEE STATUS

    if (currentRole === "Employee") {
        const record = getRecord(currentUser);

        document.getElementById("employeeStatus").textContent =
            record
                ? "Status: " + record.status +
                  " | Check-in: " + (record.checkIn || "Not yet") +
                  " | Check-out: " + (record.checkOut || "Not yet")
                : "Not marked today";
    }
}
