var STORAGE_KEY = "tasks";
var tasks = load();
var currentFilter = "all";

var list = document.getElementById("list");
var form = document.getElementById("form");
var input = document.getElementById("text");
var count = document.getElementById("count");
var progress = document.getElementById("progress");
var clearCompleted = document.getElementById("clear-completed");
var filters = document.querySelectorAll(".filter");

function load() {
  try {
    var storedTasks = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!Array.isArray(storedTasks)) return [];

    return storedTasks.filter(function (task) {
      return (
        task &&
        (typeof task.id === "number" || typeof task.id === "string") &&
        typeof task.text === "string" &&
        typeof task.done === "boolean"
      );
    });
  } catch (error) {
    return [];
  }
}

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    // The app remains usable in memory if browser storage is unavailable.
  }
}

function getVisibleTasks() {
  if (currentFilter === "active") {
    return tasks.filter(function (task) { return !task.done; });
  }
  if (currentFilter === "done") {
    return tasks.filter(function (task) { return task.done; });
  }
  return tasks;
}

function render() {
  list.innerHTML = "";
  var visibleTasks = getVisibleTasks();

  if (visibleTasks.length === 0) {
    var empty = document.createElement("li");
    empty.className = "empty-state";
    var message = document.createElement("p");

    if (tasks.length === 0) {
      message.textContent = "No tasks yet. Add one above.";
    } else if (currentFilter === "active") {
      message.textContent = "Nothing left to do.";
    } else {
      message.textContent = "No completed tasks yet.";
    }

    empty.append(message);
    list.append(empty);
  } else {
    visibleTasks.forEach(function (task) {
      var li = document.createElement("li");
      li.className = "task-item" + (task.done ? " done" : "");
      li.dataset.id = String(task.id);

      var toggle = document.createElement("button");
      toggle.className = "toggle";
      toggle.type = "button";
      toggle.dataset.action = "toggle";
      toggle.setAttribute(
        "aria-label",
        task.done ? "Mark task as active" : "Mark task as complete"
      );

      var text = document.createElement("span");
      text.className = "task-text";
      text.textContent = task.text;

      var deleteButton = document.createElement("button");
      deleteButton.className = "delete";
      deleteButton.type = "button";
      deleteButton.dataset.action = "delete";
      deleteButton.setAttribute("aria-label", "Delete task");
      deleteButton.textContent = "\u00d7";

      li.append(toggle, text, deleteButton);
      list.append(li);
    });
  }

  var remaining = tasks.filter(function (task) { return !task.done; }).length;
  var completed = tasks.length - remaining;
  var percent = tasks.length === 0 ? 0 : Math.round((completed / tasks.length) * 100);

  count.textContent = remaining + (remaining === 1 ? " task left" : " tasks left");
  progress.textContent = percent + "% complete";
  clearCompleted.disabled = completed === 0;
}

form.addEventListener("submit", function (event) {
  event.preventDefault();
  var text = input.value.trim();
  if (!text) return;

  tasks.unshift({
    id: Date.now(),
    text: text,
    done: false
  });

  input.value = "";
  save();
  render();
  input.focus();
});

list.addEventListener("click", function (event) {
  var action = event.target.dataset.action;
  if (!action) return;

  var item = event.target.closest(".task-item");
  if (!item) return;

  var id = item.dataset.id;
  if (action === "delete") {
    tasks = tasks.filter(function (task) { return String(task.id) !== id; });
  }
  if (action === "toggle") {
    tasks.forEach(function (task) {
      if (String(task.id) === id) task.done = !task.done;
    });
  }

  save();
  render();
});

filters.forEach(function (filterButton) {
  filterButton.addEventListener("click", function () {
    currentFilter = filterButton.dataset.filter;
    filters.forEach(function (button) { button.classList.remove("is-active"); });
    filterButton.classList.add("is-active");
    render();
  });
});

clearCompleted.addEventListener("click", function () {
  tasks = tasks.filter(function (task) { return !task.done; });
  save();
  render();
});

render();
