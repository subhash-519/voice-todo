let taskList = [];
const listElement = document.querySelector("#taskList");
const statusText = document.querySelector("#status");

try {
    const storedData = JSON.parse(localStorage.getItem('tasks'));
    if (Array.isArray(storedData)) {
        taskList = storedData.map(item =>
            typeof item === 'string'
                ? { text: item, done: false }  // Convert old string items
                : item                         // Keep valid task objects
        );
    }
} catch {
    console.warn("Failed to parse tasks from localStorage.");
}

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const recognition = new SpeechRecognition();
recognition.continuous = false;
recognition.lang = 'en-US';

recognition.onresult = (event) => {
    const transcript = event.results[0][0].transcript.toLowerCase();
    statusText.innerText = `Heard: "${transcript}"`;

    if (transcript.startsWith("add")) {
        const taskText = transcript.replace("add", "").trim();
        if (taskText) {
            addTask(taskText);
        }
    } else if (transcript.startsWith("delete")) {
        const num = parseInt(transcript.split(" ")[1]) - 1;
        if (!isNaN(num)) {
            deleteTask(num);
        }
    } else if (transcript.startsWith("mark")) {
        const num = parseInt(transcript.split(" ")[1]) - 1;
        if (!isNaN(num)) {
            markTaskDone(num);
        }
    }
};

const addTodoListLocalStorage = (todoArray) => {
    localStorage.setItem('tasks', JSON.stringify(todoArray));
}

function addTask(task) {
    taskList.push({ text: task, done: false });
    addTodoListLocalStorage(taskList);
    renderTask();
}

function deleteTask(num) {
    if (taskList[num]) {
        taskList.splice(num, 1);
        addTodoListLocalStorage(taskList);
        renderTask();
    }
}

function markTaskDone(num) {
    if (taskList[num]) {
        taskList[num].done = true;
        addTodoListLocalStorage(taskList);
        renderTask();
    }
}

function renderTask() {
    listElement.innerHTML = "";
    taskList.forEach((task, idx) => {
        const li = document.createElement("li");
        li.innerText = `${idx + 1}. ${task.text} ${task.done ? "✅" : ""}`;
        listElement.appendChild(li);
    });
}

function startVoice() {
    statusText.innerText = "Listening...";
    recognition.start();
}

document.querySelector("#startBtn").addEventListener("click", startVoice);

renderTask();
