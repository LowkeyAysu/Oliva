import { useEffect, useMemo, useState } from "react";
import "./App.css";
 
const today = () => {
  const date = new Date();
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
};
 
const starterTasks = [
  { id: 1, title: "Plan my day", category: "Personal", priority: "Medium", date: today(), done: false },
  { id: 2, title: "Read a few pages", category: "Learning", priority: "Low", date: today(), done: false },
  { id: 3, title: "Organize my workspace", category: "Personal", priority: "Low", date: today(), done: false },
];
 
const starterHabits = [
  { id: 1, title: "Drink enough water", done: false },
  { id: 2, title: "Read for 20 minutes", done: false },
  { id: 3, title: "Move my body", done: false },
  { id: 4, title: "Keep my space tidy", done: false },
];
 
const starterGoals = [
  { id: 1, title: "Learn something new", category: "Personal", progress: 25 },
  { id: 2, title: "Build a reading habit", category: "Learning", progress: 40 },
];
 
function loadData(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}
 
const formatDate = (value, options = {}) => {
  if (!value) return "";
  return new Date(`${value}T12:00:00`).toLocaleDateString("en-US", options);
};
 
function App() {
  const [page, setPage] = useState("Overview");
  const [tasks, setTasks] = useState(() => loadData("oliva-tasks", starterTasks));
  const [habits, setHabits] = useState(() => loadData("oliva-habits", starterHabits));
  const [goals, setGoals] = useState(() => loadData("oliva-goals", starterGoals));
  const [journal, setJournal] = useState(() => loadData("oliva-journal", {}));
 
  const [taskTitle, setTaskTitle] = useState("");
  const [taskCategory, setTaskCategory] = useState("Personal");
  const [taskPriority, setTaskPriority] = useState("Medium");
  const [taskDate, setTaskDate] = useState(today());
  const [taskFilter, setTaskFilter] = useState("All");
 
  const [habitTitle, setHabitTitle] = useState("");
  const [goalTitle, setGoalTitle] = useState("");
  const [goalCategory, setGoalCategory] = useState("Personal");
  const [selectedDate, setSelectedDate] = useState(today());
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const date = new Date();
    return new Date(date.getFullYear(), date.getMonth(), 1);
  });
  const [journalText, setJournalText] = useState(() => loadData("oliva-journal", {})[today()] || "");
 
  const dateKey = today();
  const navigation = [
    { name: "Overview", icon: "⌂" },
    { name: "Tasks", icon: "✓" },
    { name: "Calendar", icon: "▦" },
    { name: "Habits", icon: "✳" },
    { name: "Goals", icon: "◎" },
    { name: "Journal", icon: "✎" },
    { name: "Analytics", icon: "↗" },
  ];
 
  useEffect(() => localStorage.setItem("oliva-tasks", JSON.stringify(tasks)), [tasks]);
  useEffect(() => localStorage.setItem("oliva-habits", JSON.stringify(habits)), [habits]);
  useEffect(() => localStorage.setItem("oliva-goals", JSON.stringify(goals)), [goals]);
  useEffect(() => localStorage.setItem("oliva-journal", JSON.stringify(journal)), [journal]);
 
  const completedTasks = tasks.filter(task => task.done).length;
  const todayTasks = tasks.filter(task => task.date === dateKey);
  const completedToday = todayTasks.filter(task => task.done).length;
  const completedHabits = habits.filter(habit => habit.done).length;
  const overallProgress = tasks.length ? Math.round((completedTasks / tasks.length) * 100) : 0;
 
  const sortedTasks = useMemo(() => [...tasks].sort((a, b) =>
    String(a.date ?? "").localeCompare(String(b.date ?? ""))
  ), [tasks]);
 
  const upcomingTasks = sortedTasks
    .filter(task => !task.done && task.date >= dateKey)
    .slice(0, 5);
 
  const visibleTasks = taskFilter === "All"
    ? sortedTasks
    : sortedTasks.filter(task => taskFilter === "Completed" ? task.done : !task.done);
 
  const greeting = (() => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  })();
 
  const formattedDate = new Date().toLocaleDateString("en-US", {
    weekday: "long", month: "long", day: "numeric",
  });
 
  function addTask(event) {
    event.preventDefault();
    if (!taskTitle.trim()) return;
    setTasks(current => [...current, {
      id: Date.now(), title: taskTitle.trim(), category: taskCategory,
      priority: taskPriority, date: taskDate, done: false,
    }]);
    setTaskTitle("");
  }
 
  function toggleTask(id) {
    setTasks(current => current.map(task =>
      task.id === id ? { ...task, done: !task.done } : task
    ));
  }
 
  function deleteTask(id) {
    setTasks(current => current.filter(task => task.id !== id));
  }
 
  function addHabit(event) {
    event.preventDefault();
    if (!habitTitle.trim()) return;
    setHabits(current => [...current, { id: Date.now(), title: habitTitle.trim(), done: false }]);
    setHabitTitle("");
  }
 
  function toggleHabit(id) {
    setHabits(current => current.map(habit =>
      habit.id === id ? { ...habit, done: !habit.done } : habit
    ));
  }
 
  function addGoal(event) {
    event.preventDefault();
    if (!goalTitle.trim()) return;
    setGoals(current => [...current, {
      id: Date.now(), title: goalTitle.trim(), category: goalCategory, progress: 0,
    }]);
    setGoalTitle("");
  }
 
  function updateGoal(id, progress) {
    setGoals(current => current.map(goal =>
      goal.id === id ? { ...goal, progress: Number(progress) } : goal
    ));
  }
 
  function deleteGoal(id) {
    setGoals(current => current.filter(goal => goal.id !== id));
  }
 
  function saveJournal() {
    setJournal(current => ({ ...current, [dateKey]: journalText }));
  }
 
  const monthStart = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), 1);
  const monthOffset = (monthStart.getDay() + 6) % 7;
  const daysInMonth = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 0).getDate();
  const calendarCells = [
    ...Array(monthOffset).fill(null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ];
  while (calendarCells.length % 7 !== 0) calendarCells.push(null);
 
  const selectedDayTasks = tasks.filter(task => task.date === selectedDate);
 
  function changeMonth(direction) {
    setCalendarMonth(current => new Date(current.getFullYear(), current.getMonth() + direction, 1));
  }
 
  function dateForDay(day) {
    if (!day) return "";
    const year = calendarMonth.getFullYear();
    const month = String(calendarMonth.getMonth() + 1).padStart(2, "0");
    return `${year}-${month}-${String(day).padStart(2, "0")}`;
  }
 
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">O</div>
          <div className="brand-copy">
            <h1>OLIVA</h1>
            <span>YOUR LIFE, IN BALANCE</span>
          </div>
        </div>
 
        <p className="sidebar-label">WORKSPACE</p>
        <nav className="navigation" aria-label="Main navigation">
          {navigation.map(item => (
            <button
              key={item.name}
              className={`nav-item ${page === item.name ? "active" : ""}`}
              onClick={() => setPage(item.name)}
              type="button"
            >
              <span className="nav-icon">{item.icon}</span>
              <span>{item.name}</span>
              {page === item.name && <span className="nav-indicator" />}
            </button>
          ))}
        </nav>
 
        <div className="sidebar-bottom">
          <div className="sidebar-note">
            <span className="note-flower">✿</span>
            <p>Small steps create beautiful changes.</p>
          </div>
          <span className="version">OLIVA · PERSONAL SPACE</span>
        </div>
      </aside>
 
      <main className="main-content">
        <header className="topbar">
          <div>
            <p className="topbar-date">{formattedDate}</p>
            <h2>{page}</h2>
          </div>
          <div className="profile-circle" aria-label="Profile">O</div>
        </header>
 
        {page === "Overview" && (
          <section className="page-content">
            <div className="welcome-section">
              <div className="welcome-copy">
                <p className="eyebrow">YOUR PERSONAL SPACE</p>
                <h1>{greeting}, sunshine <span>✿</span></h1>
                <p>Make today a little more meaningful.</p>
              </div>
              <div className="welcome-decoration" aria-hidden="true">✳</div>
            </div>
 
            <div className="stats-grid">
              <div className="stat-card">
                <span className="stat-icon">✓</span>
                <p>Tasks completed</p>
                <h2>{completedTasks}<small> / {tasks.length}</small></h2>
              </div>
              <div className="stat-card">
                <span className="stat-icon">◷</span>
                <p>Today's tasks</p>
                <h2>{completedToday}<small> / {todayTasks.length}</small></h2>
              </div>
              <div className="stat-card">
                <span className="stat-icon">✳</span>
                <p>Habits completed</p>
                <h2>{completedHabits}<small> / {habits.length}</small></h2>
              </div>
              <div className="stat-card">
                <span className="stat-icon">◎</span>
                <p>Overall progress</p>
                <h2>{overallProgress}%</h2>
              </div>
            </div>
 
            <div className="dashboard-grid">
              <div className="panel">
                <div className="panel-heading">
                  <div>
                    <p className="eyebrow">STAY ON TRACK</p>
                    <h3>Upcoming tasks</h3>
                  </div>
                  <button className="text-button" onClick={() => setPage("Tasks")} type="button">
                    View all <span>↗</span>
                  </button>
                </div>
                <div className="task-list">
                  {upcomingTasks.length === 0 ? (
                    <p className="empty-message">No upcoming tasks. Enjoy your free time!</p>
                  ) : upcomingTasks.map(task => (
                    <div className="task-row" key={task.id}>
                      <button
                        className={`task-check ${task.done ? "checked" : ""}`}
                        onClick={() => toggleTask(task.id)}
                        aria-label={task.done ? "Mark task incomplete" : "Complete task"}
                        type="button"
                      >{task.done ? "✓" : ""}</button>
                      <div className="task-info">
                        <strong className={task.done ? "completed-text" : ""}>{task.title}</strong>
                        <span>{task.category} · {formatDate(task.date, { month: "short", day: "numeric" })}</span>
                      </div>
                      <span className={`priority ${String(task.priority || "low").toLowerCase()}`}>
                        {task.priority || "Low"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
 
              <div className="panel progress-panel">
                <p className="eyebrow">YOUR JOURNEY</p>
                <h3>Overall progress</h3>
                <div className="progress-ring" style={{ "--progress": `${overallProgress}%` }}>
                  <div><strong>{overallProgress}%</strong><span>completed</span></div>
                </div>
                <p className="progress-caption">Every little step counts. Keep going!</p>
              </div>
            </div>
          </section>
        )}
 
        {page === "Tasks" && (
          <section className="page-content">
            <div className="section-intro">
              <p className="eyebrow">GET THINGS DONE</p>
              <h1>Your tasks</h1>
              <p>One step at a time. You've got this.</p>
            </div>
 
            <div className="panel form-panel">
              <div className="panel-heading">
                <div><p className="eyebrow">MAKE IT HAPPEN</p><h3>Create a new task</h3></div>
              </div>
              <form className="task-form" onSubmit={addTask}>
                <label className="form-field task-title-field">
                  <span>Task name</span>
                  <input value={taskTitle} onChange={event => setTaskTitle(event.target.value)}
                    placeholder="What needs to be done?" required />
                </label>
                <label className="form-field">
                  <span>Category</span>
                  <select value={taskCategory} onChange={event => setTaskCategory(event.target.value)}>
                    <option>Personal</option><option>Learning</option><option>Work</option><option>Health</option>
                  </select>
                </label>
                <label className="form-field">
                  <span>Priority</span>
                  <select value={taskPriority} onChange={event => setTaskPriority(event.target.value)}>
                    <option>Low</option><option>Medium</option><option>High</option>
                  </select>
                </label>
                <label className="form-field">
                  <span>Due date</span>
                  <input type="date" value={taskDate} onChange={event => setTaskDate(event.target.value)} />
                </label>
                <button className="primary-button add-task-button" type="submit">＋ Add task</button>
              </form>
            </div>
 
            <div className="panel">
              <div className="panel-heading task-panel-heading">
                <div><p className="eyebrow">YOUR TO-DO LIST</p><h3>All tasks <span className="count-pill">{tasks.length}</span></h3></div>
                <div className="filter-tabs">
                  {["All", "Active", "Completed"].map(filter => (
                    <button key={filter} type="button"
                      className={taskFilter === filter ? "filter-tab selected" : "filter-tab"}
                      onClick={() => setTaskFilter(filter)}>{filter}</button>
                  ))}
                </div>
              </div>
              <div className="task-list detailed-task-list">
                {visibleTasks.length === 0 ? (
                  <p className="empty-message">Nothing here yet. Add a task or choose another filter.</p>
                ) : visibleTasks.map(task => (
                  <div className={`task-row detailed-task-row ${task.done ? "is-completed" : ""}`} key={task.id}>
                    <button className={`task-check ${task.done ? "checked" : ""}`}
                      onClick={() => toggleTask(task.id)} aria-label="Toggle task completion" type="button">
                      {task.done ? "✓" : ""}
                    </button>
                    <div className="task-info">
                      <strong className={task.done ? "completed-text" : ""}>{task.title}</strong>
                      <span>{task.category} <i>·</i> {formatDate(task.date, { month: "short", day: "numeric", year: "numeric" })}</span>
                    </div>
                    <span className={`priority ${String(task.priority || "low").toLowerCase()}`}>{task.priority || "Low"}</span>
                    <button className="delete-button" onClick={() => deleteTask(task.id)} aria-label={`Delete ${task.title}`} type="button">×</button>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}
 
        {page === "Calendar" && (
          <section className="page-content">
            <div className="section-intro">
              <p className="eyebrow">PLAN WITH INTENTION</p>
              <h1>Your calendar</h1>
              <p>A little structure can make room for a lot of good things.</p>
            </div>
            <div className="calendar-layout">
              <div className="panel calendar-panel">
                <div className="calendar-heading">
                  <div><p className="eyebrow">MONTHLY OVERVIEW</p><h3>{calendarMonth.toLocaleDateString("en-US", { month: "long", year: "numeric" })}</h3></div>
                  <div className="month-controls">
                    <button type="button" onClick={() => changeMonth(-1)} aria-label="Previous month">‹</button>
                    <button type="button" onClick={() => changeMonth(1)} aria-label="Next month">›</button>
                  </div>
                </div>
                <div className="calendar-grid">
                  {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(day => <div className="weekday" key={day}>{day}</div>)}
                  {calendarCells.map((day, index) => {
                    const value = dateForDay(day);
                    const dayTasks = day ? tasks.filter(task => task.date === value) : [];
                    const isToday = value === dateKey;
                    const isSelected = value === selectedDate;
                    return (
                      <button key={`${calendarMonth.getMonth()}-${index}`} type="button" disabled={!day}
                        className={`calendar-day ${isToday ? "today" : ""} ${isSelected ? "selected" : ""} ${dayTasks.length ? "has-tasks" : ""}`}
                        onClick={() => setSelectedDate(value)}>
                        <span>{day || ""}</span>
                        {dayTasks.length > 0 && <i aria-label={`${dayTasks.length} tasks`} />}
                      </button>
                    );
                  })}
                </div>
                <div className="calendar-legend"><span><i className="legend-today" /> Today</span><span><i className="legend-task" /> Has tasks</span></div>
              </div>
              <div className="panel selected-day-panel">
                <p className="eyebrow">YOUR SCHEDULE</p>
                <h3>{formatDate(selectedDate, { weekday: "long", month: "long", day: "numeric" })}</h3>
                <p className="selected-day-count">{selectedDayTasks.length} {selectedDayTasks.length === 1 ? "task" : "tasks"} planned</p>
                <div className="task-list">
                  {selectedDayTasks.length === 0 ? <p className="empty-message">Nothing planned for this day.</p> :
                    selectedDayTasks.map(task => (
                      <div className="task-row" key={task.id}>
                        <button className={`task-check ${task.done ? "checked" : ""}`} type="button"
                          onClick={() => toggleTask(task.id)} aria-label="Toggle task completion">{task.done ? "✓" : ""}</button>
                        <div className="task-info"><strong className={task.done ? "completed-text" : ""}>{task.title}</strong><span>{task.category}</span></div>
                        <span className={`priority ${String(task.priority || "low").toLowerCase()}`}>{task.priority || "Low"}</span>
                      </div>
                    ))}
                </div>
                <button className="secondary-button calendar-add-button" type="button" onClick={() => {
                  setTaskDate(selectedDate); setPage("Tasks");
                }}>＋ Add a task for this day</button>
              </div>
            </div>
          </section>
        )}
 
        {page === "Habits" && (
          <section className="page-content">
            <div className="section-intro"><p className="eyebrow">BUILD YOUR ROUTINE</p><h1>Daily habits</h1><p>Little routines, meaningful changes.</p></div>
            <div className="panel form-panel">
              <h3>Add a new habit</h3>
              <form className="inline-form" onSubmit={addHabit}>
                <input value={habitTitle} onChange={event => setHabitTitle(event.target.value)} placeholder="Enter a new habit..." required />
                <button className="primary-button" type="submit">＋ Add habit</button>
              </form>
            </div>
            <div className="panel">
              <div className="panel-heading"><div><p className="eyebrow">SHOW UP FOR YOURSELF</p><h3>Your habits</h3></div><span className="count-pill">{completedHabits} / {habits.length} done</span></div>
              <div className="task-list">
                {habits.length === 0 ? <p className="empty-message">Your habit list is waiting for its first addition.</p> :
                  habits.map(habit => (
                    <div className="task-row" key={habit.id}>
                      <button className={`task-check ${habit.done ? "checked" : ""}`} type="button" onClick={() => toggleHabit(habit.id)}>{habit.done ? "✓" : ""}</button>
                      <div className="task-info"><strong className={habit.done ? "completed-text" : ""}>{habit.title}</strong></div>
                      <span className={habit.done ? "habit-status done" : "habit-status"}>{habit.done ? "Completed" : "In progress"}</span>
                    </div>
                  ))}
              </div>
            </div>
          </section>
        )}
 
        {page === "Goals" && (
          <section className="page-content">
            <div className="section-intro"><p className="eyebrow">THINK BIG, START SMALL</p><h1>Your goals</h1><p>Turn your ideas into progress.</p></div>
            <div className="panel form-panel">
              <h3>Create a goal</h3>
              <form className="inline-form" onSubmit={addGoal}>
                <input value={goalTitle} onChange={event => setGoalTitle(event.target.value)} placeholder="What's your next goal?" required />
                <select value={goalCategory} onChange={event => setGoalCategory(event.target.value)}><option>Personal</option><option>Learning</option><option>Career</option><option>Health</option></select>
                <button className="primary-button" type="submit">＋ Add goal</button>
              </form>
            </div>
            <div className="goals-grid">
              {goals.length === 0 ? <div className="panel empty-message">Your next goal can start here.</div> :
                goals.map(goal => (
                  <div className="panel goal-card" key={goal.id}>
                    <div className="panel-heading"><div><span className="goal-category">{goal.category}</span><h3>{goal.title}</h3></div><button className="delete-button" type="button" onClick={() => deleteGoal(goal.id)} aria-label={`Delete ${goal.title}`}>×</button></div>
                    <div className="goal-progress-track"><div className="goal-progress-fill" style={{ width: `${goal.progress}%` }} /></div>
                    <div className="goal-progress-controls"><input type="range" min="0" max="100" value={goal.progress} onChange={event => updateGoal(goal.id, event.target.value)} aria-label={`Progress for ${goal.title}`} /><strong>{goal.progress}%</strong></div>
                  </div>
                ))}
            </div>
          </section>
        )}
 
        {page === "Journal" && (
          <section className="page-content">
            <div className="section-intro"><p className="eyebrow">A MOMENT FOR YOURSELF</p><h1>Daily journal</h1><p>Write it down. Let your thoughts breathe.</p></div>
            <div className="panel journal-panel">
              <p className="eyebrow">{formattedDate}</p><h3>What's on your mind today?</h3>
              <textarea className="journal-input" value={journalText} onChange={event => setJournalText(event.target.value)} placeholder="Today I feel... Today I learned..." rows="10" />
              <button className="primary-button" type="button" onClick={saveJournal}>Save my entry</button>
              <p className="journal-note">Your thoughts are saved privately in this browser.</p>
            </div>
          </section>
        )}
 
        {page === "Analytics" && (
          <section className="page-content">
            <div className="section-intro"><p className="eyebrow">LOOK HOW FAR YOU'VE COME</p><h1>Your progress</h1><p>A little reflection on your productivity.</p></div>
            <div className="stats-grid">
              <div className="stat-card"><span className="stat-icon">✓</span><p>Total tasks</p><h2>{tasks.length}</h2></div>
              <div className="stat-card"><span className="stat-icon">✳</span><p>Completed tasks</p><h2>{completedTasks}</h2></div>
              <div className="stat-card"><span className="stat-icon">◎</span><p>Active goals</p><h2>{goals.length}</h2></div>
              <div className="stat-card"><span className="stat-icon">◷</span><p>Habits completed</p><h2>{completedHabits}</h2></div>
            </div>
            <div className="panel analytics-panel">
              <p className="eyebrow">YOUR OVERALL PROGRESS</p><h3>{overallProgress}% of all tasks completed</h3>
              <div className="goal-progress-track"><div className="goal-progress-fill" style={{ width: `${overallProgress}%` }} /></div>
              <p className="progress-caption">Progress is progress, no matter how small.</p>
            </div>
          </section>
        )}
        <footer className="app-footer">Make space for what matters. <span>✿</span></footer>
      </main>
    </div>
  );
}
 
export default App;
 
