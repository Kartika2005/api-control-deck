const API_BASE_URL = "http://localhost:5050/api/v1";

const messageBox = document.getElementById("message");
const authCard = document.getElementById("auth-card");
const dashboardCard = document.getElementById("dashboard-card");
const userMeta = document.getElementById("user-meta");
const tasksContainer = document.getElementById("tasks-container");

const registerForm = document.getElementById("register-form");
const loginForm = document.getElementById("login-form");
const taskForm = document.getElementById("task-form");

const logoutBtn = document.getElementById("logout-btn");
const adminCheckBtn = document.getElementById("admin-check-btn");

const tabs = document.querySelectorAll(".tab");

const authState = {
  token: localStorage.getItem("token"),
  user: JSON.parse(localStorage.getItem("user") || "null")
};

const showMessage = (message, isError = false) => {
  messageBox.textContent = message;
  messageBox.classList.toggle("error", isError);
};

const setAuth = (token, user) => {
  authState.token = token;
  authState.user = user;
  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(user));
  renderAuthState();
};

const clearAuth = () => {
  authState.token = null;
  authState.user = null;
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  renderAuthState();
};

const apiFetch = async (path, options = {}) => {
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {})
  };

  if (authState.token) {
    headers.Authorization = `Bearer ${authState.token}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers
  });

  const payload = await response.json();

  if (!response.ok) {
    throw new Error(payload.message || "Request failed");
  }

  return payload;
};

const renderTasks = (tasks) => {
  tasksContainer.innerHTML = "";

  if (!tasks.length) {
    tasksContainer.innerHTML = "<p>No tasks yet.</p>";
    return;
  }

  tasks.forEach((task) => {
    const taskEl = document.createElement("article");
    taskEl.className = "task";

    taskEl.innerHTML = `
      <p><strong>${task.title}</strong></p>
      <p>${task.description || "No description"}</p>
      <p>Status: ${task.status}</p>
      <div class="task-actions">
        <button data-action="cycle" data-id="${task._id}">Cycle Status</button>
        <button data-action="delete" data-id="${task._id}" class="secondary">Delete</button>
      </div>
    `;

    tasksContainer.appendChild(taskEl);
  });
};

const fetchTasks = async () => {
  try {
    const result = await apiFetch("/tasks");
    renderTasks(result.data || []);
  } catch (error) {
    showMessage(error.message, true);
  }
};

const renderAuthState = () => {
  const isLoggedIn = Boolean(authState.token && authState.user);

  authCard.classList.toggle("hidden", isLoggedIn);
  dashboardCard.classList.toggle("hidden", !isLoggedIn);

  if (isLoggedIn) {
    userMeta.textContent = `${authState.user.name} (${authState.user.email}) - role: ${authState.user.role}`;
    fetchTasks();
    showMessage("Authenticated successfully.");
  } else {
    userMeta.textContent = "";
    tasksContainer.innerHTML = "";
    showMessage("Please register or login.");
  }
};

tabs.forEach((tabButton) => {
  tabButton.addEventListener("click", () => {
    tabs.forEach((tab) => tab.classList.remove("active"));
    tabButton.classList.add("active");

    const target = tabButton.dataset.tab;
    registerForm.classList.toggle("visible", target === "register");
    loginForm.classList.toggle("visible", target === "login");
  });
});

registerForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const formData = new FormData(registerForm);

  try {
    const result = await apiFetch("/auth/register", {
      method: "POST",
      body: JSON.stringify(Object.fromEntries(formData.entries()))
    });

    setAuth(result.data.token, result.data.user);
    registerForm.reset();
    showMessage(result.message);
  } catch (error) {
    showMessage(error.message, true);
  }
});

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const formData = new FormData(loginForm);

  try {
    const result = await apiFetch("/auth/login", {
      method: "POST",
      body: JSON.stringify(Object.fromEntries(formData.entries()))
    });

    setAuth(result.data.token, result.data.user);
    loginForm.reset();
    showMessage(result.message);
  } catch (error) {
    showMessage(error.message, true);
  }
});

taskForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const formData = new FormData(taskForm);

  try {
    const result = await apiFetch("/tasks", {
      method: "POST",
      body: JSON.stringify(Object.fromEntries(formData.entries()))
    });

    taskForm.reset();
    await fetchTasks();
    showMessage(result.message);
  } catch (error) {
    showMessage(error.message, true);
  }
});

tasksContainer.addEventListener("click", async (event) => {
  const button = event.target.closest("button");
  if (!button) return;

  const action = button.dataset.action;
  const taskId = button.dataset.id;

  try {
    if (action === "delete") {
      const result = await apiFetch(`/tasks/${taskId}`, { method: "DELETE" });
      showMessage(result.message);
      await fetchTasks();
      return;
    }

    if (action === "cycle") {
      const card = button.closest(".task");
      const statusLine = card.querySelectorAll("p")[2].textContent;
      const currentStatus = statusLine.replace("Status: ", "").trim();
      const nextMap = {
        todo: "in_progress",
        in_progress: "done",
        done: "todo"
      };

      const result = await apiFetch(`/tasks/${taskId}`, {
        method: "PUT",
        body: JSON.stringify({ status: nextMap[currentStatus] })
      });

      showMessage(result.message);
      await fetchTasks();
    }
  } catch (error) {
    showMessage(error.message, true);
  }
});

adminCheckBtn.addEventListener("click", async () => {
  try {
    const result = await apiFetch("/auth/admin-panel");
    showMessage(result.message);
  } catch (error) {
    showMessage(error.message, true);
  }
});

logoutBtn.addEventListener("click", () => {
  clearAuth();
  showMessage("Logged out.");
});

renderAuthState();
