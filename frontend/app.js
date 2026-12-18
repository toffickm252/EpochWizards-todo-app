const lists = [
    {
        name: "Personal",
        tasks: [
            { title: "Read a book", completed: false },
            { title: "Study JavaScript", completed: false },
            { title: "Plan tomorrow", completed: false }
        ]
    },
    {
        name: "Work",
        tasks: [
            { title: "Prepare meeting notes", completed: false }
        ]
    },
    {
        name: "Shopping",
        tasks: [
            { title: "Buy groceries", completed: false }
        ]
    }
];

let selectedList = 0;

const navigation = document.getElementById("list-navigation");
const taskList = document.getElementById("task-list");
const listTitle = document.getElementById("list-title");
const taskCount = document.getElementById("task-count");

function renderLists() {
    navigation.replaceChildren();

    lists.forEach((list, index) => {
        const button = document.createElement("button");

        button.textContent = list.name;
        button.className = "list-button";

        if (index === selectedList) {
            button.classList.add("active");
        }

        button.addEventListener("click", () => {
            selectedList = index;
            renderLists();
            renderTasks();
        });

        navigation.appendChild(button);
    });
}

function renderTasks() {
    const currentList = lists[selectedList];

    listTitle.textContent = currentList.name;
    taskList.replaceChildren();

    currentList.tasks.forEach((task) => {
        const item = document.createElement("li");
        item.className = "task";

        if (task.completed) {
            item.classList.add("completed");
        }

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;
        checkbox.setAttribute("aria-label", task.title);

        checkbox.addEventListener("change", () => {
            task.completed = checkbox.checked;
            renderTasks();
        });

        const title = document.createElement("span");
        title.textContent = task.title;

        const editButton = document.createElement("button");
        editButton.className = "edit-button";
        editButton.textContent = "Edit";

        editButton.addEventListener("click", () => {
            const updatedTitle = prompt("Edit task", task.title);

            if (updatedTitle && updatedTitle.trim()) {
                task.title = updatedTitle.trim();
                renderTasks();
            }
        });

        item.append(checkbox, title, editButton);
        taskList.appendChild(item);
    });

    const openTasks = currentList.tasks.filter(
        task => !task.completed
    ).length;

    taskCount.textContent =
        `${openTasks} open ${openTasks === 1 ? "task" : "tasks"}`;
}

document.getElementById("add-task-button")
    .addEventListener("click", () => {
        const title = prompt("Enter a task name");

        if (title && title.trim()) {
            lists[selectedList].tasks.push({
                title: title.trim(),
                completed: false
            });

            renderTasks();
        }
    });

document.getElementById("new-list-button")
    .addEventListener("click", () => {
        const name = prompt("Enter a list name");

        if (name && name.trim()) {
            lists.push({
                name: name.trim(),
                tasks: []
            });

            selectedList = lists.length - 1;

            renderLists();
            renderTasks();
        }
    });

document.getElementById("profile-button")
    .addEventListener("click", () => {
        alert("Profile screen coming in a later phase.");
    });

renderLists();
renderTasks();