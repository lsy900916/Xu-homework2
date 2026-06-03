// DOM元素
const todoForm = document.getElementById("todo-form");
const todoInput = document.getElementById("todo-input");
const todoList = document.getElementById("todo-list");
const filterBtns = document.querySelectorAll(".filter-btn");
const clearCompletedBtn = document.getElementById("clear-completed");
const clearAllBtn = document.getElementById("clear-all");

// 待办事项数组
let todos = [];
let currentFilter = "all";

// 初始化应用
function init() {
  loadTodosFromLocalStorage();
  renderTodos();
  setupEventListeners();
}

// 设置事件监听器
function setupEventListeners() {
  // 添加待办事项
  todoForm.addEventListener("submit", handleAddTodo);

  // 筛选按钮
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      currentFilter = btn.dataset.filter;
      renderTodos();
    });
  });

  // 清除已完成
  clearCompletedBtn.addEventListener("click", clearCompleted);

  // 清除全部
  clearAllBtn.addEventListener("click", clearAll);
}

// 处理添加待办事项
function handleAddTodo(e) {
  e.preventDefault();

  const text = todoInput.value.trim();
  if (!text) return;

  const newTodo = {
    id: Date.now(),
    text: text,
    completed: false,
    createdAt: new Date().toISOString(),
  };

  todos.push(newTodo);
  saveTodosToLocalStorage();
  renderTodos();
  todoInput.value = "";
}

// 创建待办事项元素
function createTodoElement(todo) {
  const li = document.createElement("li");
  li.className = `todo-item ${todo.completed ? "completed" : ""}`;
  li.dataset.id = todo.id;

  if (!matchesFilter(todo)) {
    li.classList.add("hidden");
  }

  li.innerHTML = `
        <span class="todo-text">${escapeHtml(todo.text)}</span>
        <div class="todo-actions">
            <button class="complete-btn">${todo.completed ? "取消完成" : "完成"}</button>
            <button class="delete-btn">删除</button>
        </div>
    `;

  // 完成按钮事件
  const completeBtn = li.querySelector(".complete-btn");
  completeBtn.addEventListener("click", () => toggleComplete(todo.id));

  // 删除按钮事件
  const deleteBtn = li.querySelector(".delete-btn");
  deleteBtn.addEventListener("click", () => deleteTodo(todo.id));

  return li;
}

// 渲染所有待办事项
function renderTodos() {
  todoList.innerHTML = "";

  todos.forEach((todo) => {
    const todoElement = createTodoElement(todo);
    todoList.appendChild(todoElement);
  });
}

// 判断是否匹配当前筛选条件
function matchesFilter(todo) {
  if (currentFilter === "all") return true;
  if (currentFilter === "active") return !todo.completed;
  if (currentFilter === "completed") return todo.completed;
  return true;
}

// 切换完成状态
function toggleComplete(id) {
  todos = todos.map((todo) => {
    if (todo.id === id) {
      return { ...todo, completed: !todo.completed };
    }
    return todo;
  });

  saveTodosToLocalStorage();
  renderTodos();
}

// 删除待办事项
function deleteTodo(id) {
  todos = todos.filter((todo) => todo.id !== id);
  saveTodosToLocalStorage();
  renderTodos();
}

// 清除已完成的待办事项
function clearCompleted() {
  todos = todos.filter((todo) => !todo.completed);
  saveTodosToLocalStorage();
  renderTodos();
}

// 清除所有待办事项
function clearAll() {
  if (confirm("确定要清除所有待办事项吗？")) {
    todos = [];
    saveTodosToLocalStorage();
    renderTodos();
  }
}

// 保存到LocalStorage
function saveTodosToLocalStorage() {
  localStorage.setItem("todos", JSON.stringify(todos));
}

// 从LocalStorage加载
function loadTodosFromLocalStorage() {
  const savedTodos = localStorage.getItem("todos");
  if (savedTodos) {
    try {
      todos = JSON.parse(savedTodos);
    } catch (e) {
      console.error("解析存储的待办事项失败", e);
      todos = [];
    }
  }
}

// HTML转义，防止XSS攻击
function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

// 启动应用
init();
