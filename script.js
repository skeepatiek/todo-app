// =======================
// データ
// =======================

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

let currentTask = null;
let currentView = "board";

// =======================
// 要素取得
// =======================

const taskTitle = document.getElementById("taskTitle");
const taskDate = document.getElementById("taskDate");
const taskPriority = document.getElementById("taskPriority");

const addTaskBtn = document.getElementById("addTask");

const boardContainer = document.getElementById("boardContainer");
const listContainer = document.getElementById("listContainer");

const activeCount = document.getElementById("activeCount");
const overdueCount = document.getElementById("overdueCount");
const doneCount = document.getElementById("doneCount");

// =======================
// 保存
// =======================

function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

// =======================
// 件数更新
// =======================

function updateStats() {

    const active = tasks.filter(t => !t.done);

    const overdue = active.filter(t => {

        if (!t.date) return false;

        return new Date(t.date) < new Date();

    });

    activeCount.textContent = active.length;
    overdueCount.textContent = overdue.length;
    doneCount.textContent = tasks.length - active.length;

}

// =======================
// 並び替え
// =======================

function priorityRank(priority){

    switch(priority){

        case "high":
            return 0;

        case "medium":
            return 1;

        default:
            return 2;

    }

}

function sortedTasks(){

    return [...tasks].sort((a,b)=>{

        let p = priorityRank(a.priority)-priorityRank(b.priority);

        if(p!==0) return p;

        if(!a.date) return 1;
        if(!b.date) return -1;

        return new Date(a.date)-new Date(b.date);

    });

}

// =======================
// タスク追加
// =======================

addTaskBtn.addEventListener("click", ()=>{

    if(taskTitle.value.trim()===""){

        alert("タスク名を入力してください");

        return;

    }

    const task = {

        id: Date.now(),

        title: taskTitle.value,

        date: taskDate.value,

        priority: taskPriority.value,

        done:false

    };

    tasks.unshift(task);

    saveTasks();

    render();

    taskTitle.value="";
    taskDate.value="";
    taskPriority.value="medium";

});
// =======================
// 表示切替ボタン
// =======================

const boardView = document.getElementById("boardView");
const allView = document.getElementById("allView");

boardView.addEventListener("click", () => {
    currentView = "board";
    render();
});

allView.addEventListener("click", () => {
    currentView = "all";
    render();
});

// =======================
// タスクカード作成
// =======================

function createTaskCard(task) {

    const card = document.createElement("div");

    card.className = "task-card priority-" + task.priority;

    let priorityText = "中";

    if(task.priority==="high") priorityText="高";
    if(task.priority==="low") priorityText="低";

    card.innerHTML = `
        <h3>${task.title}</h3>

        <p> ${task.date || "期限なし"}</p>

        <p>優先度：${priorityText}</p>

        <p>${task.done ? "完了済み!" : "未完了"}</p>
    `;

    card.addEventListener("click", () => {
        openModal(task);
    });

    return card;

}

// =======================
// 画面描画
// =======================

function render(){

    updateStats();

    boardContainer.innerHTML="";
    listContainer.innerHTML="";

    const sorted = sortedTasks();

    if(currentView==="board"){

        boardContainer.style.display="grid";
        listContainer.style.display="none";

        const active = sorted.filter(t=>!t.done);

        if(active.length===0){

            boardContainer.innerHTML="<p>未完了タスクはありません！</p>";

            return;

        }

        active.forEach(task=>{

            boardContainer.appendChild(createTaskCard(task));

        });

    }

    else{

        boardContainer.style.display="none";
        listContainer.style.display="flex";

        if(sorted.length===0){

            listContainer.innerHTML="<p>タスクがありません。</p>";

            return;

        }

        sorted.forEach(task=>{

            listContainer.appendChild(createTaskCard(task));

        });

    }

}
// =======================
// モーダル要素
// =======================

const modal = document.getElementById("taskModal");
const modalTitle = document.getElementById("modalTitle");
const modalDate = document.getElementById("modalDate");
const modalPriority = document.getElementById("modalPriority");

const completeTask = document.getElementById("completeTask");
const deleteTask = document.getElementById("deleteTask");
const closeModal = document.getElementById("closeModal");

// =======================
// モーダルを開く
// =======================

function openModal(task){

    currentTask = task;

    modal.style.display = "flex";

    modalTitle.textContent = task.title;

    modalDate.textContent = (task.date || "期限なし");

    let priority = "中";

    if(task.priority === "high") priority = "高";
    if(task.priority === "low") priority = "低";

    modalPriority.textContent = priority;

}

// =======================
// モーダルを閉じる
// =======================

closeModal.addEventListener("click", () => {

    modal.style.display = "none";

});

window.addEventListener("click", (e) => {

    if(e.target === modal){

        modal.style.display = "none";

    }

});

// =======================
// 完了
// =======================

completeTask.addEventListener("click", () => {

    if(!currentTask) return;

    const task = tasks.find(t => t.id === currentTask.id);

    if(task){

        task.done = true;

    }

    saveTasks();

    modal.style.display = "none";

    render();

});

// =======================
// 削除
// =======================

deleteTask.addEventListener("click", () => {

    if(!currentTask) return;

    tasks = tasks.filter(t => t.id !== currentTask.id);

    saveTasks();

    modal.style.display = "none";

    render();

});

// =======================
// 初回表示
// =======================

render();
