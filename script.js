// Global user state
let currentUser = null;
let allTasks = [];

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function formatDateShort(dateStr) {
  if (!dateStr) return "-";
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString(undefined, {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function isSameDate(a, b) {
  const da = new Date(a);
  const db = new Date(b);
  return (
    da.getFullYear() === db.getFullYear() &&
    da.getMonth() === db.getMonth() &&
    da.getDate() === db.getDate()
  );
}

// ---------- Auth / UI references ----------
const authContainer = document.getElementById("auth-container");
const appContainer = document.getElementById("app-container");

// Auth tabs
const authTabs = document.querySelectorAll(".auth-tab");
const loginForm = document.getElementById("login-form");
const registerForm = document.getElementById("register-form");
const loginError = document.getElementById("login-error");
const registerError = document.getElementById("register-error");

// Auth inputs
const loginEmailInput = document.getElementById("login-email");
const loginPasswordInput = document.getElementById("login-password");
const registerNameInput = document.getElementById("register-name");
const registerEmailInput = document.getElementById("register-email");
const registerPasswordInput = document.getElementById("register-password");

// Main app refs
const greetingText = document.getElementById("greeting-text");
const todayText = document.getElementById("today-text");
const currentTimeSpan = document.getElementById("current-time");

// Cards
const cardTotalTasks = document.getElementById("card-total-tasks");
const cardCompletedTasks = document.getElementById("card-completed-tasks");
const cardPendingTasks = document.getElementById("card-pending-tasks");
const cardUpcomingTasks = document.getElementById("card-upcoming-tasks");

// Dashboard today list
const todayTaskList = document.getElementById("today-task-list");

// Task view
const taskForm = document.getElementById("task-form");
const taskIdInput = document.getElementById("task-id");
const taskTitleInput = document.getElementById("task-title");
const taskDescInput = document.getElementById("task-desc");
const taskDueDateInput = document.getElementById("task-due-date");
const taskPriorityInput = document.getElementById("task-priority");
const taskSubmitBtn = document.getElementById("task-submit-btn");
const taskCancelEditBtn = document.getElementById("task-cancel-edit-btn");
const taskFormTitle = document.getElementById("task-form-title");

const filterStatusSelect = document.getElementById("filter-status");
const filterSortSelect = document.getElementById("filter-sort");
const taskListEl = document.getElementById("task-list");

// Profile
const profileNameSpan = document.getElementById("profile-name");
const profileEmailSpan = document.getElementById("profile-email");
const profileForm = document.getElementById("profile-form");
const profileNameInput = document.getElementById("profile-name-input");
const profileMessage = document.getElementById("profile-message");

// Navigation
const navButtons = document.querySelectorAll(".nav-item[data-view]");
const views = document.querySelectorAll(".view");
const logoutBtn = document.getElementById("logout-btn");

// ---------- Auth tab switching ----------
authTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    authTabs.forEach((t) => t.classList.remove("active"));
    tab.classList.add("active");
    const tabName = tab.dataset.tab;
    if (tabName === "login") {
      loginForm.classList.add("active");
      registerForm.classList.remove("active");
      loginError.textContent = "";
    } else {
      registerForm.classList.add("active");
      loginForm.classList.remove("active");
      registerError.textContent = "";
    }
  });
});

// Links inside helper text (login/register)
document.querySelectorAll(".link-like").forEach((el) => {
  el.addEventListener("click", () => {
    const toOpen = el.dataset.open;
    const tabToClick = document.querySelector(`.auth-tab[data-tab="${toOpen}"]`);
    if (tabToClick) tabToClick.click();
  });
});

// ---------- Register ----------
registerForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  registerError.textContent = "";

  const name = registerNameInput.value.trim();
  const email = registerEmailInput.value.trim().toLowerCase();
  const password = registerPasswordInput.value;

  if (!name || !email || !password) {
    registerError.textContent = "Please fill all fields.";
    return;
  }

  if (password.length < 6) {
    registerError.textContent = "Password must be at least 6 characters.";
    return;
  }

  try {
    const data = await AuthAPI.register(name, email, password);
    currentUser = data.user;
    switchToApp();
  } catch (error) {
    registerError.textContent = error.message;
  }
});

// ---------- Login ----------
loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  loginError.textContent = "";

  const email = loginEmailInput.value.trim().toLowerCase();
  const password = loginPasswordInput.value;

  try {
    const data = await AuthAPI.login(email, password);
    currentUser = data.user;
    switchToApp();
  } catch (error) {
    loginError.textContent = error.message;
  }
});

// ---------- Logout ----------
logoutBtn.addEventListener("click", () => {
  AuthAPI.logout();
  currentUser = null;
  allTasks = [];
  authContainer.classList.remove("hidden");
  appContainer.classList.add("hidden");
});

// ---------- Switch to app after login ----------
function switchToApp() {
  authContainer.classList.add("hidden");
  appContainer.classList.remove("hidden");
  initAppForCurrentUser();
}

// ---------- Initialize app for logged in user ----------
async function initAppForCurrentUser() {
  if (!currentUser) return;

  // Greeting
  const hour = new Date().getHours();
  let greet = "Hello";
  if (hour < 12) greet = "Good morning";
  else if (hour < 18) greet = "Good afternoon";
  else greet = "Good evening";
  greetingText.textContent = `${greet}, ${currentUser.name.split(" ")[0]} 👋`;

  const today = new Date();
  todayText.textContent = today.toLocaleDateString(undefined, {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  // Set profile info
  profileNameSpan.textContent = currentUser.name;
  profileEmailSpan.textContent = currentUser.email;
  profileNameInput.value = currentUser.name;
  profileMessage.textContent = "";

  // Load tasks from MongoDB
  try {
    allTasks = await TaskAPI.getAll();
  } catch (error) {
    console.error('Error loading tasks:', error);
    allTasks = [];
  }

  // Load tasks and render everything
  refreshAllViews();
}

// ---------- Clock ----------
function updateClock() {
  const now = new Date();
  currentTimeSpan.textContent = now.toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}
setInterval(updateClock, 1000);
updateClock();

// ---------- Navigation between views ----------
navButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    navButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");

    const viewId = btn.dataset.view;
    views.forEach((v) => v.classList.remove("active"));
    document.getElementById(viewId).classList.add("active");
  });
});

// ---------- Task form submit (Add / Edit) ----------
taskForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!currentUser) return;

  const id = taskIdInput.value || null;
  const title = taskTitleInput.value.trim();
  const desc = taskDescInput.value.trim();
  const dueDate = taskDueDateInput.value;
  const priority = taskPriorityInput.value;

  if (!title || !dueDate) {
    alert("Please provide both title and due date.");
    return;
  }

  try {
    const taskData = {
      title,
      description: desc,
      dueDate,
      priority
    };

    if (id) {
      // Edit existing
      await TaskAPI.update(id, taskData);
    } else {
      // New task
      await TaskAPI.create(taskData);
    }

    // Reload tasks
    allTasks = await TaskAPI.getAll();
    clearTaskForm();
    refreshAllViews();
  } catch (error) {
    alert('Error saving task: ' + error.message);
  }
});

// Cancel edit
taskCancelEditBtn.addEventListener("click", () => {
  clearTaskForm();
});

function clearTaskForm() {
  taskIdInput.value = "";
  taskTitleInput.value = "";
  taskDescInput.value = "";
  taskDueDateInput.value = "";
  taskPriorityInput.value = "Medium";
  taskFormTitle.textContent = "Add New Task";
  taskSubmitBtn.textContent = "Add Task";
  taskCancelEditBtn.classList.add("hidden");
}

// ---------- Filters ----------
filterStatusSelect.addEventListener("change", refreshTasksView);
filterSortSelect.addEventListener("change", refreshTasksView);

// ---------- Profile update ----------
profileForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!currentUser) return;

  const newName = profileNameInput.value.trim();
  if (!newName) {
    profileMessage.textContent = "Name cannot be empty.";
    profileMessage.classList.remove("success-text");
    profileMessage.classList.add("error-text");
    return;
  }

  try {
    const updatedUser = await AuthAPI.updateProfile(newName);
    currentUser = updatedUser;
    
    profileMessage.textContent = "Profile updated successfully.";
    profileMessage.classList.remove("error-text");
    profileMessage.classList.add("success-text");

    // Update greeting + profile labels
    initAppForCurrentUser();
  } catch (error) {
    profileMessage.textContent = error.message;
    profileMessage.classList.remove("success-text");
    profileMessage.classList.add("error-text");
  }
});

// ---------- Rendering ----------

function refreshAllViews() {
  refreshDashboard();
  refreshTasksView();
}

function refreshDashboard() {
  if (!currentUser) return;

  const total = allTasks.length;
  const completed = allTasks.filter((t) => t.status === "completed").length;
  const pending = total - completed;

  const now = new Date();
  const sevenDaysAhead = new Date();
  sevenDaysAhead.setDate(now.getDate() + 7);

  const upcoming = allTasks.filter((t) => {
    const d = new Date(t.dueDate);
    return d >= now && d <= sevenDaysAhead;
  }).length;

  cardTotalTasks.textContent = total;
  cardCompletedTasks.textContent = completed;
  cardPendingTasks.textContent = pending;
  cardUpcomingTasks.textContent = upcoming;

  // Today's tasks
  const todayStr = new Date().toISOString().slice(0, 10); // yyyy-mm-dd
  const todayTasks = allTasks.filter((t) => t.dueDate === todayStr);

  if (!todayTasks.length) {
    todayTaskList.classList.add("empty-state");
    todayTaskList.innerHTML =
      "<li>No tasks for today. Enjoy your free time or add a new task! 🎉</li>";
  } else {
    todayTaskList.classList.remove("empty-state");
    todayTaskList.innerHTML = "";
    todayTasks.forEach((task) => {
      const li = document.createElement("li");
      li.className = "task-item" + (task.status === "completed" ? " completed" : "");
      li.innerHTML = buildTaskItemInnerHTML(task);
      attachTaskItemButtons(li, task._id);
      todayTaskList.appendChild(li);
    });
  }
}

function refreshTasksView() {
  if (!currentUser) return;

  let tasks = [...allTasks];

  // Filter
  const statusFilter = filterStatusSelect.value;
  if (statusFilter === "pending") {
    tasks = tasks.filter((t) => t.status === "pending");
  } else if (statusFilter === "completed") {
    tasks = tasks.filter((t) => t.status === "completed");
  }

  // Sort
  const sortMode = filterSortSelect.value;
  if (sortMode === "dueDateAsc") {
    tasks.sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
  } else if (sortMode === "dueDateDesc") {
    tasks.sort((a, b) => new Date(b.dueDate) - new Date(a.dueDate));
  } else if (sortMode === "priorityHigh") {
    const weight = { High: 3, Medium: 2, Low: 1 };
    tasks.sort((a, b) => weight[b.priority] - weight[a.priority]);
  }

  if (!tasks.length) {
    taskListEl.classList.add("empty-state");
    taskListEl.innerHTML = "<li>No tasks yet. Add your first study task! ✏️</li>";
  } else {
    taskListEl.classList.remove("empty-state");
    taskListEl.innerHTML = "";
    tasks.forEach((task) => {
      const li = document.createElement("li");
      li.className = "task-item" + (task.status === "completed" ? " completed" : "");
      li.innerHTML = buildTaskItemInnerHTML(task);
      attachTaskItemButtons(li, task._id);
      taskListEl.appendChild(li);
    });
  }
}

function buildTaskItemInnerHTML(task) {
  const dueShort = formatDateShort(task.dueDate);
  const createdShort = formatDateShort(task.createdAt?.slice(0, 10) || "");

  return `
    <div class="task-main">
      <div class="task-title-row">
        <h4>${task.title}</h4>
        <span class="task-chip priority-${task.priority}">${task.priority}</span>
        <span class="task-chip">${task.status === "completed" ? "Done" : "Pending"}</span>
      </div>
      ${
        task.description
          ? `<p class="task-desc">${task.description}</p>`
          : ""
      }
      <p class="task-meta">📅 Due: ${dueShort} &nbsp;&nbsp; • &nbsp; Created: ${createdShort}</p>
    </div>
    <div class="task-actions">
      <button class="btn-complete">${task.status === "completed" ? "Mark Pending" : "Mark Done"}</button>
      <button class="btn-edit">Edit</button>
      <button class="btn-delete">Delete</button>
    </div>
  `;
}

function attachTaskItemButtons(taskItemEl, taskId) {
  if (!currentUser) return;

  const completeBtn = taskItemEl.querySelector(".btn-complete");
  const editBtn = taskItemEl.querySelector(".btn-edit");
  const deleteBtn = taskItemEl.querySelector(".btn-delete");

  completeBtn.addEventListener("click", async () => {
    try {
      const task = allTasks.find((t) => t._id === taskId);
      if (!task) return;

      const newStatus = task.status === "completed" ? "pending" : "completed";
      await TaskAPI.update(taskId, { ...task, status: newStatus });
      
      allTasks = await TaskAPI.getAll();
      refreshAllViews();
    } catch (error) {
      alert('Error updating task: ' + error.message);
    }
  });

  editBtn.addEventListener("click", () => {
    const task = allTasks.find((t) => t._id === taskId);
    if (!task) return;
    
    taskIdInput.value = task._id;
    taskTitleInput.value = task.title;
    taskDescInput.value = task.description || "";
    taskDueDateInput.value = task.dueDate;
    taskPriorityInput.value = task.priority;
    taskFormTitle.textContent = "Edit Task";
    taskSubmitBtn.textContent = "Update Task";
    taskCancelEditBtn.classList.remove("hidden");

    // Scroll to top of form for mobile users
    taskForm.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  deleteBtn.addEventListener("click", async () => {
    if (!confirm("Are you sure you want to delete this task?")) return;
    
    try {
      await TaskAPI.delete(taskId);
      allTasks = await TaskAPI.getAll();
      refreshAllViews();
    } catch (error) {
      alert('Error deleting task: ' + error.message);
    }
  });
}

// ---------- Auto-login if session exists ----------
window.addEventListener("DOMContentLoaded", async () => {
  if (AuthAPI.isAuthenticated()) {
    try {
      currentUser = await AuthAPI.getCurrentUser();
      switchToApp();
    } catch (error) {
      console.error('Auto-login failed:', error);
      AuthAPI.logout();
    }
  }
});
