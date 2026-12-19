// ========================================
// Firebase imports
// ========================================

// Shared Firestore database connection
import { db } from "./firebase.js";

// Firestore helpers for reading collections (same SDK version as firebase.js)
import {
    collection,
    getDocs
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";


// ========================================
// App state and DOM references
// ========================================

// Store lists loaded from Firestore
let lists = [];

// Track the currently selected list index
let selectedList = 0;

// Find the dashboard elements in index.html
const navigation = document.getElementById("list-navigation");
const taskList = document.getElementById("task-list");
const listTitle = document.getElementById("list-title");
const taskCount = document.getElementById("task-count");
const addTaskButton = document.getElementById("add-task-button");
const newListButton = document.getElementById("new-list-button");
const profileButton = document.getElementById("profile-button");


// ========================================
// Load dashboard data from Firestore
// ========================================

async function loadDashboard() {

    // Show a loading message while data is retrieved
    listTitle.textContent = "Tasks";
    taskCount.textContent = "Loading lists...";
    taskList.hidden = true;
    addTaskButton.disabled = true;

    try {

        // Retrieve all documents from the "lists" collection
        const listSnapshot = await getDocs(collection(db, "lists"));

        // Retrieve all documents from the "tasks" collection
        const taskSnapshot = await getDocs(collection(db, "tasks"));

        // Turn Firestore list documents into plain objects
        const listRows = listSnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));

        // Turn Firestore task documents into plain objects
        const taskRows = taskSnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));

        // Group tasks under their matching list using `listId` and `isDone`
        lists = listRows.map(list => ({
            id: list.id,
            name: list.name || "Untitled list",
            tasks: taskRows
                .filter(task => task.listId === list.id)
                .map(task => ({
                    id: task.id,
                    title: task.title || "Untitled task",
                    completed: Boolean(task.isDone)
                }))
        }));

        // Handle the empty state when there are no lists yet
        if (lists.length === 0) {
            navigation.replaceChildren();
            taskList.replaceChildren();
            taskList.hidden = true;
            listTitle.textContent = "No lists yet";
            taskCount.textContent = "Click + New List to create your first list.";
            addTaskButton.disabled = true;
            return;
        }

        // Select the first list and show the dashboard
        selectedList = 0;
        addTaskButton.disabled = false;
        renderLists();
        renderTasks();

    } catch (error) {

        // Show a friendly message if loading fails
        taskList.replaceChildren();
        taskList.hidden = true;
        listTitle.textContent = "Tasks";
        taskCount.textContent = "Could not load your dashboard. Check your connection and refresh.";
        addTaskButton.disabled = true;

        // Record the full error in the browser console for troubleshooting
        console.error("Dashboard loading failed:", error);
    }
}


// ========================================
// Display lists
// ========================================

function renderLists() {

    // Remove previous list buttons
    navigation.replaceChildren();

    // Create a button for each list
    lists.forEach((list, index) => {

        const button = document.createElement("button");

        button.textContent = list.name;
        button.className = "list-button";

        // Highlight the selected list
        if (index === selectedList) {
            button.classList.add("active");
        }

        // Switch to the selected list when clicked
        button.addEventListener("click", () => {
            selectedList = index;

            renderLists();
            renderTasks();
        });

        // Add the button to the sidebar
        navigation.appendChild(button);
    });
}


// ========================================
// Display tasks
// ========================================

function renderTasks() {

    const currentList = lists[selectedList];

    // Avoid displaying tasks when no list is selected
    if (!currentList) return;

    // Update the dashboard heading
    listTitle.textContent = currentList.name;

    // Remove the previous task rows
    taskList.replaceChildren();
    taskList.hidden = false;

    // Show a friendly row when the selected list has no tasks
    if (currentList.tasks.length === 0) {
        const emptyItem = document.createElement("li");
        emptyItem.className = "task";

        const emptyText = document.createElement("span");
        emptyText.textContent = "No tasks in this list yet.";

        emptyItem.appendChild(emptyText);
        taskList.appendChild(emptyItem);
        taskCount.textContent = "0 open tasks";
        return;
    }

    // Create a row for each task
    currentList.tasks.forEach(task => {

        const item = document.createElement("li");
        item.className = "task";

        // Apply completed styling
        if (task.completed) {
            item.classList.add("completed");
        }

        // Create the task checkbox
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;
        checkbox.setAttribute("aria-label", task.title);

        // Preview-only update (saving to Firestore comes in the next step)
        checkbox.addEventListener("change", () => {
            task.completed = checkbox.checked;
            renderTasks();
        });

        // Display the task title
        const title = document.createElement("span");
        title.textContent = task.title;

        // Create the Edit button
        const editButton = document.createElement("button");
        editButton.className = "edit-button";
        editButton.textContent = "Edit";

        // Preview-only edit (saving to Firestore comes in the next step)
        editButton.addEventListener("click", () => {

            const updatedTitle = prompt("Edit task", task.title);

            // Ignore empty or cancelled entries
            if (updatedTitle && updatedTitle.trim()) {
                task.title = updatedTitle.trim();
                renderTasks();
            }
        });

        // Combine the elements into one task row
        item.append(checkbox, title, editButton);

        // Display the row
        taskList.appendChild(item);
    });

    // Count tasks that are still open
    const openTasks = currentList.tasks.filter(
        task => !task.completed
    ).length;

    // Display the open task count
    taskCount.textContent =
        `${openTasks} open ${openTasks === 1 ? "task" : "tasks"}`;
}


// ========================================
// Add Task button (preview-only for now)
// ========================================

addTaskButton.addEventListener("click", () => {

    // Require a selected list before adding a task
    if (!lists[selectedList]) return;

    const title = prompt("Enter a task name");

    // Add the task in memory (saving to Firestore comes in the next step)
    if (title && title.trim()) {

        lists[selectedList].tasks.push({
            title: title.trim(),
            completed: false
        });

        renderTasks();
    }
});


// ========================================
// New List button (preview-only for now)
// ========================================

newListButton.addEventListener("click", () => {

    const name = prompt("Enter a list name");

    // Add a new list in memory (saving to Firestore comes in the next step)
    if (name && name.trim()) {

        lists.push({
            name: name.trim(),
            tasks: []
        });

        // Select the newly added list and allow adding tasks
        selectedList = lists.length - 1;
        addTaskButton.disabled = false;

        renderLists();
        renderTasks();
    }
});


// ========================================
// Profile button
// ========================================

profileButton.addEventListener("click", () => {

    // Profile screen is still a placeholder
    alert("Profile screen coming in a later phase.");
});


// ========================================
// Dashboard startup
// ========================================

// Load lists and tasks from Firestore when the page opens
loadDashboard();
