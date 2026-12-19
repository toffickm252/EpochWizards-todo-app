// ========================================
// Firebase imports
// ========================================

// Shared Firebase Auth and Firestore connections
import { auth, db } from "./firebase.js";

// Firebase Auth helpers
import {
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

// Firestore helpers for reading and writing collections (same SDK version as firebase.js)
import {
    addDoc,
    collection,
    doc,
    getDocs,
    query,
    updateDoc,
    where
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";


// ========================================
// App state and DOM references
// ========================================

// Track the signed-in user
let currentUser = null;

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

    // Require a signed-in user before querying Firestore
    if (!currentUser) return;

    // Show a loading message while data is retrieved
    listTitle.textContent = "Tasks";
    taskCount.textContent = "Loading lists...";
    taskList.hidden = true;
    addTaskButton.disabled = true;

    try {

        // Retrieve only the signed-in user's lists and tasks
        const listsQuery = query(
            collection(db, "lists"),
            where("userId", "==", currentUser.uid)
        );
        const tasksQuery = query(
            collection(db, "tasks"),
            where("userId", "==", currentUser.uid)
        );

        const listSnapshot = await getDocs(listsQuery);
        const taskSnapshot = await getDocs(tasksQuery);

        // Turn Firestore list documents into plain objects
        const listRows = listSnapshot.docs.map(listDoc => ({
            id: listDoc.id,
            ...listDoc.data()
        }));

        // Turn Firestore task documents into plain objects
        const taskRows = taskSnapshot.docs.map(taskDoc => ({
            id: taskDoc.id,
            ...taskDoc.data()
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

        // Save completion status to Firestore when the checkbox changes
        checkbox.addEventListener("change", async () => {
            const nextCompleted = checkbox.checked;
            checkbox.disabled = true;

            try {
                // Update only the isDone field on this task document
                await updateDoc(doc(db, "tasks", task.id), {
                    isDone: nextCompleted
                });

                task.completed = nextCompleted;
                renderTasks();
            } catch (error) {
                // Restore the checkbox so the screen matches what is saved
                checkbox.checked = task.completed;
                checkbox.disabled = false;
                console.error("Failed to update task status:", error);
                alert("Could not save task status. Please try again.");
            }
        });

        // Display the task title
        const title = document.createElement("span");
        title.textContent = task.title;

        // Create the Edit button
        const editButton = document.createElement("button");
        editButton.className = "edit-button";
        editButton.textContent = "Edit";

        // Ask for an updated task title and save it to Firestore
        editButton.addEventListener("click", async () => {

            const updatedTitle = prompt("Edit task", task.title);
            const trimmedTitle = updatedTitle ? updatedTitle.trim() : "";

            // Ignore cancelled, empty, or unchanged entries
            if (!trimmedTitle || trimmedTitle === task.title) return;

            editButton.disabled = true;

            try {
                // Update only the title field on this task document
                await updateDoc(doc(db, "tasks", task.id), {
                    title: trimmedTitle
                });

                task.title = trimmedTitle;
                renderTasks();
            } catch (error) {
                editButton.disabled = false;
                console.error("Failed to update task title:", error);
                alert("Could not save the updated task name. Please try again.");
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
// Add Task button (saves to Firestore)
// ========================================

addTaskButton.addEventListener("click", async () => {

    // Require a signed-in user and a selected list before adding a task
    const currentList = lists[selectedList];
    if (!currentUser || !currentList) return;

    const title = prompt("Enter a task name");
    const trimmedTitle = title ? title.trim() : "";

    // Ignore cancelled or empty entries
    if (!trimmedTitle) return;

    addTaskButton.disabled = true;

    try {
        // Save the new task document in the "tasks" collection
        const docRef = await addDoc(collection(db, "tasks"), {
            title: trimmedTitle,
            listId: currentList.id,
            isDone: false,
            userId: currentUser.uid
        });

        // Keep the Firestore document ID so future updates work
        currentList.tasks.push({
            id: docRef.id,
            title: trimmedTitle,
            completed: false
        });

        renderTasks();
    } catch (error) {
        console.error("Failed to add task:", error);
        alert("Could not save the new task. Please try again.");
    } finally {
        addTaskButton.disabled = false;
    }
});


// ========================================
// New List button (saves to Firestore)
// ========================================

newListButton.addEventListener("click", async () => {

    // Require a signed-in user before creating a list
    if (!currentUser) return;

    const name = prompt("Enter a list name");
    const trimmedName = name ? name.trim() : "";

    // Ignore cancelled or empty entries
    if (!trimmedName) return;

    newListButton.disabled = true;

    try {
        // Save the new list document in the "lists" collection
        const docRef = await addDoc(collection(db, "lists"), {
            name: trimmedName,
            userId: currentUser.uid
        });

        // Keep the Firestore document ID so tasks can link to it
        lists.push({
            id: docRef.id,
            name: trimmedName,
            tasks: []
        });

        // Select the newly added list and allow adding tasks
        selectedList = lists.length - 1;
        addTaskButton.disabled = false;

        renderLists();
        renderTasks();
    } catch (error) {
        console.error("Failed to create list:", error);
        alert("Could not save the new list. Please try again.");
    } finally {
        newListButton.disabled = false;
    }
});


// ========================================
// Profile button
// ========================================

profileButton.addEventListener("click", async () => {

    // Confirm before signing out
    const email = currentUser ? currentUser.email : "";
    const shouldLogOut = confirm(`Signed in as ${email}\n\nLog out?`);

    if (!shouldLogOut) return;

    try {
        await signOut(auth);
        window.location.href = "welcome.html";
    } catch (error) {
        console.error("Sign-out failed:", error);
        alert("Could not log out. Please try again.");
    }
});


// ========================================
// Dashboard startup
// ========================================

// Require sign-in before loading the dashboard
onAuthStateChanged(auth, user => {
    if (!user) {
        window.location.href = "welcome.html";
        return;
    }

    currentUser = user;
    profileButton.title = user.email || "";
    loadDashboard();
});