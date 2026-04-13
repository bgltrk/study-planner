let tasks = [];

window.onload = function () {
  const savedTasks = localStorage.getItem("studyPlannerTasks");
  if (savedTasks) {
    tasks = JSON.parse(savedTasks);
  }
  toggleDateInput();
  renderTasks();
};

function saveTasks() {
  localStorage.setItem("studyPlannerTasks", JSON.stringify(tasks));
}

function toggleDateInput() {
  const dateTypeInput = document.getElementById("dateTypeInput");
  const dateInput = document.getElementById("dateInput");

  if (dateTypeInput.value === "No Date") {
    dateInput.style.display = "none";
    dateInput.value = "";
  } else {
    dateInput.style.display = "inline-block";
  }
}

function addTask() {
  const sectionInput = document.getElementById("sectionInput");
  const taskInput = document.getElementById("taskInput");
  const priorityInput = document.getElementById("priorityInput");
  const dateTypeInput = document.getElementById("dateTypeInput");
  const dateInput = document.getElementById("dateInput");

  const section = sectionInput.value.trim();
  const text = taskInput.value.trim();
  const priority = priorityInput.value;
  const dateType = dateTypeInput.value;
  const date = dateInput.value;

  if (section === "") {
    alert("Please enter a section name.");
    return;
  }

  if (text === "") {
    alert("Please enter a task.");
    return;
  }

  if (dateType !== "No Date" && date === "") {
    alert("Please select a date.");
    return;
  }

  const task = {
    id: Date.now(),
    section: section,
    text: text,
    priority: priority,
    completed: false,
    dateType: dateType,
    date: date
  };

  tasks.push(task);
  saveTasks();
  renderTasks();

  sectionInput.value = "";
  taskInput.value = "";
  priorityInput.value = "Low";
  dateTypeInput.value = "No Date";
  dateInput.value = "";
  toggleDateInput();
}

function renderTasks() {
  const sectionList = document.getElementById("sectionList");
  sectionList.innerHTML = "";

  if (tasks.length === 0) {
    sectionList.innerHTML = `<div class="empty-message">No tasks yet.</div>`;
    updateStats();
    return;
  }

  const groupedTasks = {};

  for (let task of tasks) {
    if (!groupedTasks[task.section]) {
      groupedTasks[task.section] = [];
    }
    groupedTasks[task.section].push(task);
  }

  for (let sectionName in groupedTasks) {
    const sectionDiv = document.createElement("div");
    sectionDiv.className = "section";

    const sectionTasks = groupedTasks[sectionName];

    let sectionHTML = `
      <div class="section-header">
        <div>
          <div class="section-title">${sectionName}</div>
          <div class="section-count">${sectionTasks.length} task(s)</div>
        </div>
        <button class="section-delete-btn" onclick="deleteSection('${escapeQuotes(sectionName)}')">Delete Section</button>
      </div>
    `;

    for (let task of sectionTasks) {
      const priorityClass = task.priority.toLowerCase();
      const completedClass = task.completed ? "completed" : "";
      const dateInfo =
        task.dateType === "No Date"
          ? "No Date"
          : `${task.dateType}: ${task.date}`;

      sectionHTML += `
        <div class="task-item ${priorityClass} ${completedClass}">
          <div class="task-top">
            <div class="task-text">${task.text}</div>
            <div class="priority-badge ${priorityClass}">
              ${task.priority}
            </div>
          </div>

          <div class="task-bottom">
            <div class="task-meta">
              ${dateInfo}
            </div>

            <div class="task-buttons">
              <button class="complete-btn" onclick="toggleComplete(${task.id})">
                ${task.completed ? "Undo" : "Complete"}
              </button>
              <button class="edit-btn" onclick="editTask(${task.id})">Edit</button>
              <button class="delete-btn" onclick="deleteTask(${task.id})">Delete</button>
            </div>
          </div>
        </div>
      `;
    }

    sectionDiv.innerHTML = sectionHTML;
    sectionList.appendChild(sectionDiv);
  }

  updateStats();
}

function toggleComplete(id) {
  for (let task of tasks) {
    if (task.id === id) {
      task.completed = !task.completed;
      break;
    }
  }

  saveTasks();
  renderTasks();
}

function deleteTask(id) {
  tasks = tasks.filter(task => task.id !== id);
  saveTasks();
  renderTasks();
}

function deleteSection(sectionName) {
  const confirmDelete = confirm(`Delete the entire "${sectionName}" section?`);
  if (!confirmDelete) return;

  tasks = tasks.filter(task => task.section !== sectionName);
  saveTasks();
  renderTasks();
}

function editTask(id) {
  const task = tasks.find(task => task.id === id);
  if (!task) return;

  const newSection = prompt("Edit section:", task.section);
  if (newSection === null) return;

  const trimmedSection = newSection.trim();
  if (trimmedSection === "") {
    alert("Section cannot be empty.");
    return;
  }

  const newText = prompt("Edit task:", task.text);
  if (newText === null) return;

  const trimmedText = newText.trim();
  if (trimmedText === "") {
    alert("Task cannot be empty.");
    return;
  }

  const newPriority = prompt("Edit priority (Low, Medium, High):", task.priority);
  if (newPriority === null) return;

  const formattedPriority =
    newPriority.charAt(0).toUpperCase() + newPriority.slice(1).toLowerCase();

  if (
    formattedPriority !== "Low" &&
    formattedPriority !== "Medium" &&
    formattedPriority !== "High"
  ) {
    alert("Priority must be Low, Medium, or High.");
    return;
  }

  const newDateType = prompt(
    "Edit date type (No Date, Specific Day, Deadline):",
    task.dateType
  );
  if (newDateType === null) return;

  const formattedDateType = newDateType.trim();

  if (
    formattedDateType !== "No Date" &&
    formattedDateType !== "Specific Day" &&
    formattedDateType !== "Deadline"
  ) {
    alert("Date type must be No Date, Specific Day, or Deadline.");
    return;
  }

  let newDate = "";
  if (formattedDateType !== "No Date") {
    newDate = prompt("Edit date (YYYY-MM-DD):", task.date || "");
    if (newDate === null) return;

    if (newDate.trim() === "") {
      alert("Date cannot be empty.");
      return;
    }
  }

  task.section = trimmedSection;
  task.text = trimmedText;
  task.priority = formattedPriority;
  task.dateType = formattedDateType;
  task.date = newDate;

  saveTasks();
  renderTasks();
}

function updateStats() {
  const total = tasks.length;
  const completed = tasks.filter(task => task.completed).length;
  const pending = total - completed;
  const sections = [...new Set(tasks.map(task => task.section))].length;

  document.getElementById("totalTasks").textContent = `Total: ${total}`;
  document.getElementById("completedTasks").textContent = `Completed: ${completed}`;
  document.getElementById("pendingTasks").textContent = `Pending: ${pending}`;
  document.getElementById("totalSections").textContent = `Sections: ${sections}`;
}

function escapeQuotes(str) {
  return str.replace(/'/g, "\\'");
}