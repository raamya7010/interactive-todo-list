"use strict";

/* =========================================================
   Taskly - Interactive To-Do List
   Vanilla JavaScript: DOM manipulation, event listeners,
   and localStorage. No libraries or frameworks.
   ========================================================= */

/* ---------- 1. State (the single source of truth) ---------- */
// Every task is an object: { id: 1, text: "Buy milk", done: false }
const STORAGE_KEY = "tasks";
let tasks = loadTasks();       // all tasks live in this one array
let currentFilter = "all";     // "all" | "active" | "done"
let lastAddedId = null;        // lets the newest task fade in once

/* ---------- 2. DOM references ---------- */
const form = document.getElementById("task-form");
const input = document.getElementById("task-input");
const formError = document.getElementById("form-error");
const list = document.getElementById("task-list");
const emptyState = document.getElementById("empty-state");
const countText = document.getElementById("count");
const filterGroup = document.getElementById("filters");
const clearButton = document.getElementById("clear-completed");
const storageStatus = document.getElementById("storage-status");
const todayText = document.getElementById("today");
const percentText = document.getElementById("percent");
const progressBar = document.getElementById("progress");
const progressFill = document.getElementById("progress-fill");
const statTotal = document.getElementById("stat-total");
const statActive = document.getElementById("stat-active");
const statDone = document.getElementById("stat-done");

/* ---------- 3. Saving and loading (localStorage) ---------- */

// Read tasks from localStorage. Never crashes: bad data gives an empty list.
function loadTasks() {
  try {
    const savedText = localStorage.getItem(STORAGE_KEY); // text or null
    const saved = JSON.parse(savedText);                 // text -> JavaScript value
    if (!Array.isArray(saved)) {
      return [];                                         // null, object, number... not a list
    }
    return saved.filter(isValidTask);                    // drop broken items
  } catch (error) {
    return [];                                           // invalid JSON or storage blocked
  }
}

// Check that one saved item really looks like a task.
function isValidTask(item) {
  return item !== null &&
    typeof item === "object" &&
    typeof item.id === "number" &&
    typeof item.text === "string" &&
    item.text.trim() !== "" &&
    typeof item.done === "boolean";
}

// Write the tasks array to localStorage as text.
function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks)); // array -> text
    storageStatus.textContent = "Saved automatically in this browser.";
    storageStatus.classList.remove("is-warning");
  } catch (error) {
    storageStatus.textContent = "Could not save. Your changes will be lost when you close this tab.";
    storageStatus.classList.add("is-warning");
  }
}

/* ---------- 4. Helpers ---------- */

// Next unique id: one more than the biggest id we have.
function getNextId() {
  let biggest = 0;
  tasks.forEach(function (task) {
    if (task.id > biggest) {
      biggest = task.id;
    }
  });
  return biggest + 1;
}

// Which tasks should be on screen for the selected filter?
function getVisibleTasks() {
  if (currentFilter === "active") {
    return tasks.filter(function (task) { return !task.done; });
  }
  if (currentFilter === "done") {
    return tasks.filter(function (task) { return task.done; });
  }
  return tasks;
}

// Message shown when the visible list is empty.
function getEmptyMessage() {
  if (tasks.length === 0) {
    return "No tasks yet. Type one above and press Enter.";
  }
  if (currentFilter === "active") {
    return "Nothing left to do. Everything is done.";
  }
  return "No completed tasks yet. Tick a task to see it here.";
}

/* ---------- 5. Building the page from the array ---------- */

// Small trash icon built with DOM methods (no innerHTML).
function createTrashIcon() {
  const svgNamespace = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNamespace, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("class", "icon");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  const path = document.createElementNS(svgNamespace, "path");
  path.setAttribute("d", "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6");
  svg.append(path);
  return svg;
}

// Create the <li> for one task.
function createTaskItem(task) {
  const item = document.createElement("li");
  item.className = "task";
  item.dataset.id = task.id;                 // remember which task this row is
  if (task.done) {
    item.classList.add("is-done");
  }
  if (task.id === lastAddedId) {
    item.classList.add("is-new");
  }

  const toggleButton = document.createElement("button");
  toggleButton.type = "button";
  toggleButton.className = "check";
  toggleButton.dataset.action = "toggle";
  toggleButton.setAttribute("role", "checkbox");
  toggleButton.setAttribute("aria-checked", String(task.done));
  toggleButton.setAttribute("aria-label", "Mark as done: " + task.text);

  const label = document.createElement("span");
  label.className = "task-text";
  label.textContent = task.text;             // textContent is safe: it never runs HTML

  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.className = "delete";
  deleteButton.dataset.action = "delete";
  deleteButton.setAttribute("aria-label", "Delete task: " + task.text);
  deleteButton.append(createTrashIcon());

  item.append(toggleButton, label, deleteButton);
  return item;
}

// Redraw everything from the tasks array. Called after every change.
function render() {
  const visibleTasks = getVisibleTasks();

  // Rebuild the list from scratch
  list.replaceChildren();
  visibleTasks.forEach(function (task) {
    list.append(createTaskItem(task));
  });
  lastAddedId = null;

  // Empty message
  emptyState.hidden = visibleTasks.length > 0;
  emptyState.textContent = getEmptyMessage();

  // Numbers
  const total = tasks.length;
  const doneCount = tasks.filter(function (task) { return task.done; }).length;
  const activeCount = total - doneCount;
  const percent = total === 0 ? 0 : Math.round((doneCount / total) * 100);

  countText.textContent = activeCount + (activeCount === 1 ? " task left" : " tasks left");
  statTotal.textContent = total;
  statActive.textContent = activeCount;
  statDone.textContent = doneCount;
  percentText.textContent = percent + "%";
  progressFill.style.width = percent + "%";
  progressBar.setAttribute("aria-valuenow", String(percent));

  // Filter buttons: mark the selected one
  filterGroup.querySelectorAll("button").forEach(function (button) {
    button.setAttribute("aria-pressed", String(button.dataset.filter === currentFilter));
  });

  // Clear completed only makes sense if something is done
  clearButton.disabled = doneCount === 0;
}

/* ---------- 6. Event listeners ---------- */

// Add a task. A form's submit event fires for BOTH the Add button click
// and the Enter key while typing in the input.
form.addEventListener("submit", function (event) {
  event.preventDefault();                    // stop the page from reloading

  const text = input.value.trim();           // remove spaces at both ends
  if (text === "") {                         // reject empty or spaces-only tasks
    formError.textContent = "Type a task before adding it.";
    formError.hidden = false;
    input.classList.add("is-invalid");
    input.focus();
    return;
  }

  formError.hidden = true;
  input.classList.remove("is-invalid");

  const newTask = { id: getNextId(), text: text, done: false };
  tasks.push(newTask);
  lastAddedId = newTask.id;
  if (currentFilter === "done") {
    currentFilter = "all";                   // otherwise the new task would be hidden
  }

  input.value = "";
  input.focus();
  saveTasks();
  render();
});

// Hide the error as soon as the person starts typing again.
input.addEventListener("input", function () {
  formError.hidden = true;
  input.classList.remove("is-invalid");
});

// Event delegation: ONE click listener on the <ul> handles every
// Done and Delete button, even for tasks added later.
list.addEventListener("click", function (event) {
  const button = event.target.closest("button[data-action]");
  if (button === null) {
    return;                                  // click was not on a task button
  }

  const id = Number(button.closest("li").dataset.id);

  if (button.dataset.action === "delete") {
    tasks = tasks.filter(function (task) { return task.id !== id; });
  }
  if (button.dataset.action === "toggle") {
    tasks.forEach(function (task) {
      if (task.id === id) {
        task.done = !task.done;              // flip true <-> false
      }
    });
  }

  saveTasks();
  render();
});

// Filters: one click listener on the group of three buttons.
filterGroup.addEventListener("click", function (event) {
  const button = event.target.closest("button[data-filter]");
  if (button === null) {
    return;
  }
  currentFilter = button.dataset.filter;
  render();
});

// Clear completed: keep only the tasks that are not done.
clearButton.addEventListener("click", function () {
  tasks = tasks.filter(function (task) { return !task.done; });
  saveTasks();
  render();
});

/* ---------- 7. Start up ---------- */
const now = new Date();
todayText.dateTime = now.toISOString().slice(0, 10);
todayText.textContent = now.toLocaleDateString("en-IN", {
  weekday: "long", day: "numeric", month: "long"
});
render();
