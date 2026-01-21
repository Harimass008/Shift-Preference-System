/*********************************
 * USER LOGIN
 *********************************/
function loginUser() {
  const id = uid.value.trim();
  const pass = upass.value.trim();

  const users = JSON.parse(localStorage.getItem("users")) || [];
  const user = users.find(u => u.id === id && u.password === pass);

  if (!user) {
    alert("Invalid Employee ID or Password");
    return;
  }

  localStorage.setItem("loggedUser", user.id);
  showDashboard();
}

/*********************************
 * SHOW DASHBOARD
 *********************************/
function showDashboard() {
  login.style.display = "none";
  dash.style.display = "block";

  const empId = localStorage.getItem("loggedUser");
  const users = JSON.parse(localStorage.getItem("users")) || [];
  const user = users.find(u => u.id === empId);

  welcomeText.innerText = `Welcome, ${user.name} (${user.id})`;

  loadPendingRequests();
  loadRequestHistory();
  loadApprovedShifts();
}

/*********************************
 * LOGOUT
 *********************************/
function logout() {
  localStorage.removeItem("loggedUser");
  location.reload();
}

/*********************************
 * SEND REQUEST
 *********************************/
function sendRequest() {
  let requests = JSON.parse(localStorage.getItem("shiftRequests")) || [];

  requests.push({
    requestId: Date.now(),
    empId: localStorage.getItem("loggedUser"),
    day: day.value,
    shift: shift.value,
    status: "pending"
  });

  localStorage.setItem("shiftRequests", JSON.stringify(requests));
  loadPendingRequests();
  loadRequestHistory();
}

/*********************************
 * PENDING + CANCEL
 *********************************/
function loadPendingRequests() {
  let empId = localStorage.getItem("loggedUser");
  let requests = JSON.parse(localStorage.getItem("shiftRequests")) || [];

  pendingList.innerHTML = "";

  requests
    .filter(r => r.empId === empId && r.status === "pending")
    .forEach(r => {
      pendingList.innerHTML += `
        <li>
          ${r.day} - ${r.shift}
          <button onclick="cancelRequest(${r.requestId})">Cancel</button>
        </li>
      `;
    });
}

function cancelRequest(id) {
  let requests = JSON.parse(localStorage.getItem("shiftRequests")) || [];
  let req = requests.find(r => r.requestId === id);
  if (!req) return;

  req.status = "cancelled";
  localStorage.setItem("shiftRequests", JSON.stringify(requests));

  loadPendingRequests();
  loadRequestHistory();
}

/*********************************
 * HISTORY
 *********************************/
function loadRequestHistory() {
  let empId = localStorage.getItem("loggedUser");
  let requests = JSON.parse(localStorage.getItem("shiftRequests")) || [];

  historyTable.innerHTML = "";

  requests
    .filter(r => r.empId === empId)
    .forEach(r => {
      historyTable.innerHTML += `
        <tr>
          <td>${r.day}</td>
          <td>${r.shift}</td>
          <td>${r.status}</td>
        </tr>
      `;
    });
}

/*********************************
 * APPROVED SHIFTS
 *********************************/
function loadApprovedShifts() {
  let empId = localStorage.getItem("loggedUser");
  let approved = JSON.parse(localStorage.getItem("approvedShifts")) || [];

  approvedList.innerHTML = "";

  approved
    .filter(a => a.empId === empId)
    .forEach(a => {
      approvedList.innerHTML += `<li>${a.day} - ${a.shift}</li>`;
    });
}

/*********************************
 * AUTO SYNC (NO REFRESH)
 *********************************/
window.addEventListener("storage", e => {
  if (e.key === "shiftRequests" || e.key === "approvedShifts") {
    loadPendingRequests();
    loadRequestHistory();
    loadApprovedShifts();
  }
});

/*********************************
 * AUTO LOGIN
 *********************************/
if (localStorage.getItem("loggedUser")) {
  showDashboard();
}
