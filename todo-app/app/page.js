"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "todo-app-tasks";

const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 };

const PRIORITY_LABELS = {
  high: "高",
  medium: "中",
  low: "低",
};

const PRIORITY_BADGE_CLASSES = {
  high: "bg-red-50 text-red-700 border border-red-200 dark:bg-red-950 dark:text-red-300 dark:border-red-800",
  medium:
    "bg-yellow-50 text-yellow-700 border border-yellow-200 dark:bg-yellow-950 dark:text-yellow-300 dark:border-yellow-800",
  low: "bg-green-50 text-green-700 border border-green-200 dark:bg-green-950 dark:text-green-300 dark:border-green-800",
};

const PRIORITY_BORDER_CLASSES = {
  high: "border-red-300 dark:border-red-800",
  medium: "border-yellow-300 dark:border-yellow-800",
  low: "border-green-300 dark:border-green-800",
};

const CATEGORY_LABELS = {
  work: "仕事",
  home: "家事",
  personal: "プライベート",
  other: "その他",
};

const CATEGORY_BADGE_CLASSES = {
  work: "bg-blue-50 text-blue-700 border border-blue-200 dark:bg-blue-950 dark:text-blue-300 dark:border-blue-800",
  home: "bg-purple-50 text-purple-700 border border-purple-200 dark:bg-purple-950 dark:text-purple-300 dark:border-purple-800",
  personal:
    "bg-pink-50 text-pink-700 border border-pink-200 dark:bg-pink-950 dark:text-pink-300 dark:border-pink-800",
  other: "bg-zinc-100 text-zinc-600 border border-zinc-300 dark:bg-zinc-800 dark:text-zinc-400 dark:border-zinc-600",
};

const CATEGORY_FILTERS = ["all", "work", "home", "personal", "other"];

const CATEGORY_FILTER_LABELS = {
  all: "すべて",
  ...CATEGORY_LABELS,
};

const DUE_SOON_THRESHOLD_MS = 24 * 60 * 60 * 1000;

function getDueStatus(dueDate) {
  if (!dueDate) return null;
  const dueEnd = new Date(`${dueDate}T23:59:59`);
  if (Number.isNaN(dueEnd.getTime())) return null;
  const diffMs = dueEnd.getTime() - Date.now();
  if (diffMs < 0) return "overdue";
  if (diffMs <= DUE_SOON_THRESHOLD_MS) return "soon";
  return null;
}

export default function Home() {
  const [tasks, setTasks] = useState([]);
  const [newTaskText, setNewTaskText] = useState("");
  const [newTaskPriority, setNewTaskPriority] = useState("medium");
  const [newTaskDueDate, setNewTaskDueDate] = useState("");
  const [newTaskCategory, setNewTaskCategory] = useState("other");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        setTasks(
          parsed.map((task) => ({
            priority: "medium",
            dueDate: "",
            category: "other",
            ...task,
          }))
        );
      }
    } catch (error) {
      console.error("タスクの読み込みに失敗しました", error);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (!isLoaded) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }, [tasks, isLoaded]);

  const addTask = () => {
    const text = newTaskText.trim();
    if (!text) return;

    setTasks((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        text,
        completed: false,
        priority: newTaskPriority,
        dueDate: newTaskDueDate,
        category: newTaskCategory,
      },
    ]);
    setNewTaskText("");
    setNewTaskDueDate("");
  };

  const sortByPriority = () => {
    setTasks((prev) =>
      [...prev].sort(
        (a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]
      )
    );
  };

  const filteredTasks =
    categoryFilter === "all"
      ? tasks
      : tasks.filter((task) => task.category === categoryFilter);

  const handleKeyDown = (event) => {
    if (event.key === "Enter") {
      addTask();
    }
  };

  const toggleTask = (id) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    );
  };

  const deleteTask = (id) => {
    const confirmed = window.confirm("このタスクを削除してもよろしいですか？");
    if (!confirmed) return;
    setTasks((prev) => prev.filter((task) => task.id !== id));
  };

  return (
    <div className="flex flex-1 items-start justify-center bg-zinc-50 px-4 py-10 dark:bg-black sm:py-16">
      <main className="w-full max-w-xl rounded-2xl bg-white p-6 shadow-sm dark:bg-zinc-900 sm:p-8">
        <h1 className="mb-6 text-2xl font-semibold text-zinc-900 dark:text-zinc-50 sm:mb-8 sm:text-3xl">
          ToDoリスト
        </h1>

        <div className="mb-4 flex flex-wrap gap-3">
          <input
            type="text"
            value={newTaskText}
            onChange={(event) => setNewTaskText(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="新しいタスクを入力"
            className="min-w-0 flex-1 rounded-xl border border-zinc-300 px-4 py-3 text-base text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-500 focus:outline-none focus:ring-2 focus:ring-zinc-300 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50 dark:placeholder:text-zinc-500 dark:focus:ring-zinc-600"
          />
          <input
            type="date"
            value={newTaskDueDate}
            onChange={(event) => setNewTaskDueDate(event.target.value)}
            onKeyDown={handleKeyDown}
            className="shrink-0 rounded-xl border border-zinc-300 px-3 py-3 text-base text-zinc-900 focus:border-zinc-500 focus:outline-none focus:ring-2 focus:ring-zinc-300 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50 dark:[color-scheme:dark] dark:focus:ring-zinc-600"
          />
          <select
            value={newTaskPriority}
            onChange={(event) => setNewTaskPriority(event.target.value)}
            className="shrink-0 rounded-xl border border-zinc-300 px-3 py-3 text-base text-zinc-900 focus:border-zinc-500 focus:outline-none focus:ring-2 focus:ring-zinc-300 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50 dark:focus:ring-zinc-600"
          >
            <option value="high">高</option>
            <option value="medium">中</option>
            <option value="low">低</option>
          </select>
          <select
            value={newTaskCategory}
            onChange={(event) => setNewTaskCategory(event.target.value)}
            className="shrink-0 rounded-xl border border-zinc-300 px-3 py-3 text-base text-zinc-900 focus:border-zinc-500 focus:outline-none focus:ring-2 focus:ring-zinc-300 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50 dark:focus:ring-zinc-600"
          >
            <option value="work">仕事</option>
            <option value="home">家事</option>
            <option value="personal">プライベート</option>
            <option value="other">その他</option>
          </select>
          <button
            type="button"
            onClick={addTask}
            className="shrink-0 rounded-xl bg-zinc-900 px-5 py-3 text-base font-medium text-white transition-colors hover:bg-zinc-700 active:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
          >
            追加
          </button>
        </div>

        <div className="mb-4 flex flex-wrap gap-2">
          {CATEGORY_FILTERS.map((filter) => (
            <button
              key={filter}
              type="button"
              onClick={() => setCategoryFilter(filter)}
              className={`rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${
                categoryFilter === filter
                  ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                  : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-700"
              }`}
            >
              {CATEGORY_FILTER_LABELS[filter]}
            </button>
          ))}
        </div>

        <div className="mb-6 flex justify-end sm:mb-8">
          <button
            type="button"
            onClick={sortByPriority}
            className="rounded-lg px-3 py-2 text-sm font-medium text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900 active:bg-zinc-200 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-50"
          >
            優先度順に並び替え
          </button>
        </div>

        {filteredTasks.length === 0 ? (
          <p className="py-12 text-center text-base text-zinc-400 dark:text-zinc-500">
            タスクがありません
          </p>
        ) : (
          <ul className="flex flex-col gap-3">
            {filteredTasks.map((task) => {
              const dueStatus = task.completed ? null : getDueStatus(task.dueDate);
              return (
                <li
                  key={task.id}
                  className={`flex items-center gap-3 rounded-xl border px-4 py-3 ${PRIORITY_BORDER_CLASSES[task.priority]}`}
                >
                  <label className="flex flex-1 cursor-pointer flex-wrap items-center gap-3 py-1">
                    <input
                      type="checkbox"
                      checked={task.completed}
                      onChange={() => toggleTask(task.id)}
                      className="h-6 w-6 shrink-0 cursor-pointer accent-zinc-900 dark:accent-zinc-100"
                    />
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${PRIORITY_BADGE_CLASSES[task.priority]}`}
                    >
                      {PRIORITY_LABELS[task.priority]}
                    </span>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${CATEGORY_BADGE_CLASSES[task.category]}`}
                    >
                      {CATEGORY_LABELS[task.category]}
                    </span>
                    <span
                      className={`break-all text-base ${
                        task.completed
                          ? "text-zinc-400 line-through dark:text-zinc-500"
                          : "text-zinc-900 dark:text-zinc-50"
                      }`}
                    >
                      {task.text}
                    </span>
                    {task.dueDate && (
                      <span className="shrink-0 text-xs text-zinc-500 dark:text-zinc-400">
                        期限: {task.dueDate}
                      </span>
                    )}
                    {dueStatus === "overdue" && (
                      <span className="shrink-0 rounded-full border border-red-300 bg-red-50 px-2 py-0.5 text-xs font-medium text-red-700 dark:border-red-800 dark:bg-red-950 dark:text-red-300">
                        ⚠️ 期限切れ
                      </span>
                    )}
                    {dueStatus === "soon" && (
                      <span className="shrink-0 rounded-full border border-red-300 bg-red-50 px-2 py-0.5 text-xs font-medium text-red-700 dark:border-red-800 dark:bg-red-950 dark:text-red-300">
                        ⚠️ 期限間近
                      </span>
                    )}
                  </label>
                  <button
                    type="button"
                    onClick={() => deleteTask(task.id)}
                    className="shrink-0 rounded-lg px-4 py-3 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 hover:text-red-700 active:bg-red-100 dark:text-red-400 dark:hover:bg-red-950 dark:hover:text-red-300"
                  >
                    削除
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </main>
    </div>
  );
}
