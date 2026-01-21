/*********************************
 * INITIAL DATA
 *********************************/
if (!localStorage.getItem("admin")) {
  localStorage.setItem("admin", JSON.stringify({
    username: "admin",
    password: "admin123"
  }));
}
if (!localStorage.getItem("users")) {
  localStorage.setItem("users", JSON.stringify([]));
}
if (!localStorage.getItem("shiftRequests")) {
  localStorage.setItem("shiftRequests", JSON.stringify([]));
}
if (!localStorage.getItem("approvedShifts")) {
  localStorage.setItem("approvedShifts", JSON.stringify([]));
}

/*********************************
 * SESSION
 *********************************/
function isAdminLoggedIn() {
  return localStorage.getItem("adminLoggedIn") === "true";
}

function showDashboard() {
  loginBox.style.display = "none";
  dashboard.style.display = "block";
}

function showLogin() {
  loginBox.style.display = "block";
  dashboard.style.display = "none";
}

/*********************************
 * LOGIN / LOGOUT
 *********************************/
function adminLogin() {
  const admin = JSON.parse(localStorage.getItem("admin"));
  if (auser.value === admin.username && apass.value === admin.password) {
    localStorage.setItem("adminLoggedIn", "true");
    showDashboard();
    loadAll();
  } else {
    alert("Invalid admin credentials");
  }
}

function adminLogout() {
  localStorage.removeItem("adminLoggedIn");
  showLogin();
}

/*********************************
 * EMPLOYEE CRUD
 *********************************/
function addEmployee() {
  const id = empId.value.trim();
  const name = empName.value.trim();
  const pass = empPass.value.trim();

  if (!id || !name || !pass) {
    alert("All fields required");
    return;
  }

  let users = JSON.parse(localStorage.getItem("users"));
  if (users.some(u => u.id === id)) {
    alert("Employee already exists");
    return;
  }

  users.push({ id, name, password: pass });
  localStorage.setItem("users", JSON.stringify(users));

  empId.value = empName.value = empPass.value = "";
  loadEmployees();
}

function deleteEmp(empId) {
  if (!confirm("Delete this employee and all related data?")) return;

  let users = JSON.parse(localStorage.getItem("users"));
  users = users.filter(u => u.id !== empId);
  localStorage.setItem("users", JSON.stringify(users));

  let requests = JSON.parse(localStorage.getItem("shiftRequests"));
  requests = requests.filter(r => r.empId !== empId);
  localStorage.setItem("shiftRequests", JSON.stringify(requests));

  let approved = JSON.parse(localStorage.getItem("approvedShifts"));
  approved = approved.filter(a => a.empId !== empId);
  localStorage.setItem("approvedShifts", JSON.stringify(approved));

  loadAll();
}

function updateEmp(id, name, pass) {
  let users = JSON.parse(localStorage.getItem("users"));
  let u = users.find(x => x.id === id);
  if (name) u.name = name;
  if (pass) u.password = pass;
  localStorage.setItem("users", JSON.stringify(users));
}

function loadEmployees() {
  const users = JSON.parse(localStorage.getItem("users"));
  const requests = JSON.parse(localStorage.getItem("shiftRequests"));

  empTable.innerHTML = "";

  if (users.length === 0) {
    empTable.innerHTML = `<tr><td colspan="7">No employees found</td></tr>`;
    return;
  }

  users.forEach(u => {
    const total = requests.filter(r => r.empId === u.id).length;
    const approved = requests.filter(r => r.empId === u.id && r.status === "approved").length;
    const rejected = requests.filter(r => r.empId === u.id && r.status === "rejected").length;

    empTable.innerHTML += `
      <tr>
        <td>${u.id}</td>
        <td><input value="${u.name}" onchange="updateEmp('${u.id}', this.value, null)"></td>
        <td><input value="${u.password}" onchange="updateEmp('${u.id}', null, this.value)"></td>
        <td>${total}</td>
        <td style="color:green">${approved}</td>
        <td style="color:red">${rejected}</td>
        <td><button onclick="deleteEmp('${u.id}')">Delete</button></td>
      </tr>
    `;
  });
}

/*********************************
 * REQUEST HANDLING
 *********************************/
function loadPendingRequests() {
  const requests = JSON.parse(localStorage.getItem("shiftRequests"));
  reqTable.innerHTML = "";

  requests.filter(r => r.status === "pending").forEach(r => {
    reqTable.innerHTML += `
      <tr>
        <td>${r.empId}</td>
        <td>${r.day}</td>
        <td>${r.shift}</td>
        <td>
          <button onclick="acceptRequest(${r.requestId})">Accept</button>
          <button onclick="rejectRequest(${r.requestId})">Reject</button>
        </td>
      </tr>
    `;
  });
}

function acceptRequest(id) {
  let requests = JSON.parse(localStorage.getItem("shiftRequests"));
  let approved = JSON.parse(localStorage.getItem("approvedShifts"));

  let req = requests.find(r => r.requestId === id);
  if (!req) return;

  if (approved.some(a => a.empId === req.empId && a.day === req.day)) {
    alert("Employee already has shift on this day");
    return;
  }

  req.status = "approved";
  approved.push({ empId: req.empId, day: req.day, shift: req.shift });

  localStorage.setItem("shiftRequests", JSON.stringify(requests));
  localStorage.setItem("approvedShifts", JSON.stringify(approved));
  loadAll();
}

function rejectRequest(id) {
  let requests = JSON.parse(localStorage.getItem("shiftRequests"));
  let req = requests.find(r => r.requestId === id);
  if (!req) return;

  req.status = "rejected";
  localStorage.setItem("shiftRequests", JSON.stringify(requests));
  loadAll();
}

function loadApprovedShifts() {
  let approved = JSON.parse(localStorage.getItem("approvedShifts"));
  approvedTable.innerHTML = "";

  approved.forEach((a, i) => {
    approvedTable.innerHTML += `
      <tr>
        <td>${a.empId}</td>
        <td>${a.day}</td>
        <td>${a.shift}</td>
        <td><button onclick="revokeShift(${i})">Revoke</button></td>
      </tr>
    `;
  });
}

function revokeShift(index) {
  let approved = JSON.parse(localStorage.getItem("approvedShifts"));
  let requests = JSON.parse(localStorage.getItem("shiftRequests"));

  let a = approved[index];
  let req = requests.find(r => r.empId === a.empId && r.day === a.day && r.shift === a.shift);
  if (req) req.status = "revoked";

  approved.splice(index, 1);
  localStorage.setItem("approvedShifts", JSON.stringify(approved));
  localStorage.setItem("shiftRequests", JSON.stringify(requests));
  loadAll();
}

function loadRejectedRequests() {
  let requests = JSON.parse(localStorage.getItem("shiftRequests"));
  rejectedTable.innerHTML = "";

  requests.filter(r => r.status === "rejected").forEach(r => {
    rejectedTable.innerHTML += `
      <tr>
        <td>${r.empId}</td>
        <td>${r.day}</td>
        <td>${r.shift}</td>
        <td>${r.status}</td>
      </tr>
    `;
  });
}

/*********************************
 * LOAD ALL
 *********************************/
function loadAll() {
  loadEmployees();
  loadPendingRequests();
  loadApprovedShifts();
  loadRejectedRequests();
}

/*********************************
 * AUTO SYNC
 *********************************/
window.addEventListener("storage", () => {
  if (isAdminLoggedIn()) loadAll();
});

/*********************************
 * AUTO LOGIN
 *********************************/
if (isAdminLoggedIn()) {
  showDashboard();
  loadAll();
} else {
  showLogin();
}
