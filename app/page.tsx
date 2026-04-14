"use client";
import React, { useEffect, useState } from "react";

interface Todo {
  id: number;
  name: string;
  content: string;
}

export default function Home() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [todoName, setTodoName] = useState("");
  const [todos, setTodos] = useState<Todo[]>([]);
  const [selectedToDo, setSelectedToDo] = useState<Todo | null>(null);
  const [activeMenu, setActiveMenu] = useState<number | null>(null);
  const [modalMode, setModalMode] = useState<"create" | "rename">("create");
  const [renameTodoId, setRenameTodoId] = useState<number | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem("todos");
    if (saved) setTodos(JSON.parse(saved));
  }, []);

  useEffect(() => {
    localStorage.setItem("todos", JSON.stringify(todos));
  }, [todos]);

  function handleSave() {
    if (!todoName) return;

    if (modalMode === "create") {
      const newTodo = { id: Date.now(), name: todoName, content: "" };
      setTodos([...todos, newTodo]);
      setSelectedToDo(newTodo);
    } else {
      setTodos(
        todos.map((t) =>
          t.id === renameTodoId ? { ...t, name: todoName } : t,
        ),
      );
      if (selectedToDo?.id === renameTodoId) {
        setSelectedToDo({ ...selectedToDo!, name: todoName });
      }
    }

    setTodoName("");
    setModalMode("create");
    setRenameTodoId(null);
    setIsModalOpen(false);
  }

  return (
    <div className="flex h-screen bg-zinc-950 text-white">
      <div className="w-64 bg-zinc-900 p-4 flex flex-col border-r border-zinc-800">
        <h1 className="text-xl font-bold mb-6 text-violet-400">📋 My Todos</h1>
        <div className="flex-1 overflow-y-auto">
          {todos.length === 0 ? (
            <p className="text-zinc-500 text-sm">No todos yet...</p>
          ) : (
            todos.map((todo) => (
              <div
                key={todo.id}
                className={`relative flex items-center justify-between py-2 px-3 rounded-lg cursor-pointer transition mb-1
                  ${
                    selectedToDo?.id === todo.id
                      ? "bg-violet-600 text-white"
                      : "hover:bg-zinc-800 text-zinc-300 hover:text-white"
                  }`}
              >
                <span onClick={() => setSelectedToDo(todo)} className="flex-1">
                  📄 {todo.name}
                </span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveMenu(todo.id === activeMenu ? null : todo.id);
                  }}
                  className="text-zinc-400 hover:text-white px-1"
                >
                  ⋯
                </button>
                {activeMenu === todo.id && (
                  <div className="absolute right-0 top-8 z-10 bg-zinc-800 border border-zinc-700 rounded-lg shadow-lg p-1 w-32">
                    <button
                      onClick={() => {
                        setTodoName(todo.name);
                        setModalMode("rename");
                        setRenameTodoId(todo.id);
                        setIsModalOpen(true);
                        setActiveMenu(null);
                      }}
                      className="w-full text-left px-3 py-2 hover:bg-zinc-700 rounded text-sm"
                    >
                      ✏️ Rename
                    </button>
                    <button
                      onClick={() => {
                        setTodos(todos.filter((t) => t.id !== todo.id));
                        if (selectedToDo?.id === todo.id) setSelectedToDo(null);
                        setActiveMenu(null);
                      }}
                      className="w-full text-left px-3 py-2 hover:bg-zinc-700 rounded text-sm text-red-400"
                    >
                      🗑️ Delete
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
        <button
          className="bg-violet-600 hover:bg-violet-700 text-white rounded-xl p-3 font-bold transition"
          onClick={() => {
            setModalMode("create");
            setTodoName("");
            setIsModalOpen(true);
          }}
        >
          + New Todo
        </button>
      </div>

      <div className="flex-1 p-8 bg-zinc-950 flex flex-col">
        {selectedToDo ? (
          <>
            <h1 className="text-3xl font-bold text-white mb-6">
              {selectedToDo.name}
            </h1>
            <textarea
              value={selectedToDo.content || ""}
              onChange={(e) => {
                setTodos(
                  todos.map((t) =>
                    t.id === selectedToDo.id
                      ? { ...t, content: e.target.value }
                      : t,
                  ),
                );
                setSelectedToDo({ ...selectedToDo, content: e.target.value });
              }}
              placeholder="Start writing your todo..."
              className="flex-1 w-full bg-transparent text-zinc-300 outline-none resize-none text-lg placeholder-zinc-600"
            />
          </>
        ) : (
          <div className="flex items-center justify-center h-full">
            <p className="text-zinc-600 text-xl">
              Select a todo or create new one
            </p>
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center">
          <div className="bg-zinc-900 border border-zinc-700 rounded-2xl p-6 w-96 shadow-2xl">
            <h2 className="text-xl font-bold mb-4 text-violet-400">
              {modalMode === "create" ? "📋 New Todo" : "✏️ Rename Todo"}
            </h2>
            <input
              type="text"
              placeholder="Todo name..."
              value={todoName}
              onChange={(e) => setTodoName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSave();
              }}
              autoFocus
              className="w-full bg-zinc-800 text-white placeholder-zinc-500 rounded-xl px-4 py-3 mb-4 outline-none focus:ring-2 focus:ring-violet-500 border border-zinc-700"
            />
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setIsModalOpen(false);
                  setTodoName("");
                  setModalMode("create");
                }}
                className="flex-1 bg-zinc-700 hover:bg-zinc-600 rounded-xl py-3 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="flex-1 bg-violet-600 hover:bg-violet-700 rounded-xl py-3 font-bold transition"
              >
                {modalMode === "create" ? "Create" : "Rename"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
