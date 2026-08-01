import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import TaskForm from '../components/TaskForm';
import TaskItem from '../components/TaskItem';

export default function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { user, logout } = useAuth();

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const res = await api.get('/tasks');
        setTasks(res.data);
      } catch (err) {
        setError('Failed to load tasks');
      } finally {
        setLoading(false);
      }
    };
    fetchTasks();
  }, []);

  const handleAdd = async (newTask) => {
    const res = await api.post('/tasks', newTask);
    setTasks((prev) => [res.data, ...prev]);
  };

  const handleToggle = async (task) => {
    const res = await api.put(`/tasks/${task._id}`, {
      completed: !task.completed,
    });
    setTasks((prev) => prev.map((t) => (t._id === task._id ? res.data : t)));
  };

  const handleDelete = async (id) => {
    await api.delete(`/tasks/${id}`);
    setTasks((prev) => prev.filter((t) => t._id !== id));
  };

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>My Tasks</h1>
        <div>
          <span>Hi, {user?.name || user?.email}</span>
          <button onClick={logout}>Logout</button>
        </div>
      </header>

      <TaskForm onAdd={handleAdd} />

      {loading && <p>Loading tasks...</p>}
      {error && <p className="error">{error}</p>}
      {!loading && tasks.length === 0 && <p>No tasks yet — add one above.</p>}

      <ul className="task-list">
        {tasks.map((task) => (
          <TaskItem
            key={task._id}
            task={task}
            onToggle={handleToggle}
            onDelete={handleDelete}
          />
        ))}
      </ul>
    </div>
  );
}
