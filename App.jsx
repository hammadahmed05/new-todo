import { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [todos, setTodos] = useState(() => {
    const saved = localStorage.getItem("todos");
    return saved ? JSON.parse(saved) : [];
  });
  const [input, setInput] = useState("");
  const [filter, setFilter] = useState("all");
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem("darkMode");
    return saved ? JSON.parse(saved) : false;
  });
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState("");
  const [priority, setPriority] = useState("medium");
  const [dueDate, setDueDate] = useState("");
  const [draggedId, setDraggedId] = useState(null);

  useEffect(() => {
    localStorage.setItem("todos", JSON.stringify(todos));
  }, [todos]);

  useEffect(() => {
    localStorage.setItem("darkMode", JSON.stringify(darkMode));
  }, [darkMode]);

  const addTodo = () => {
    if (input.trim() === "") return;
    const newTodo = {
      id: Date.now(),
      text: input.trim(),
      completed: false,
      priority,
      dueDate,
      createdAt: new Date().toISOString(),
    };
    setTodos([newTodo, ...todos]);
    setInput("");
    setDueDate("");
    setPriority("medium");
  };

  const toggleTodo = (id) =>
    setTodos(todos.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)));

  const deleteTodo = (id) => setTodos(todos.filter((t) => t.id !== id));

  const startEdit = (todo) => {
    setEditingId(todo.id);
    setEditText(todo.text);
  };

  const saveEdit = (id) => {
    if (editText.trim() === "") return;
    setTodos(todos.map((t) => (t.id === id ? { ...t, text: editText.trim() } : t)));
    setEditingId(null);
    setEditText("");
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditText("");
  };

  const clearCompleted = () => setTodos(todos.filter((t) => !t.completed));

  const toggleAll = () => {
    const allCompleted = todos.every((t) => t.completed);
    setTodos(todos.map((t) => ({ ...t, completed: !allCompleted })));
  };

  const handleDragStart = (e, id) => {
    setDraggedId(id);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handleDrop = (e, targetId) => {
    e.preventDefault();
    if (draggedId === null || draggedId === targetId) return;
    const draggedIndex = todos.findIndex((t) => t.id === draggedId);
    const targetIndex = todos.findIndex((t) => t.id === targetId);
    const newTodos = [...todos];
    const [removed] = newTodos.splice(draggedIndex, 1);
    newTodos.splice(targetIndex, 0, removed);
    setTodos(newTodos);
    setDraggedId(null);
  };

  const filteredTodos = todos.filter((todo) => {
    if (filter === "active") return !todo.completed;
    if (filter === "completed") return todo.completed;
    return true;
  });

  const activeCount = todos.filter((t) => !t.completed).length;
  const completedCount = todos.length - activeCount;

  const priorityIcon = { high: "🔴", medium: "🟡", low: "🟢" };

  return (
    <div className={`app ${darkMode ? "dark" : "light"}`}>
      <div className="container">
        <header className="header">
          <h1>📝 My Todos</h1>
          <button
            className="theme-toggle"
            onClick={() => setDarkMode(!darkMode)}
            aria-label="Toggle theme"
          >
            {darkMode ? "☀️" : "🌙"}
          </button>
        </header>

        <div className="input-section">
          <div className="input-row">
            <input
              type="text"
              className="todo-input"
              placeholder="What needs to be done?"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addTodo()}
            />
            <button className="add-btn" onClick={addTodo}>
              ➕ Add
            </button>
          </div>
          <div className="input-options">
            <select
              className="priority-select"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
            >
              <option value="low">🟢 Low Priority</option>
              <option value="medium">🟡 Medium Priority</option>
              <option value="high">🔴 High Priority</option>
            </select>
            <input
              type="date"
              className="date-input"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </div>
        </div>

        {todos.length > 0 && (
          <div className="toolbar">
            <button className="toggle-all" onClick={toggleAll}>
              {completedCount === todos.length ? "☑" : "☐"} Toggle All
            </button>
            <div className="filters">
              <button
                className={`filter-btn ${filter === "all" ? "active" : ""}`}
                onClick={() => setFilter("all")}
              >
                All ({todos.length})
              </button>
              <button
                className={`filter-btn ${filter === "active" ? "active" : ""}`}
                onClick={() => setFilter("active")}
              >
                Active ({activeCount})
              </button>
              <button
                className={`filter-btn ${filter === "completed" ? "active" : ""}`}
                onClick={() => setFilter("completed")}
              >
                Done ({completedCount})
              </button>
            </div>
            {completedCount > 0 && (
              <button className="clear-btn" onClick={clearCompleted}>
                🗑️ Clear Done
              </button>
            )}
          </div>
        )}

        <ul className="todo-list">
          {filteredTodos.length === 0 ? (
            <li className="empty-state">
              {todos.length === 0
                ? "✨ No todos yet. Add one above!"
                : "🎉 Nothing here in this filter!"}
            </li>
          ) : (
            filteredTodos.map((todo) => (
              <li
                key={todo.id}
                className={`todo-item ${todo.completed ? "completed" : ""} priority-${todo.priority} ${
                  draggedId === todo.id ? "dragging" : ""
                }`}
                draggable={editingId !== todo.id}
                onDragStart={(e) => handleDragStart(e, todo.id)}
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, todo.id)}
                onDragEnd={() => setDraggedId(null)}
              >
                <span className="drag-handle" title="Drag to reorder">⋮⋮</span>
                <input
                  type="checkbox"
                  className="todo-checkbox"
                  checked={todo.completed}
                  onChange={() => toggleTodo(todo.id)}
                />
                {editingId === todo.id ? (
                  <div className="edit-container">
                    <input
                      type="text"
                      className="edit-input"
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") saveEdit(todo.id);
                        if (e.key === "Escape") cancelEdit();
                      }}
                      autoFocus
                    />
                    <button className="save-btn" onClick={() => saveEdit(todo.id)}>✓</button>
                    <button className="cancel-btn" onClick={cancelEdit}>✕</button>
                  </div>
                ) : (
                  <>
                    <div className="todo-content">
                      <span className="todo-text">{todo.text}</span>
                      <div className="todo-meta">
                        <span className={`priority-badge ${todo.priority}`}>
                          {priorityIcon[todo.priority]} {todo.priority}
                        </span>
                        {todo.dueDate && (
                          <span className="due-date">
                            📅 {new Date(todo.dueDate).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="todo-actions">
                      <button className="edit-btn" onClick={() => startEdit(todo)} title="Edit">
                        ✏️
                      </button>
                      <button className="delete-btn" onClick={() => deleteTodo(todo.id)} title="Delete">
                        🗑️
                      </button>
                    </div>
                  </>
                )}
              </li>
            ))
          )}
        </ul>

        {todos.length > 0 && (
          <footer className="footer">
            <span>
              {activeCount} {activeCount === 1 ? "item" : "items"} left ·{" "}
              {completedCount} completed
            </span>
          </footer>
        )}
      </div>
    </div>
  );
}

export default App;