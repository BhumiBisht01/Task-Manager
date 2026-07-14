/* ============================================================
   TASK MANAGER - script.js
   A simple, beginner-friendly task manager using vanilla JS.
   Tasks are saved in the browser's localStorage so they stay
   even after you refresh or close the page.
   ============================================================ */

// ---- 1. Grab references to the HTML elements we need ----
const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const taskList = document.getElementById("task-list");
const emptyMessage = document.getElementById("empty-message");
const taskCount = document.getElementById("task-count");
const filterButtons = document.querySelectorAll(".filter-btn");

// ---- 2. App state ----
// "tasks" is an array of objects like: { id, text, completed }
let tasks = loadTasks();
let currentFilter = "all"; // can be "all", "active", or "completed"

// ---- 3. Load tasks from localStorage (or start with an empty list) ----
function loadTasks() {
  const saved = localStorage.getItem("tasks");
  return saved ? JSON.parse(saved) : [];
}

// ---- 4. Save current tasks array to localStorage ----
function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

// ---- 5. Render (draw) the task list on the screen ----
function renderTasks() {
  // Clear whatever is currently shown
  taskList.innerHTML = "";

  // Work out which tasks to show based on the current filter
  const visibleTasks = tasks.filter((task) => {
    if (currentFilter === "active") return !task.completed;
    if (currentFilter === "completed") return task.completed;
    return true; // "all"
  });

  // Show/hide the "no tasks" message
  emptyMessage.classList.toggle("d-none", visibleTasks.length !== 0);

  // Build an <li> for every visible task
  visibleTasks.forEach((task) => {
    const li = document.createElement("li");
    li.className = `list-group-item task-item ${task.completed ? "completed" : ""}`;

    li.innerHTML = `
      <div class="task-left">
        <input
          type="checkbox"
          class="form-check-input toggle-checkbox"
          data-id="${task.id}"
          ${task.completed ? "checked" : ""}
        />
        <span class="task-text">${escapeHtml(task.text)}</span>
      </div>
      <div class="task-actions">
        <button class="btn btn-sm btn-outline-secondary edit-btn" data-id="${task.id}">Edit</button>
        <button class="btn btn-sm btn-outline-danger delete-btn" data-id="${task.id}">Delete</button>
      </div>
    `;

    taskList.appendChild(li);
  });

  // Update the "X task(s) remaining" counter (counts only incomplete tasks)
  const remaining = tasks.filter((task) => !task.completed).length;
  taskCount.textContent = remaining;
}

// ---- 6. Add a new task ----
function addTask(text) {
  const newTask = {
    id: Date.now(), // simple unique id based on timestamp
    text: text.trim(),
    completed: false,
  };
  tasks.push(newTask);
  saveTasks();
  renderTasks();
}

// ---- 7. Delete a task by id ----
function deleteTask(id) {
  tasks = tasks.filter((task) => task.id !== id);
  saveTasks();
  renderTasks();
}

// ---- 8. Toggle a task's completed state ----
function toggleTask(id) {
  tasks = tasks.map((task) =>
    task.id === id ? { ...task, completed: !task.completed } : task
  );
  saveTasks();
  renderTasks();
}

// ---- 9. Edit a task's text ----
function editTask(id) {
  const task = tasks.find((task) => task.id === id);
  if (!task) return;

  const newText = prompt("Edit your task:", task.text);

  // Only update if user typed something and didn't cancel
  if (newText !== null && newText.trim() !== "") {
    task.text = newText.trim();
    saveTasks();
    renderTasks();
  }
}

// ---- 10. Small helper to avoid HTML injection from task text ----
function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

// ---- 11. Handle the "Add Task" form submission ----
taskForm.addEventListener("submit", function (e) {
  e.preventDefault(); // stop the page from reloading
  const text = taskInput.value;

  if (text.trim() === "") return; // ignore empty input

  addTask(text);
  taskInput.value = ""; // clear the input box
  taskInput.focus();
});

// ---- 12. Handle clicks inside the task list (event delegation) ----
// Instead of adding a listener to every single button, we add ONE
// listener to the parent list and check what was clicked.
taskList.addEventListener("click", function (e) {
  const id = Number(e.target.dataset.id);

  if (e.target.classList.contains("delete-btn")) {
    deleteTask(id);
  } else if (e.target.classList.contains("edit-btn")) {
    editTask(id);
  } else if (e.target.classList.contains("toggle-checkbox")) {
    toggleTask(id);
  }
});

// ---- 13. Handle filter button clicks ----
filterButtons.forEach((btn) => {
  btn.addEventListener("click", function () {
    // Update which button looks "active"
    filterButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");

    // Update the current filter and re-render
    currentFilter = btn.dataset.filter;
    renderTasks();
  });
});

// ---- 14. Initial render when the page loads ----
renderTasks();