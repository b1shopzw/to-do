import { useEffect, useState, useRef } from "react";
import API from "../api";
import { useNavigate } from "react-router-dom";
import AccountTypeModal from "../components/AccountTypeModal";

interface Task {
  id: string;
  title: string;
  completed: boolean;
  priority: string;
  due_date: string | null;
  description: string;
  user: string;
}

export default function Protected() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [username, setUsername] = useState<string>("");
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [dueDate, setDueDate] = useState("");
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [isPriorityOpen, setIsPriorityOpen] = useState(false);
  const [showSplash, setShowSplash] = useState(true);
  const [isFading, setIsFading] = useState(false);
  const [alert, setAlert] = useState<{ show: boolean; title: string; message: string; onConfirm: () => void } | null>(null);
  const [showAccountType, setShowAccountType] = useState(false);
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);

  const fetchTasks = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await API.get<Task[]>("/tasks", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTasks(response.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    const verify = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          navigate("/");
          return;
        }

        const response = await API.get<{ message: string; user: string; account_type: string | null }>("/protected", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        
        setUsername(response.data.user);
        fetchTasks();
        
        if (!response.data.account_type) {
          setShowAccountType(true);
        }

        // Hide splash after 2 seconds
        setTimeout(() => {
          setIsFading(true);
          setTimeout(() => setShowSplash(false), 800);
        }, 1500);
      } catch {
        navigate("/");
      }
    };

    verify();
  }, [navigate]);

  const handleTypeSelect = async (type: string) => {
    try {
      const token = localStorage.getItem("token");
      await API.put("/user/account-type", { account_type: type }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setShowAccountType(false);
    } catch (err) {
      console.error("Failed to update account type", err);
    }
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    try {
      const token = localStorage.getItem("token");
      await API.post("/tasks", { 
        title: newTaskTitle,
        priority: priority,
        due_date: dueDate || null,
        description: description
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setNewTaskTitle("");
      setDescription("");
      setPriority("Medium");
      setDueDate("");
      fetchTasks();
      inputRef.current?.focus();
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleComplete = async (task: Task) => {
    try {
      const token = localStorage.getItem("token");
      await API.put(`/tasks/${task.id}`, { completed: !task.completed }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchTasks();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    setAlert({
      show: true,
      title: "Delete Task?",
      message: "This action cannot be undone. Are you sure you want to remove this task?",
      onConfirm: async () => {
        try {
          const token = localStorage.getItem("token");
          await API.delete(`/tasks/${taskId}`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          fetchTasks();
          setAlert(null);
        } catch (err) {
          console.error(err);
        }
      }
    });
  };

  const logout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  const filteredTasks = tasks.filter(t => {
    const matchesFilter = filter === "All" || (filter === "Active" ? !t.completed : t.completed);
    const matchesSearch = t.title.toLowerCase().includes(search.toLowerCase()) || 
                          t.description.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const stats = {
    total: tasks.length,
    completed: tasks.filter(t => t.completed).length,
    pending: tasks.filter(t => !t.completed).length
  };

  return (
    <>
      {showSplash && (
        <div className={`splash-overlay ${isFading ? 'fade-out' : ''}`}>
          <div className="splash-content">
            <h1 className="splash-title">Welcome Back, {username || 'User'}</h1>
            <p className="splash-subtitle">Initializing your workspace</p>
          </div>
        </div>
      )}
      <div className="container" style={{ maxWidth: "500px" }}>
      <h1>Dashboard</h1>
      <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '32px' }}>Hello, {username}</p>
      
      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-value">{stats.total}</span>
          <span className="stat-label">Total</span>
        </div>
        <div className="stat-card">
          <span className="stat-value" style={{ color: "var(--success)" }}>{stats.completed}</span>
          <span className="stat-label">Done</span>
        </div>
        <div className="stat-card">
          <span className="stat-value" style={{ color: "var(--priority-medium)" }}>{stats.pending}</span>
          <span className="stat-label">To Do</span>
        </div>
      </div>
      
      <div className="tasks-container">
        <form onSubmit={handleCreateTask} className="task-form-extended">
          <input 
            ref={inputRef}
            type="text" 
            value={newTaskTitle} 
            onChange={(e) => setNewTaskTitle(e.target.value)} 
            placeholder="What needs to be done?" 
            style={{ marginBottom: "12px" }}
          />
          <textarea 
            value={description} 
            onChange={(e) => setDescription(e.target.value)} 
            placeholder="Add a description (optional)..." 
            style={{ 
              width: "100%", 
              padding: "14px 16px", 
              borderRadius: "8px", 
              background: "var(--input-bg)", 
              border: "1px solid var(--border-color)", 
              color: "var(--text-main)", 
              fontSize: "15px", 
              marginBottom: "12px",
              resize: "vertical",
              minHeight: "80px",
              outline: "none",
              fontFamily: "inherit",
              boxSizing: "border-box"
            }}
          />
          <div className="form-row">
            <div className="custom-select-container">
              <div 
                className="custom-select-trigger" 
                onClick={() => setIsPriorityOpen(!isPriorityOpen)}
              >
                <span>{priority} Priority</span>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ transform: isPriorityOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}>
                  <polyline points="6 9 12 15 18 9"></polyline>
                </svg>
              </div>
              {isPriorityOpen && (
                <div className="custom-select-options">
                  {["Low", "Medium", "High"].map(opt => (
                    <div 
                      key={opt}
                      className={`custom-option ${priority === opt ? 'selected' : ''}`}
                      onClick={() => {
                        setPriority(opt);
                        setIsPriorityOpen(false);
                      }}
                    >
                      {opt} Priority
                    </div>
                  ))}
                </div>
              )}
            </div>
            <input 
              type="date" 
              className="form-select" 
              value={dueDate} 
              onChange={(e) => setDueDate(e.target.value)}
              style={{ flex: 1, marginTop: 0 }}
            />
          </div>
          <button type="submit" className="btn-primary" style={{ marginTop: "8px" }}>Add Task</button>
        </form>

        <div className="filter-bar" style={{ flexDirection: "column", gap: "12px", alignItems: "stretch" }}>
          <input 
            type="text" 
            placeholder="Search tasks..." 
            value={search} 
            onChange={(e) => setSearch(e.target.value)}
            style={{ padding: "10px", fontSize: "14px", height: "40px" }}
          />
          <div className="filter-group" style={{ justifyContent: "center" }}>
            {["All", "Active", "Completed"].map(f => (
              <button 
                key={f} 
                className={`filter-btn ${filter === f ? 'active' : ''}`}
                onClick={() => setFilter(f)}
                style={{ flex: 1 }}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <ul className="task-list">
          {filteredTasks.map(task => (
            <li key={task.id} className={`task-item ${task.completed ? 'completed' : ''}`}>
              <div className="task-item-content" onClick={() => handleToggleComplete(task)}>
                <div className="task-checkbox">
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="2.5 6 4.5 8 9.5 3.5"></polyline>
                  </svg>
                </div>
                <div style={{ display: "flex", flexDirection: "column" }}>
                  <span className="task-title">{task.title}</span>
                  {task.description && (
                    <p style={{ fontSize: "12px", color: "var(--text-muted)", margin: "4px 0 8px 0", lineHeight: "1.4" }}>
                      {task.description}
                    </p>
                  )}
                  <div className="task-meta">
                    <span className={`priority-badge priority-${task.priority.toLowerCase()}`}>
                      {task.priority}
                    </span>
                    {task.due_date && (
                      <span className="task-due-date">
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
                        {new Date(task.due_date).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <button 
                onClick={() => handleDeleteTask(task.id)} 
                className="delete-btn"
              >
                Delete
              </button>
            </li>
          ))}
          {filteredTasks.length === 0 && (
            <div className="empty-state">No {filter.toLowerCase()} tasks found.</div>
          )}
        </ul>
      </div>

      <button onClick={logout} className="logout-btn">Logout</button>

      {showAccountType && <AccountTypeModal onSelect={handleTypeSelect} />}

      {alert && (
        <div className="alert-overlay">
          <div className="alert-card">
            <div className="alert-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
                <line x1="12" y1="9" x2="12" y2="13"></line>
                <line x1="12" y1="17" x2="12.01" y2="17"></line>
              </svg>
            </div>
            <h3 className="alert-title">{alert.title}</h3>
            <p className="alert-message">{alert.message}</p>
            <div className="alert-actions">
              <button className="alert-btn-cancel" onClick={() => setAlert(null)}>Cancel</button>
              <button className="alert-btn-confirm" onClick={alert.onConfirm}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
    </>
  );
}
