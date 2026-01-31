import { useState, useCallback } from 'react'
import './App.css'

const STATUS_ACTIVE = 'Активная задача'
const STATUS_COMPLETED = 'Задача выполнена'
const STATUS_CANCELLED = 'Задача отменена'

const STATUS_OPTIONS = [STATUS_ACTIVE, STATUS_COMPLETED, STATUS_CANCELLED]

const FILTER_ALL = 'all'
const FILTER_ACTIVE = 'active'
const FILTER_COMPLETED = 'completed'

const statusToClass = (status) => {
  if (status === STATUS_ACTIVE) return 'active'
  if (status === STATUS_COMPLETED) return 'completed'
  if (status === STATUS_CANCELLED) return 'cancelled'
  return 'active'
}

const isCompletedStatus = (status) =>
  status === STATUS_COMPLETED || status === STATUS_CANCELLED

function AddTaskPopup({ onClose, onAdd }) {
  const [description, setDescription] = useState('')
  const [status, setStatus] = useState(STATUS_ACTIVE)
  const [deadline, setDeadline] = useState('')
  const [errors, setErrors] = useState({})

  const validate = useCallback(() => {
    const next = {}
    if (!description.trim()) next.description = 'Укажите описание'
    if (!status) next.status = 'Укажите статус'
    if (!deadline.trim()) next.deadline = 'Укажите дедлайн'
    setErrors(next)
    return Object.keys(next).length === 0
  }, [description, status, deadline])

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!validate()) return
    onAdd({
      description: description.trim(),
      status,
      deadline: deadline.trim(),
    })
    onClose()
  }

  return (
    <div className="overlay" onClick={onClose}>
      <div className="popup" onClick={(e) => e.stopPropagation()}>
        <h2 className="popup-title">Добавить новую задачу</h2>
        <button type="button" className="popup-close" onClick={onClose} aria-label="Закрыть">
          ×
        </button>
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <label htmlFor="popup-desc">Описание</label>
            <input
              id="popup-desc"
              type="text"
              placeholder="Введите описание"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              onBlur={() => setErrors((e) => ({ ...e, description: undefined }))}
            />
          </div>
          {errors.description && <p className="form-error">{errors.description}</p>}
          <div className="form-row">
            <label htmlFor="popup-status">Статус</label>
            <select
              id="popup-status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className={status === STATUS_ACTIVE ? 'status-active' : ''}
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>
          {errors.status && <p className="form-error">{errors.status}</p>}
          <div className="form-row">
            <label htmlFor="popup-deadline">Дедлайн</label>
            <input
              id="popup-deadline"
              type="text"
              placeholder="Укажите дедлайн"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              onBlur={() => setErrors((e) => ({ ...e, deadline: undefined }))}
            />
          </div>
          {errors.deadline && <p className="form-error">{errors.deadline}</p>}
          <button type="submit" className="popup-submit">
            Добавить задачу
          </button>
        </form>
      </div>
    </div>
  )
}

function EditableCell({ value, field, onSave, statusClass }) {
  const [editing, setEditing] = useState(false)
  const [editValue, setEditValue] = useState(value)

  const handleBlur = () => {
    const trimmed = typeof editValue === 'string' ? editValue.trim() : editValue
    if (trimmed === '' || trimmed === value) {
      setEditValue(value)
      setEditing(false)
      return
    }
    onSave(trimmed)
    setEditValue(trimmed)
    setEditing(false)
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.target.blur()
    }
  }

  if (field === 'status') {
    if (!editing) {
      return (
        <div
          className={`status-badge ${statusClass}`}
          onClick={() => {
            setEditing(true)
            setEditValue(value)
          }}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && setEditing(true)}
        >
          <span>{value}</span>
          <span className="chevron">▼</span>
        </div>
      )
    }
    return (
      <select
        className="status-dropdown"
        value={editValue}
        onChange={(e) => setEditValue(e.target.value)}
        onBlur={() => {
          if (editValue) onSave(editValue)
          setEditing(false)
        }}
        autoFocus
      >
        {STATUS_OPTIONS.map((opt) => (
          <option key={opt} value={opt}>{opt}</option>
        ))}
      </select>
    )
  }

  if (!editing) {
    return (
      <span
        onClick={() => {
          setEditing(true)
          setEditValue(value)
        }}
        style={{ cursor: 'text' }}
      >
        {value}
      </span>
    )
  }

  return (
    <input
      type="text"
      className="cell-edit"
      value={editValue}
      onChange={(e) => setEditValue(e.target.value)}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
      autoFocus
    />
  )
}

function App() {
  const [tasks, setTasks] = useState([
    { id: 1, description: 'Выполнить ЛР7', status: STATUS_ACTIVE, deadline: '18.02.2025' },
    { id: 2, description: 'Сдать курсач по БД', status: STATUS_COMPLETED, deadline: '27.02.2026' },
    { id: 3, description: 'Найти работу', status: STATUS_COMPLETED, deadline: '27.02.2026' },
  ])
  const [filter, setFilter] = useState(FILTER_ALL)
  const [showPopup, setShowPopup] = useState(false)
  const [nextId, setNextId] = useState(4)

  const filteredTasks = tasks.filter((t) => {
    if (filter === FILTER_ALL) return true
    if (filter === FILTER_ACTIVE) return t.status === STATUS_ACTIVE
    if (filter === FILTER_COMPLETED) return isCompletedStatus(t.status)
    return true
  })

  const addTask = (task) => {
    setTasks((prev) => [...prev, { ...task, id: nextId }])
    setNextId((id) => id + 1)
  }

  const deleteTask = (id) => {
    setTasks((prev) => prev.filter((t) => t.id !== id))
  }

  const updateTask = (id, field, value) => {
    if (value === '') return
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, [field]: value } : t))
    )
  }

  const isUrgentDeadline = (deadline) => {
    const match = deadline.match(/(\d{2})\.(\d{2})\.(\d{4})/)
    if (!match) return false
    const [, d, m, y] = match
    const taskDate = new Date(parseInt(y), parseInt(m) - 1, parseInt(d))
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    taskDate.setHours(0, 0, 0, 0)
    return taskDate < today
  }

  return (
    <div className="app">
      <header className="header">
        <nav className="filters">
          <button
            type="button"
            className={`filter-btn ${filter === FILTER_ALL ? 'active' : ''}`}
            onClick={() => setFilter(FILTER_ALL)}
          >
            Все задачи
          </button>
          <button
            type="button"
            className={`filter-btn ${filter === FILTER_ACTIVE ? 'active' : ''}`}
            onClick={() => setFilter(FILTER_ACTIVE)}
          >
            Активные задачи
          </button>
          <button
            type="button"
            className={`filter-btn ${filter === FILTER_COMPLETED ? 'active' : ''}`}
            onClick={() => setFilter(FILTER_COMPLETED)}
          >
            Выполненные задачи
          </button>
        </nav>
      </header>

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Описание</th>
              <th>Статус</th>
              <th>Дедлайн</th>
              <th style={{ width: 48 }} />
            </tr>
          </thead>
          <tbody>
            {filteredTasks.map((task) => (
              <tr key={task.id}>
                <td>
                  <EditableCell
                    value={task.description}
                    field="description"
                    onSave={(v) => updateTask(task.id, 'description', v)}
                  />
                </td>
                <td>
                  <EditableCell
                    value={task.status}
                    field="status"
                    statusClass={statusToClass(task.status)}
                    onSave={(v) => updateTask(task.id, 'status', v)}
                  />
                </td>
                <td>
                  <span className={isUrgentDeadline(task.deadline) ? 'deadline-urgent' : ''}>
                    <EditableCell
                      value={task.deadline}
                      field="deadline"
                      onSave={(v) => updateTask(task.id, 'deadline', v)}
                    />
                  </span>
                </td>
                <td>
                  <div className="row-actions">
                    <button
                      type="button"
                      className="delete-btn"
                      onClick={() => deleteTask(task.id)}
                      aria-label="Удалить задачу"
                    >
                      🗑
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <button
        type="button"
        className="add-task-btn"
        onClick={() => setShowPopup(true)}
      >
        Добавить задачу
      </button>

      {showPopup && (
        <AddTaskPopup
          onClose={() => setShowPopup(false)}
          onAdd={addTask}
        />
      )}
    </div>
  )
}

export default App
