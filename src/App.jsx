
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  LayoutDashboard, ListTodo, Target, CalendarDays,
  Wallet, BarChart3, Settings, Bell, Plus,
  ArrowUpRight, Clock3, Flame, CheckCircle2,
  Circle, Trash2, Sparkles, Menu, X, Flag,
  Trophy, ChevronLeft, ChevronRight, Pencil,
  CalendarPlus
} from 'lucide-react'
import './App.css'

const initialHabits = [
  { id: 1, title: 'Read for 20 minutes', category: 'Learning', completedDates: [] },
  { id: 2, title: 'Practice coding', category: 'Career', completedDates: [] },
  { id: 3, title: 'Drink enough water', category: 'Health', completedDates: [] },
]

const initialTasks = [
  { id: 1, title: 'Complete React practice', time: '09:00 AM', done: true, tag: 'Learning' },
  { id: 2, title: 'Work on portfolio project', time: '11:30 AM', done: false, tag: 'Development' },
  { id: 3, title: 'Practice Python problems', time: '02:00 PM', done: false, tag: 'Coding' },
  { id: 4, title: 'Read for 30 minutes', time: '06:00 PM', done: false, tag: 'Personal' },
]

const initialGoals = [
  { id: 1, title: 'Build a standout portfolio', category: 'Career', date: '2027-03-31', progress: 65 },
  { id: 2, title: 'Master Python and DSA', category: 'Learning', date: '2027-02-28', progress: 35 },
]

const navigation = [
  { name: 'Overview', icon: LayoutDashboard },
  { name: 'My Tasks', icon: ListTodo },
  { name: 'Habits', icon: Flame },
  { name: 'Goals', icon: Target },
  { name: 'Calendar', icon: CalendarDays },
  { name: 'Expenses', icon: Wallet },
  { name: 'Analytics', icon: BarChart3 },
]

const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

function readStorage(key, fallback) {
  try {
    const saved = localStorage.getItem(key)
    return saved ? JSON.parse(saved) : fallback
  } catch {
    return fallback
  }
}

function dateKey(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function getHabitStreak(completedDates) {
  const completed = new Set(completedDates)
  const today = new Date()

  if (!completed.has(dateKey(today))) {
    today.setDate(today.getDate() - 1)
  }

  let streak = 0

  while (completed.has(dateKey(today))) {
    streak++
    today.setDate(today.getDate() - 1)
  }

  return streak
}

function App() {
  const [activePage, setActivePage] = useState(() => readStorage('lifeos-settings', { startPage: 'Overview' }).startPage || 'Overview')

  const [tasks, setTasks] = useState(() =>
    readStorage('lifeos-tasks', initialTasks)
  )

  const [goals, setGoals] = useState(() =>
    readStorage('lifeos-goals', initialGoals)
  )

  const [habits, setHabits] = useState(() =>
    readStorage('lifeos-habits', initialHabits)
  )

  // EXPENSES
  const [transactions, setTransactions] = useState(() =>
    readStorage('lifeos-transactions', [])
  )

  const [transactionTitle, setTransactionTitle] = useState('')
  const [transactionAmount, setTransactionAmount] = useState('')
  const [transactionType, setTransactionType] = useState('Expense')
  const [transactionCategory, setTransactionCategory] = useState('Food')
  const [transactionDate, setTransactionDate] = useState(dateKey())

  const [monthlyBudget, setMonthlyBudget] = useState(() =>
    readStorage('lifeos-monthly-budget', 10000)
  )

  const [editingTransaction, setEditingTransaction] = useState(null)

  // CALENDAR
  const [events, setEvents] = useState(() =>
    readStorage('lifeos-events', [])
  )

  const [calendarMonth, setCalendarMonth] = useState(() => {
    const today = new Date()
    return new Date(today.getFullYear(), today.getMonth(), 1)
  })

  const [selectedDate, setSelectedDate] = useState(dateKey())
  const [eventTitle, setEventTitle] = useState('')
  const [eventTime, setEventTime] = useState('09:00')
  const [eventCategory, setEventCategory] = useState('Personal')
  const [editingEvent, setEditingEvent] = useState(null)

  // TASK FORM
  const [newTask, setNewTask] = useState('')
  const [newTaskDate, setNewTaskDate] = useState(dateKey())

  // GOAL FORM
  const [newGoal, setNewGoal] = useState('')
  const [goalCategory, setGoalCategory] = useState('Personal')
  const [goalDate, setGoalDate] = useState('')

  // HABIT FORM
  const [newHabit, setNewHabit] = useState('')
  const [habitCategory, setHabitCategory] = useState('Personal')

  // FOCUS MODE
  const [focusMode, setFocusMode] = useState('focus')
  const [remainingSeconds, setRemainingSeconds] = useState(25 * 60)
  const [isRunning, setIsRunning] = useState(false)

  const [focusSessions, setFocusSessions] = useState(() =>
    readStorage('lifeos-focus-sessions', 0)
  )

  const focusDurations = {
    focus: 25 * 60,
    short: 5 * 60,
    long: 15 * 60
  }

  // GENERAL UI
  const [clock, setClock] = useState(new Date())
  const [menuOpen, setMenuOpen] = useState(false)
  const [dark, setDark] = useState(() => readStorage('lifeos-theme', 'dark') === 'dark')
  const [profileSettings, setProfileSettings] = useState(() => readStorage('lifeos-profile', { name: 'My Workspace', email: '', photo: '' }))
  const [appSettings, setAppSettings] = useState(() => readStorage('lifeos-settings', { taskReminders: true, habitReminders: true, eventReminders: true, goalReminders: true, startPage: 'Overview', weekStarts: 'Monday' }))
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [readNotificationIds, setReadNotificationIds] = useState(() =>
    readStorage('lifeos-read-notifications', [])
  )

  const todayKey = dateKey()
  const calendarWeekdays = appSettings.weekStarts === 'Sunday'
    ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
    : weekdays

  // SAVE DATA
  useEffect(() => {
    localStorage.setItem('lifeos-tasks', JSON.stringify(tasks))
  }, [tasks])

  useEffect(() => {
    localStorage.setItem('lifeos-goals', JSON.stringify(goals))
  }, [goals])

  useEffect(() => {
    localStorage.setItem('lifeos-habits', JSON.stringify(habits))
  }, [habits])

  useEffect(() => {
    localStorage.setItem('lifeos-focus-sessions', JSON.stringify(focusSessions))
  }, [focusSessions])

  useEffect(() => {
    localStorage.setItem('lifeos-events', JSON.stringify(events))
  }, [events])

  useEffect(() => {
    localStorage.setItem('lifeos-transactions', JSON.stringify(transactions))
  }, [transactions])

  useEffect(() => {
    localStorage.setItem('lifeos-monthly-budget', JSON.stringify(monthlyBudget))
  }, [monthlyBudget])

  useEffect(() => {
    localStorage.setItem('lifeos-read-notifications', JSON.stringify(readNotificationIds))
  }, [readNotificationIds])

  useEffect(() => {
    localStorage.setItem('lifeos-theme', JSON.stringify(dark ? 'dark' : 'light'))
  }, [dark])

  useEffect(() => {
    localStorage.setItem('lifeos-profile', JSON.stringify(profileSettings))
  }, [profileSettings])

  useEffect(() => {
    localStorage.setItem('lifeos-settings', JSON.stringify(appSettings))
  }, [appSettings])

  // CLOCK
  useEffect(() => {
    const timer = setInterval(() => setClock(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  // FOCUS TIMER
  useEffect(() => {
    if (!isRunning) return

    const timer = setInterval(() => {
      setRemainingSeconds(seconds => Math.max(0, seconds - 1))
    }, 1000)

    return () => clearInterval(timer)
  }, [isRunning])

  useEffect(() => {
    if (isRunning && remainingSeconds === 0) {
      setIsRunning(false)

      if (focusMode === 'focus') {
        setFocusSessions(current => current + 1)
      }
    }
  }, [remainingSeconds, isRunning, focusMode])

  // EXPENSE CALCULATIONS
  const currentMonth = todayKey.slice(0, 7)

  const monthlyTransactions = transactions.filter(item =>
    item.date?.startsWith(currentMonth)
  )

  const monthlyIncome = monthlyTransactions
    .filter(item => item.type === 'Income')
    .reduce((sum, item) => sum + Number(item.amount), 0)

  const monthlyExpenses = monthlyTransactions
    .filter(item => item.type === 'Expense')
    .reduce((sum, item) => sum + Number(item.amount), 0)

  const monthlyBalance = monthlyIncome - monthlyExpenses
  const budgetRemaining = monthlyBudget - monthlyExpenses

  const expensePercentage = monthlyBudget > 0
    ? Math.min((monthlyExpenses / monthlyBudget) * 100, 100)
    : 0

  const categoryExpenses = [
    'Food', 'Travel', 'Shopping', 'Education',
    'Bills', 'Health', 'Entertainment', 'Other'
  ].map(category => ({
    category,
    amount: monthlyTransactions
      .filter(item =>
        item.type === 'Expense' && item.category === category
      )
      .reduce((sum, item) => sum + Number(item.amount), 0)
  })).filter(item => item.amount > 0)

  const totalIncome = transactions
    .filter(item => item.type === 'Income')
    .reduce((sum, item) => sum + Number(item.amount), 0)

  const totalExpenses = transactions
    .filter(item => item.type === 'Expense')
    .reduce((sum, item) => sum + Number(item.amount), 0)

  // DASHBOARD CALCULATIONS
  const completed = tasks.filter(task => task.done).length

  const progress = tasks.length
    ? Math.round((completed / tasks.length) * 100)
    : 0

  const activeGoals = goals.filter(goal => goal.progress < 100).length

  const completedHabits = habits.filter(habit =>
    habit.completedDates.includes(todayKey)
  ).length

  const habitProgress = habits.length
    ? Math.round((completedHabits / habits.length) * 100)
    : 0

  const weekDays = Array.from({ length: 7 }, (_, index) => {
    const date = new Date()
    date.setDate(date.getDate() - (6 - index))

    return {
      key: dateKey(date),
      label: date.toLocaleDateString('en-US', { weekday: 'short' }),
      day: date.getDate()
    }
  })

  // TASK FUNCTIONS
  const addTask = (e) => {
    e.preventDefault()
    if (!newTask.trim()) return

    setTasks(current => [...current, {
      id: Date.now(),
      title: newTask.trim(),
      time: 'Anytime',
      date: newTaskDate,
      done: false,
      tag: 'Personal'
    }])

    setNewTask('')
    setNewTaskDate(todayKey)
  }

  const toggleTask = (id) => {
    setTasks(current => current.map(task =>
      task.id === id ? { ...task, done: !task.done } : task
    ))
  }

  const deleteTask = (id) => {
    setTasks(current => current.filter(task => task.id !== id))
  }

  // GOAL FUNCTIONS
  const addGoal = (e) => {
    e.preventDefault()
    if (!newGoal.trim() || !goalDate) return

    setGoals(current => [...current, {
      id: Date.now(),
      title: newGoal.trim(),
      category: goalCategory,
      date: goalDate,
      progress: 0
    }])

    setNewGoal('')
    setGoalCategory('Personal')
    setGoalDate('')
  }

  const updateGoalProgress = (id, value) => {
    setGoals(current => current.map(goal =>
      goal.id === id
        ? { ...goal, progress: Number(value) }
        : goal
    ))
  }

  const deleteGoal = (id) => {
    setGoals(current => current.filter(goal => goal.id !== id))
  }

  // HABIT FUNCTIONS
  const addHabit = (e) => {
    e.preventDefault()
    if (!newHabit.trim()) return

    setHabits(current => [...current, {
      id: Date.now(),
      title: newHabit.trim(),
      category: habitCategory,
      completedDates: []
    }])

    setNewHabit('')
    setHabitCategory('Personal')
  }

  const toggleHabit = (id) => {
    setHabits(current => current.map(habit => {
      if (habit.id !== id) return habit

      const alreadyDone = habit.completedDates.includes(todayKey)

      return {
        ...habit,
        completedDates: alreadyDone
          ? habit.completedDates.filter(date => date !== todayKey)
          : [...habit.completedDates, todayKey]
      }
    }))
  }

  const deleteHabit = (id) => {
    setHabits(current => current.filter(habit => habit.id !== id))
  }

  // FOCUS FUNCTIONS
  const changeFocusMode = (mode) => {
    setIsRunning(false)
    setFocusMode(mode)
    setRemainingSeconds(focusDurations[mode])
  }

  const resetFocusTimer = () => {
    setIsRunning(false)
    setRemainingSeconds(focusDurations[focusMode])
  }

  const formatTimer = () => {
    const minutes = Math.floor(remainingSeconds / 60)
    const seconds = remainingSeconds % 60

    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
  }

  // EXPENSE FUNCTIONS
  const addTransaction = (e) => {
    e.preventDefault()

    if (
      !transactionTitle.trim() ||
      !transactionAmount ||
      Number(transactionAmount) <= 0
    ) return

    const transaction = {
      id: editingTransaction || Date.now(),
      title: transactionTitle.trim(),
      amount: Number(transactionAmount),
      type: transactionType,
      category: transactionCategory,
      date: transactionDate
    }

    if (editingTransaction) {
      setTransactions(current =>
        current.map(item =>
          item.id === editingTransaction ? transaction : item
        )
      )
    } else {
      setTransactions(current => [...current, transaction])
    }

    resetTransactionForm()
  }

  const resetTransactionForm = () => {
    setTransactionTitle('')
    setTransactionAmount('')
    setTransactionType('Expense')
    setTransactionCategory('Food')
    setTransactionDate(dateKey())
    setEditingTransaction(null)
  }

  const editTransaction = (item) => {
    setTransactionTitle(item.title)
    setTransactionAmount(String(item.amount))
    setTransactionType(item.type)
    setTransactionCategory(item.category)
    setTransactionDate(item.date)
    setEditingTransaction(item.id)
  }

  const deleteTransaction = (id) => {
    setTransactions(current =>
      current.filter(item => item.id !== id)
    )
  }

  // CALENDAR FUNCTIONS
  const changeMonth = (amount) => {
    setCalendarMonth(current =>
      new Date(current.getFullYear(), current.getMonth() + amount, 1)
    )
  }

  const calendarDays = () => {
    const year = calendarMonth.getFullYear()
    const month = calendarMonth.getMonth()

    const firstDay = new Date(year, month, 1)
    const startOffset = appSettings.weekStarts === 'Sunday'
      ? firstDay.getDay()
      : (firstDay.getDay() + 6) % 7
    const daysInMonth = new Date(year, month + 1, 0).getDate()

    const cells = []

    for (let i = 0; i < startOffset; i++) {
      cells.push(null)
    }

    for (let day = 1; day <= daysInMonth; day++) {
      cells.push(dateKey(new Date(year, month, day)))
    }

    return cells
  }

  const addOrUpdateEvent = (e) => {
    e.preventDefault()
    if (!eventTitle.trim()) return

    if (editingEvent) {
      setEvents(current => current.map(event =>
        event.id === editingEvent
          ? {
              ...event,
              title: eventTitle.trim(),
              date: selectedDate,
              time: eventTime,
              category: eventCategory
            }
          : event
      ))
    } else {
      setEvents(current => [...current, {
        id: Date.now(),
        title: eventTitle.trim(),
        date: selectedDate,
        time: eventTime,
        category: eventCategory
      }])
    }

    cancelEventEdit()
  }

  const editEvent = (event) => {
    setSelectedDate(event.date)
    setEventTitle(event.title)
    setEventTime(event.time)
    setEventCategory(event.category)
    setEditingEvent(event.id)
  }

  const deleteEvent = (id) => {
    setEvents(current => current.filter(event => event.id !== id))

    if (editingEvent === id) {
      cancelEventEdit()
    }
  }

  const cancelEventEdit = () => {
    setEditingEvent(null)
    setEventTitle('')
    setEventTime('09:00')
    setEventCategory('Personal')
  }

  const selectedEvents = events
    .filter(event => event.date === selectedDate)
    .sort((a, b) => a.time.localeCompare(b.time))

  const selectedTasks = tasks.filter(task => task.date === selectedDate)

  const upcomingEvents = [...events]
    .filter(event => event.date >= todayKey)
    .sort((a, b) =>
      a.date.localeCompare(b.date) || a.time.localeCompare(b.time)
    )
    .slice(0, 5)

  // ANALYTICS DATA
  const completedGoals = goals.filter(goal => Number(goal.progress) === 100).length
  const averageGoalProgress = goals.length
    ? Math.round(goals.reduce((sum, goal) => sum + Number(goal.progress || 0), 0) / goals.length)
    : 0
  const weeklyTaskStats = weekDays.map(day => {
    const dayTasks = tasks.filter(task => task.date === day.key)
    const doneTasks = dayTasks.filter(task => task.done).length
    return { ...day, total: dayTasks.length, done: doneTasks }
  })
  const weeklyHabitStats = weekDays.map(day => {
    const done = habits.filter(habit => habit.completedDates.includes(day.key)).length
    return { ...day, done, percentage: habits.length ? Math.round((done / habits.length) * 100) : 0 }
  })
  const maxCategoryExpense = Math.max(1, ...categoryExpenses.map(item => item.amount))

  // NOTIFICATIONS
  const notificationItems = [
    ...(appSettings.taskReminders ? tasks
      .filter(task => !task.done && task.date && task.date <= todayKey)
      .map(task => ({
        id: `task-${task.id}`,
        type: 'task',
        title: 'Task needs attention',
        message: task.title,
        date: task.date,
        page: 'My Tasks',
        icon: ListTodo
      })) : []),
    ...(appSettings.habitReminders ? habits
      .filter(habit => !habit.completedDates.includes(todayKey))
      .map(habit => ({
        id: `habit-${habit.id}-${todayKey}`,
        type: 'habit',
        title: 'Daily habit pending',
        message: habit.title,
        date: todayKey,
        page: 'Habits',
        icon: Flame
      })) : []),
    ...(appSettings.eventReminders ? events
      .filter(event => event.date >= todayKey && event.date <= dateKey(new Date(Date.now() + 7 * 86400000)))
      .map(event => ({
        id: `event-${event.id}`,
        type: 'event',
        title: 'Upcoming event',
        message: `${event.title} · ${new Date(`${event.date}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}`,
        date: event.date,
        page: 'Calendar',
        icon: CalendarDays
      })) : []),
    ...(appSettings.goalReminders ? goals
      .filter(goal => Number(goal.progress) < 100 && goal.date && goal.date >= todayKey &&
        goal.date <= dateKey(new Date(Date.now() + 7 * 86400000)))
      .map(goal => ({
        id: `goal-${goal.id}`,
        type: 'goal',
        title: 'Goal deadline approaching',
        message: goal.title,
        date: goal.date,
        page: 'Goals',
        icon: Target
      })) : [])
  ].sort((a, b) => (a.date || '').localeCompare(b.date || ''))

  const unreadNotifications = notificationItems.filter(item => !readNotificationIds.includes(item.id))
  const markNotificationRead = (id) => {
    setReadNotificationIds(current => current.includes(id) ? current : [...current, id])
  }
  const markAllNotificationsRead = () => {
    setReadNotificationIds(current => [...new Set([...current, ...notificationItems.map(item => item.id)])])
  }

  // DATE AND TIME FORMATTING
  const greeting = clock.getHours() < 12
    ? 'Good morning'
    : clock.getHours() < 17
      ? 'Good afternoon'
      : 'Good evening'

  const dateText = clock.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  })

  const formatGoalDate = (date) => {
    if (!date) return 'No target date'

    return new Date(`${date}T00:00:00`).toLocaleDateString('en-US', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    })
  }

  const formatEventDate = (date) => {
    return new Date(`${date}T00:00:00`).toLocaleDateString('en-US', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    })
  }

  const formatEventTime = (time) => {
    if (!time) return 'Anytime'

    const [hours, minutes] = time.split(':')
    const date = new Date()
    date.setHours(Number(hours), Number(minutes))

    return date.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <div
      className={`app ${dark ? 'dark' : 'light'}`}
      data-theme={dark ? 'dark' : 'light'}
    >
      <aside className={`sidebar ${menuOpen ? 'open' : ''}`}>
        <div className="brand">
          <div className="brand-icon"><Sparkles size={23} /></div>
          <span>life<span className="brand-highlight">OS</span></span>

          <button className="close-menu" onClick={() => setMenuOpen(false)}>
            <X />
          </button>
        </div>

        <div className="workspace-label">WORKSPACE</div>

        <nav className="nav-menu">
          {navigation.map(item => {
            const Icon = item.icon

            return (
              <button
                key={item.name}
                className={`nav-item ${activePage === item.name ? 'active' : ''}`}
                onClick={() => {
                  setActivePage(item.name)
                  setMenuOpen(false)
                  setNotificationsOpen(false)
                }}
              >
                <Icon size={19} />
                <span>{item.name}</span>

                {item.name === 'My Tasks' && (
                  <span className="nav-count">
                    {tasks.filter(task => !task.done).length}
                  </span>
                )}
              </button>
            )
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="upgrade-card">
            <Sparkles size={20} />
            <h4>Your life, in sync.</h4>
            <p>Small steps. Big changes.</p>
          </div>

          <button
            className="nav-item"
            onClick={() => {
              setActivePage('Settings')
              setMenuOpen(false)
              setNotificationsOpen(false)
            }}
          >
            <Settings size={19} />
            <span>Settings</span>
          </button>

          <div className="profile">
            <div className="avatar">{profileSettings.photo ? <img src={profileSettings.photo} alt="Profile" /> : (profileSettings.name?.trim()?.[0] || 'J').toUpperCase()}</div>
            <div>
              <strong>{profileSettings.name || 'My Workspace'}</strong>
              <small>{profileSettings.email || 'Personal account'}</small>
            </div>
            <span className="online-dot" />
          </div>
        </div>
      </aside>

      {menuOpen && (
        <div
          className="mobile-overlay"
          onClick={() => setMenuOpen(false)}
        />
      )}

      <main className="main-content">
        <header className="topbar">
          <div className="top-left">
            <button
              className="menu-button"
              onClick={() => setMenuOpen(true)}
            >
              <Menu />
            </button>

            <div className="breadcrumb">
              Workspace <span>/</span> <b>{activePage}</b>
            </div>
          </div>

          <div className="top-actions">
            <div className="live-clock">
              <Clock3 size={15} />
              {clock.toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit'
              })}
            </div>

            <button
              className="icon-button"
              onClick={() => setDark(!dark)}
              title="Toggle theme"
            >
              {dark ? '☀' : '☾'}
            </button>

            <div className="notification-wrap">
              <button
                className={`icon-button notification ${notificationsOpen ? 'notification-active' : ''}`}
                onClick={() => setNotificationsOpen(open => !open)}
                title="Notifications"
                aria-label="Open notifications"
                aria-expanded={notificationsOpen}
              >
                <Bell size={18} />
                {unreadNotifications.length > 0 && <i />}
              </button>

              {notificationsOpen && (
                <div className="notification-panel">
                  <div className="notification-panel-heading">
                    <div>
                      <strong>Notifications</strong>
                      <span>{unreadNotifications.length} unread</span>
                    </div>
                    <button
                      className="notification-close"
                      onClick={() => setNotificationsOpen(false)}
                      aria-label="Close notifications"
                    >
                      <X size={17} />
                    </button>
                  </div>

                  {notificationItems.length > 0 ? (
                    <>
                      <div className="notification-list">
                        {notificationItems.map(item => {
                          const NotificationIcon = item.icon
                          const isRead = readNotificationIds.includes(item.id)
                          return (
                            <button
                              className={`notification-item ${isRead ? 'is-read' : 'is-unread'}`}
                              key={item.id}
                              onClick={() => {
                                markNotificationRead(item.id)
                                setActivePage(item.page)
                                setNotificationsOpen(false)
                              }}
                            >
                              <span className={`notification-item-icon ${item.type}`}>
                                <NotificationIcon size={17} />
                              </span>
                              <span className="notification-item-copy">
                                <strong>{item.title}</strong>
                                <small>{item.message}</small>
                              </span>
                              {!isRead && <i className="notification-unread-dot" />}
                            </button>
                          )
                        })}
                      </div>
                      <button className="notification-mark-all" onClick={markAllNotificationsRead}>
                        Mark all as read
                      </button>
                    </>
                  ) : (
                    <div className="notification-empty">
                      <CheckCircle2 size={25} />
                      <strong>You're all caught up!</strong>
                      <span>No reminders right now.</span>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="top-avatar">J</div>
          </div>
        </header>

        <div className="page-content">

          {/* EXPENSES PAGE */}
          {activePage === 'Expenses' ? (
            <section className="expenses-page">
              <div className="goals-welcome">
                <div>
                  <div className="date-label">
                    <Wallet size={15} /> SMART MONEY MANAGEMENT
                  </div>
                  <h1>Know your money. <span>Own your future.</span></h1>
                  <p>Track your income, manage spending and stay within budget.</p>
                </div>
                <div className="goals-hero-icon"><Wallet size={42} /></div>
              </div>

              <div className="expense-summary-grid">
                <div className="expense-summary-card">
                  <span>Monthly income</span>
                  <strong>₹{monthlyIncome.toLocaleString('en-IN')}</strong>
                  <small>Money received this month</small>
                </div>

                <div className="expense-summary-card">
                  <span>Monthly expenses</span>
                  <strong>₹{monthlyExpenses.toLocaleString('en-IN')}</strong>
                  <small>Money spent this month</small>
                </div>

                <div className="expense-summary-card">
                  <span>Available balance</span>
                  <strong>₹{monthlyBalance.toLocaleString('en-IN')}</strong>
                  <small>Income minus expenses</small>
                </div>
              </div>

              <div className="panel expense-budget-panel">
                <div className="panel-heading">
                  <div>
                    <span className="eyebrow">MONTHLY SPENDING LIMIT</span>
                    <h2>Your budget</h2>
                  </div>
                  <div className="focus-icon"><Target size={20} /></div>
                </div>

                <div className="budget-edit-row">
                  <label>Monthly budget (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={monthlyBudget}
                    onChange={e => setMonthlyBudget(Math.max(0, Number(e.target.value)))}
                  />
                </div>

                <div className="budget-progress-heading">
                  <span>₹{monthlyExpenses.toLocaleString('en-IN')} spent</span>
                  <strong>{Math.round(expensePercentage)}%</strong>
                </div>

                <div className="expense-budget-track">
                  <div style={{ width: `${expensePercentage}%` }} />
                </div>

                <p className="budget-remaining">
                  {budgetRemaining >= 0
                    ? `₹${budgetRemaining.toLocaleString('en-IN')} remaining`
                    : `₹${Math.abs(budgetRemaining).toLocaleString('en-IN')} over budget`}
                </p>
              </div>

              <div className="panel expense-create-panel">
                <div className="panel-heading">
                  <div>
                    <span className="eyebrow">RECORD YOUR MONEY</span>
                    <h2>{editingTransaction ? 'Edit transaction' : 'Add transaction'}</h2>
                  </div>
                  <div className="focus-icon"><Plus size={20} /></div>
                </div>

                <form className="expense-form" onSubmit={addTransaction}>
                  <div>
                    <label>Description</label>
                    <input
                      value={transactionTitle}
                      onChange={e => setTransactionTitle(e.target.value)}
                      placeholder="Example: Monthly salary"
                      required
                    />
                  </div>

                  <div>
                    <label>Amount (₹)</label>
                    <input
                      type="number"
                      min="0.01"
                      step="0.01"
                      value={transactionAmount}
                      onChange={e => setTransactionAmount(e.target.value)}
                      placeholder="Enter amount"
                      required
                    />
                  </div>

                  <div>
                    <label>Type</label>
                    <select
                      value={transactionType}
                      onChange={e => setTransactionType(e.target.value)}
                    >
                      <option>Expense</option>
                      <option>Income</option>
                    </select>
                  </div>

                  <div>
                    <label>Category</label>
                    <select
                      value={transactionCategory}
                      onChange={e => setTransactionCategory(e.target.value)}
                    >
                      {[
                        'Food', 'Travel', 'Shopping', 'Education',
                        'Bills', 'Health', 'Entertainment',
                        'Salary', 'Freelance', 'Other'
                      ].map(category => (
                        <option key={category}>{category}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label>Date</label>
                    <input
                      type="date"
                      value={transactionDate}
                      onChange={e => setTransactionDate(e.target.value)}
                      required
                    />
                  </div>

                  <button className="goal-add-button" type="submit">
                    <Plus size={17} />
                    {editingTransaction ? 'Save changes' : 'Add transaction'}
                  </button>

                  {editingTransaction && (
                    <button
                      type="button"
                      className="calendar-cancel-button"
                      onClick={resetTransactionForm}
                    >
                      Cancel
                    </button>
                  )}
                </form>
              </div>

              <div className="panel expense-history-panel">
                <div className="panel-heading">
                  <div>
                    <span className="eyebrow">YOUR MONEY ACTIVITY</span>
                    <h2>Transaction history</h2>
                  </div>
                  <span className="task-counter">{transactions.length} records</span>
                </div>

                {transactions.length === 0 ? (
                  <div className="calendar-empty-state">
                    <Wallet size={28} />
                    <p>No transactions yet. Add your first transaction above!</p>
                  </div>
                ) : (
                  <div className="expense-transaction-list">
                    {[...transactions]
                      .sort((a, b) =>
                        b.date.localeCompare(a.date) || b.id - a.id
                      )
                      .map(item => (
                        <div className="expense-transaction-row" key={item.id}>
                          <div className={`expense-transaction-icon ${item.type === 'Income' ? 'income-icon' : ''}`}>
                            {item.type === 'Income'
                              ? <ArrowUpRight size={19} />
                              : <Wallet size={19} />}
                          </div>

                          <div className="expense-transaction-info">
                            <strong>{item.title}</strong>
                            <span>{item.category} · {formatEventDate(item.date)}</span>
                          </div>

                          <strong className={item.type === 'Income' ? 'income-amount' : 'expense-amount'}>
                            {item.type === 'Income' ? '+' : '-'}₹{Number(item.amount).toLocaleString('en-IN')}
                          </strong>

                          <button
                            className="calendar-action-button"
                            onClick={() => editTransaction(item)}
                            title="Edit transaction"
                          >
                            <Pencil size={15} />
                          </button>

                          <button
                            className="calendar-action-button delete-action"
                            onClick={() => deleteTransaction(item.id)}
                            title="Delete transaction"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            </section>

          ) : activePage === 'Calendar' ? (

            /* CALENDAR PAGE */
            <section className="calendar-page">
              <div className="calendar-welcome">
                <div>
                  <div className="date-label">
                    <CalendarDays size={15} /> PLAN YOUR TIME
                  </div>
                  <h1>Make every day <span>count.</span></h1>
                  <p>Organize your schedule, events and important tasks.</p>
                </div>

                <div className="calendar-hero-icon">
                  <CalendarDays size={42} />
                </div>
              </div>

              <div className="calendar-layout">
                <div className="panel calendar-main-panel">
                  <div className="calendar-month-header">
                    <div>
                      <span className="eyebrow">YOUR SCHEDULE</span>
                      <h2>
                        {calendarMonth.toLocaleDateString('en-US', {
                          month: 'long',
                          year: 'numeric'
                        })}
                      </h2>
                    </div>

                    <div className="calendar-navigation">
                      <button onClick={() => changeMonth(-1)} title="Previous month">
                        <ChevronLeft size={19} />
                      </button>

                      <button
                        onClick={() => {
                          const today = new Date()
                          setCalendarMonth(
                            new Date(today.getFullYear(), today.getMonth(), 1)
                          )
                          setSelectedDate(todayKey)
                          cancelEventEdit()
                        }}
                      >
                        Today
                      </button>

                      <button onClick={() => changeMonth(1)} title="Next month">
                        <ChevronRight size={19} />
                      </button>
                    </div>
                  </div>

                  <div className="calendar-weekdays">
                    {calendarWeekdays.map(day => (
                      <div key={day}>{day}</div>
                    ))}
                  </div>

                  <div className="calendar-grid">
                    {calendarDays().map((day, index) => {
                      if (!day) {
                        return (
                          <div
                            className="calendar-empty-day"
                            key={`empty-${index}`}
                          />
                        )
                      }

                      const dayEvents = events.filter(event => event.date === day)
                      const dayTasks = tasks.filter(task => task.date === day)
                      const isToday = day === todayKey
                      const isSelected = day === selectedDate

                      return (
                        <button
                          key={day}
                          className={`calendar-day ${isToday ? 'today' : ''} ${isSelected ? 'selected-day' : ''}`}
                          onClick={() => {
                            setSelectedDate(day)
                            cancelEventEdit()
                          }}
                        >
                          <span className="calendar-day-number">
                            {Number(day.split('-')[2])}
                          </span>

                          <div className="calendar-day-dots">
                            {dayEvents.length > 0 && <i className="event-dot" />}
                            {dayTasks.length > 0 && <i className="task-dot" />}
                          </div>

                          {dayEvents.length + dayTasks.length > 0 && (
                            <small>
                              {dayEvents.length + dayTasks.length} item(s)
                            </small>
                          )}
                        </button>
                      )
                    })}
                  </div>

                  <div className="calendar-legend">
                    <span><i className="event-dot" /> Events</span>
                    <span><i className="task-dot" /> Tasks</span>
                    <span><i className="today-dot" /> Today</span>
                  </div>
                </div>

                <div className="calendar-side-column">
                  <div className="panel calendar-event-panel">
                    <div className="panel-heading">
                      <div>
                        <span className="eyebrow">YOUR DAY</span>
                        <h2>{formatEventDate(selectedDate)}</h2>
                      </div>
                      <div className="focus-icon">
                        <CalendarPlus size={20} />
                      </div>
                    </div>

                    <form className="calendar-event-form" onSubmit={addOrUpdateEvent}>
                      <label>Event name</label>
                      <input
                        value={eventTitle}
                        onChange={e => setEventTitle(e.target.value)}
                        placeholder="Example: Project meeting"
                        required
                      />

                      <label>Time</label>
                      <input
                        type="time"
                        value={eventTime}
                        onChange={e => setEventTime(e.target.value)}
                        required
                      />

                      <label>Category</label>
                      <select
                        value={eventCategory}
                        onChange={e => setEventCategory(e.target.value)}
                      >
                        <option>Personal</option>
                        <option>Work</option>
                        <option>Learning</option>
                        <option>Meeting</option>
                        <option>Other</option>
                      </select>

                      <button className="goal-add-button" type="submit">
                        <Plus size={16} />
                        {editingEvent ? 'Update event' : 'Add event'}
                      </button>

                      {editingEvent && (
                        <button
                          type="button"
                          className="calendar-cancel-button"
                          onClick={cancelEventEdit}
                        >
                          Cancel editing
                        </button>
                      )}
                    </form>
                  </div>

                  <div className="panel calendar-agenda-panel">
                    <div className="panel-heading">
                      <div>
                        <span className="eyebrow">YOUR SCHEDULE</span>
                        <h2>Selected day</h2>
                      </div>
                      <span className="task-counter">
                        {selectedEvents.length + selectedTasks.length} items
                      </span>
                    </div>

                    {selectedEvents.length === 0 && selectedTasks.length === 0 ? (
                      <div className="calendar-empty-state">
                        <CalendarDays size={27} />
                        <p>Nothing planned for this day.</p>
                      </div>
                    ) : (
                      <div className="calendar-agenda-list">
                        {selectedEvents.map(event => (
                          <div className="calendar-agenda-item" key={event.id}>
                            <div className="agenda-marker event-marker" />

                            <div className="agenda-item-info">
                              <strong>{event.title}</strong>
                              <span>
                                <Clock3 size={12} />
                                {formatEventTime(event.time)} · {event.category}
                              </span>
                            </div>

                            <button
                              className="calendar-action-button"
                              onClick={() => editEvent(event)}
                              title="Edit event"
                            >
                              <Pencil size={15} />
                            </button>

                            <button
                              className="calendar-action-button delete-action"
                              onClick={() => deleteEvent(event.id)}
                              title="Delete event"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        ))}

                        {selectedTasks.map(task => (
                          <div className="calendar-agenda-item" key={`task-${task.id}`}>
                            <div className="agenda-marker task-marker" />

                            <div className="agenda-item-info">
                              <strong className={task.done ? 'agenda-task-done' : ''}>
                                {task.title}
                              </strong>
                              <span>
                                <ListTodo size={12} />
                                Task · {task.done ? 'Completed' : 'Pending'}
                              </span>
                            </div>

                            <button
                              className="calendar-action-button"
                              onClick={() => toggleTask(task.id)}
                              title="Toggle task"
                            >
                              {task.done
                                ? <CheckCircle2 size={17} />
                                : <Circle size={17} />}
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="panel upcoming-events-panel">
                <div className="panel-heading">
                  <div>
                    <span className="eyebrow">DON'T MISS A THING</span>
                    <h2>Upcoming events</h2>
                  </div>
                  <div className="focus-icon">
                    <ArrowUpRight size={20} />
                  </div>
                </div>

                {upcomingEvents.length === 0 ? (
                  <div className="calendar-empty-state">
                    <Sparkles size={27} />
                    <p>No upcoming events. Add one to your calendar!</p>
                  </div>
                ) : (
                  <div className="upcoming-events-list">
                    {upcomingEvents.map(event => (
                      <div className="upcoming-event-row" key={event.id}>
                        <div className="upcoming-date">
                          <strong>
                            {new Date(`${event.date}T00:00:00`).getDate()}
                          </strong>
                          <span>
                            {new Date(`${event.date}T00:00:00`).toLocaleDateString('en-US', {
                              month: 'short'
                            })}
                          </span>
                        </div>

                        <div className="upcoming-event-info">
                          <strong>{event.title}</strong>
                          <span>
                            {formatEventTime(event.time)} · {event.category}
                          </span>
                        </div>

                        <button
                          className="calendar-action-button"
                          onClick={() => {
                            setSelectedDate(event.date)
                            setCalendarMonth(new Date(
                              Number(event.date.slice(0, 4)),
                              Number(event.date.slice(5, 7)) - 1,
                              1
                            ))
                            editEvent(event)
                          }}
                          title="Edit event"
                        >
                          <Pencil size={15} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>

          ) : activePage === 'Habits' ? (

            /* HABITS PAGE */
            <section className="habits-page">
              <div className="habits-welcome">
                <div>
                  <div className="date-label">
                    <Flame size={15} /> BUILD BETTER ROUTINES
                  </div>
                  <h1>Small habits. <span>Big results.</span></h1>
                  <p>Consistency is the secret to becoming your best self.</p>
                </div>
                <div className="habits-hero-icon"><Flame size={42} /></div>
              </div>

              <div className="habit-summary-grid">
                <div className="habit-summary-card">
                  <span>My habits</span>
                  <strong>{habits.length}</strong>
                  <small>Total daily routines</small>
                </div>

                <div className="habit-summary-card">
                  <span>Completed today</span>
                  <strong>{completedHabits}/{habits.length}</strong>
                  <small>Keep your momentum</small>
                </div>

                <div className="habit-summary-card">
                  <span>Daily progress</span>
                  <strong>{habitProgress}%</strong>
                  <small>Today's consistency</small>
                </div>
              </div>

              <div className="panel habit-create-panel">
                <div className="panel-heading">
                  <div>
                    <span className="eyebrow">START SOMETHING GOOD</span>
                    <h2>Create a daily habit</h2>
                  </div>
                  <div className="focus-icon"><Plus size={20} /></div>
                </div>

                <form className="habit-form" onSubmit={addHabit}>
                  <input
                    value={newHabit}
                    onChange={e => setNewHabit(e.target.value)}
                    placeholder="Example: Practice Python for 30 minutes"
                    required
                  />

                  <select
                    value={habitCategory}
                    onChange={e => setHabitCategory(e.target.value)}
                  >
                    <option>Personal</option>
                    <option>Career</option>
                    <option>Learning</option>
                    <option>Health</option>
                    <option>Fitness</option>
                  </select>

                  <button type="submit" className="goal-add-button">
                    <Plus size={17} /> Add habit
                  </button>
                </form>
              </div>

              <div className="habits-list-heading">
                <div>
                  <span className="eyebrow">YOUR DAILY ROUTINE</span>
                  <h2>Today's habits</h2>
                </div>
                <span className="task-counter">
                  {completedHabits} of {habits.length} completed
                </span>
              </div>

              <div className="habit-list">
                {habits.map(habit => {
                  const done = habit.completedDates.includes(todayKey)
                  const streak = getHabitStreak(habit.completedDates)

                  return (
                    <motion.div
                      className={`panel habit-card ${done ? 'habit-is-done' : ''}`}
                      key={habit.id}
                      whileHover={{ y: -3 }}
                    >
                      <button
                        className={`habit-check ${done ? 'checked' : ''}`}
                        onClick={() => toggleHabit(habit.id)}
                      >
                        {done
                          ? <CheckCircle2 size={23} />
                          : <Circle size={23} />}
                      </button>

                      <div className="habit-main">
                        <strong className={done ? 'habit-title-done' : ''}>
                          {habit.title}
                        </strong>
                        <span>{habit.category}</span>
                      </div>

                      <div className="habit-streak">
                        <Flame size={17} />
                        <strong>{streak}</strong>
                        <small>day streak</small>
                      </div>

                      <button
                        className="delete-task"
                        onClick={() => deleteHabit(habit.id)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </motion.div>
                  )
                })}

                {habits.length === 0 && (
                  <div className="panel goals-empty">
                    <Flame size={30} />
                    <h3>Every great journey starts small.</h3>
                    <p>Create your first daily habit above.</p>
                  </div>
                )}
              </div>

              <div className="panel weekly-habit-panel">
                <div className="panel-heading">
                  <div>
                    <span className="eyebrow">YOUR CONSISTENCY</span>
                    <h2>Last 7 days</h2>
                  </div>
                  <div className="focus-icon"><CalendarDays size={20} /></div>
                </div>

                <div className="weekly-habit-grid">
                  {weekDays.map(day => {
                    const count = habits.filter(habit =>
                      habit.completedDates.includes(day.key)
                    ).length

                    const percentage = habits.length
                      ? (count / habits.length) * 100
                      : 0

                    return (
                      <div className="weekly-habit-day" key={day.key}>
                        <span>{day.label}</span>
                        <div className="weekly-habit-bar">
                          <div style={{ height: `${percentage}%` }} />
                        </div>
                        <strong>{day.day}</strong>
                        <small>{count}/{habits.length}</small>
                      </div>
                    )
                  })}
                </div>
              </div>
            </section>

          ) : activePage === 'Goals' ? (

            /* GOALS PAGE */
            <section className="goals-page">
              <div className="goals-welcome">
                <div>
                  <div className="date-label">
                    <Target size={15} /> YOUR FUTURE STARTS HERE
                  </div>
                  <h1>Dream big. <span>Make it happen.</span></h1>
                  <p>Turn your ambitions into achievable milestones.</p>
                </div>
                <div className="goals-hero-icon"><Trophy size={42} /></div>
              </div>

              <div className="goal-summary-grid">
                <div className="goal-summary-card">
                  <div className="goal-summary-icon"><Target /></div>
                  <span>Total goals</span>
                  <strong>{goals.length}</strong>
                </div>

                <div className="goal-summary-card">
                  <div className="goal-summary-icon green-icon"><CheckCircle2 /></div>
                  <span>Completed</span>
                  <strong>{goals.filter(goal => goal.progress === 100).length}</strong>
                </div>

                <div className="goal-summary-card">
                  <div className="goal-summary-icon orange-icon"><Flag /></div>
                  <span>In progress</span>
                  <strong>{activeGoals}</strong>
                </div>
              </div>

              <div className="panel goal-create-panel">
                <div className="panel-heading">
                  <div>
                    <span className="eyebrow">PLAN YOUR NEXT MOVE</span>
                    <h2>Create a new goal</h2>
                  </div>
                  <div className="focus-icon"><Plus size={20} /></div>
                </div>

                <form className="goal-form" onSubmit={addGoal}>
                  <div className="goal-input-group goal-title-input">
                    <label>Goal name</label>
                    <input
                      value={newGoal}
                      onChange={e => setNewGoal(e.target.value)}
                      placeholder="Example: Get placed as a developer"
                      required
                    />
                  </div>

                  <div className="goal-input-group">
                    <label>Category</label>
                    <select
                      value={goalCategory}
                      onChange={e => setGoalCategory(e.target.value)}
                    >
                      <option>Personal</option>
                      <option>Career</option>
                      <option>Learning</option>
                      <option>Health</option>
                      <option>Finance</option>
                    </select>
                  </div>

                  <div className="goal-input-group">
                    <label>Target date</label>
                    <input
                      type="date"
                      value={goalDate}
                      onChange={e => setGoalDate(e.target.value)}
                      min={todayKey}
                      required
                    />
                  </div>

                  <button className="goal-add-button" type="submit">
                    <Plus size={17} /> Add goal
                  </button>
                </form>
              </div>

              <div className="goals-list-section">
                <div className="panel-heading">
                  <div>
                    <span className="eyebrow">YOUR JOURNEY</span>
                    <h2>Your goals</h2>
                  </div>
                  <span className="task-counter">{activeGoals} active</span>
                </div>

                {goals.length === 0 ? (
                  <div className="panel goals-empty">
                    <div className="coming-icon"><Target size={30} /></div>
                    <h3>Your next chapter starts with one goal.</h3>
                    <p>Add a goal above and start tracking your progress.</p>
                  </div>
                ) : (
                  <div className="goals-grid">
                    {goals.map(goal => (
                      <motion.div
                        className="panel goal-card"
                        key={goal.id}
                        whileHover={{ y: -4 }}
                      >
                        <div className="goal-card-top">
                          <div className="goal-card-icon"><Flag size={19} /></div>
                          <button
                            className="delete-task"
                            onClick={() => deleteGoal(goal.id)}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>

                        <span className="goal-category">{goal.category}</span>
                        <h3>{goal.title}</h3>

                        <div className="goal-date">
                          <CalendarDays size={14} />
                          Target: {formatGoalDate(goal.date)}
                        </div>

                        <div className="goal-progress-heading">
                          <span>Progress</span>
                          <strong>{goal.progress}%</strong>
                        </div>

                        <div className="goal-progress-track">
                          <div style={{ width: `${goal.progress}%` }} />
                        </div>

                        <input
                          className="goal-range"
                          type="range"
                          min="0"
                          max="100"
                          step="5"
                          value={goal.progress}
                          onChange={e => updateGoalProgress(goal.id, e.target.value)}
                        />

                        <div className="goal-card-footer">
                          {goal.progress === 100 ? (
                            <span className="goal-complete">
                              <CheckCircle2 size={15} /> Goal completed!
                            </span>
                          ) : (
                            <span><Circle size={13} /> Keep going</span>
                          )}
                          <span>{100 - goal.progress}% left</span>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            </section>

          ) : activePage === 'Analytics' ? (

            /* ANALYTICS PAGE */
            <section className="analytics-page">
              <div className="goals-welcome analytics-welcome">
                <div>
                  <div className="date-label">
                    <BarChart3 size={15} /> YOUR PROGRESS AT A GLANCE
                  </div>
                  <h1>See your growth. <span>Stay on track.</span></h1>
                  <p>A clear picture of your tasks, habits, goals and finances.</p>
                </div>
                <div className="goals-hero-icon"><BarChart3 size={42} /></div>
              </div>

              <div className="analytics-summary-grid">
                <div className="analytics-summary-card">
                  <span className="analytics-card-icon purple"><CheckCircle2 size={19} /></span>
                  <small>Task completion</small>
                  <strong>{progress}%</strong>
                  <p>{completed} of {tasks.length} tasks completed</p>
                  <div className="analytics-mini-track"><span style={{ width: `${progress}%` }} /></div>
                </div>
                <div className="analytics-summary-card">
                  <span className="analytics-card-icon orange"><Flame size={19} /></span>
                  <small>Today's habits</small>
                  <strong>{habitProgress}%</strong>
                  <p>{completedHabits} of {habits.length} habits completed</p>
                  <div className="analytics-mini-track"><span style={{ width: `${habitProgress}%` }} /></div>
                </div>
                <div className="analytics-summary-card">
                  <span className="analytics-card-icon green"><Target size={19} /></span>
                  <small>Goal progress</small>
                  <strong>{averageGoalProgress}%</strong>
                  <p>{completedGoals} of {goals.length} goals completed</p>
                  <div className="analytics-mini-track"><span style={{ width: `${averageGoalProgress}%` }} /></div>
                </div>
                <div className="analytics-summary-card">
                  <span className="analytics-card-icon blue"><Clock3 size={19} /></span>
                  <small>Focus sessions</small>
                  <strong>{focusSessions}</strong>
                  <p>Completed focus sessions</p>
                  <div className="analytics-focus-note">Keep building your focus streak.</div>
                </div>
              </div>

              <div className="analytics-chart-grid">
                <div className="panel analytics-chart-panel">
                  <div className="panel-heading">
                    <div>
                      <span className="eyebrow">CONSISTENCY CHECK</span>
                      <h2>Habit activity · Last 7 days</h2>
                    </div>
                    <span className="task-counter">{habits.length} habits</span>
                  </div>
                  {habits.length > 0 ? (
                    <div className="analytics-week-chart">
                      {weeklyHabitStats.map(day => (
                        <div className="analytics-week-column" key={day.key}>
                          <div className="analytics-week-bar">
                            <span style={{ height: `${day.percentage}%` }} />
                          </div>
                          <strong>{day.percentage}%</strong>
                          <small>{day.label}</small>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="analytics-empty">Add habits to see your weekly consistency.</div>
                  )}
                </div>

                <div className="panel analytics-chart-panel">
                  <div className="panel-heading">
                    <div>
                      <span className="eyebrow">TASK BREAKDOWN</span>
                      <h2>Your task status</h2>
                    </div>
                    <div className="focus-icon"><ListTodo size={19} /></div>
                  </div>
                  <div className="analytics-task-breakdown">
                    <div className="analytics-task-total">
                      <strong>{tasks.length}</strong>
                      <span>Total tasks</span>
                    </div>
                    <div className="analytics-breakdown-row">
                      <span><i className="analytics-dot done-dot" /> Completed</span>
                      <strong>{completed}</strong>
                    </div>
                    <div className="analytics-breakdown-track"><span style={{ width: `${progress}%` }} /></div>
                    <div className="analytics-breakdown-row">
                      <span><i className="analytics-dot pending-dot" /> Pending</span>
                      <strong>{tasks.length - completed}</strong>
                    </div>
                    <div className="analytics-breakdown-track pending-track">
                      <span style={{ width: `${tasks.length ? ((tasks.length - completed) / tasks.length) * 100 : 0}%` }} />
                    </div>
                  </div>
                </div>
              </div>

              <div className="analytics-chart-grid">
                <div className="panel analytics-chart-panel">
                  <div className="panel-heading">
                    <div>
                      <span className="eyebrow">MONEY OVERVIEW</span>
                      <h2>This month's finances</h2>
                    </div>
                    <button className="analytics-link-button" onClick={() => setActivePage('Expenses')}>
                      View expenses <ArrowUpRight size={15} />
                    </button>
                  </div>
                  <div className="analytics-money-grid">
                    <div><small>Income</small><strong className="income-amount">₹{monthlyIncome.toLocaleString('en-IN')}</strong></div>
                    <div><small>Expenses</small><strong className="expense-amount">₹{monthlyExpenses.toLocaleString('en-IN')}</strong></div>
                    <div><small>Balance</small><strong>₹{monthlyBalance.toLocaleString('en-IN')}</strong></div>
                  </div>
                  {categoryExpenses.length > 0 ? (
                    <div className="analytics-category-list">
                      {categoryExpenses
                        .slice()
                        .sort((a, b) => b.amount - a.amount)
                        .map(item => (
                          <div className="analytics-category-row" key={item.category}>
                            <div><span>{item.category}</span><strong>₹{item.amount.toLocaleString('en-IN')}</strong></div>
                            <div className="analytics-category-track">
                              <span style={{ width: `${(item.amount / maxCategoryExpense) * 100}%` }} />
                            </div>
                          </div>
                        ))}
                    </div>
                  ) : (
                    <div className="analytics-empty">Add expenses to see your spending breakdown.</div>
                  )}
                </div>

                <div className="panel analytics-chart-panel analytics-goals-panel">
                  <div className="panel-heading">
                    <div>
                      <span className="eyebrow">MILESTONES</span>
                      <h2>Goal progress</h2>
                    </div>
                    <button className="analytics-link-button" onClick={() => setActivePage('Goals')}>
                      View goals <ArrowUpRight size={15} />
                    </button>
                  </div>
                  {goals.length > 0 ? (
                    <div className="analytics-goal-list">
                      {goals.map(goal => (
                        <div className="analytics-goal-row" key={goal.id}>
                          <div><strong>{goal.title}</strong><span>{goal.category}</span><b>{goal.progress}%</b></div>
                          <div className="analytics-category-track">
                            <span style={{ width: `${goal.progress}%` }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="analytics-empty">Create a goal to start tracking milestones.</div>
                  )}
                  <div className="analytics-focus-footer">
                    <span><Flame size={16} /> Focus sessions completed</span>
                    <strong>{focusSessions}</strong>
                  </div>
                </div>
              </div>
            </section>

          ) : activePage === 'Settings' ? (

            /* SETTINGS PAGE */
            <section className="settings-page">
              <div className="goals-welcome settings-welcome">
                <div>
                  <div className="date-label"><Settings size={15} /> PERSONALIZE YOUR WORKSPACE</div>
                  <h1>Make LifeOS <span>yours.</span></h1>
                  <p>Manage your profile, appearance, reminders and personal preferences.</p>
                </div>
                <div className="goals-hero-icon"><Settings size={42} /></div>
              </div>

              <div className="settings-layout">
                <div className="settings-main-column">
                  <section className="panel settings-card">
                    <div className="settings-card-heading">
                      <div><span className="eyebrow">YOUR ACCOUNT</span><h2>Profile information</h2></div>
                      <div className="settings-heading-icon"><Settings size={19} /></div>
                    </div>
                    <div className="settings-profile-preview">
                      <div className="settings-avatar">{profileSettings.photo ? <img src={profileSettings.photo} alt="Profile preview" /> : (profileSettings.name?.trim()?.[0] || 'J').toUpperCase()}</div>
                      <div><strong>{profileSettings.name || 'Your name'}</strong><span>{profileSettings.email || 'Add your email address'}</span></div>
                    </div>
                    <div className="settings-form-grid">
                      <label className="settings-field"><span>Display name</span><input value={profileSettings.name} onChange={e => setProfileSettings(current => ({ ...current, name: e.target.value }))} placeholder="Enter your name" /></label>
                      <label className="settings-field"><span>Email address</span><input type="email" value={profileSettings.email} onChange={e => setProfileSettings(current => ({ ...current, email: e.target.value }))} placeholder="you@example.com" /></label>
                      <label className="settings-field settings-field-full"><span>Profile image URL <small>(optional)</small></span><input value={profileSettings.photo} onChange={e => setProfileSettings(current => ({ ...current, photo: e.target.value }))} placeholder="Paste an image URL" /></label>
                    </div>
                  </section>

                  <section className="panel settings-card">
                    <div className="settings-card-heading"><div><span className="eyebrow">YOUR EXPERIENCE</span><h2>Appearance</h2></div><div className="settings-heading-icon"><Sparkles size={19} /></div></div>
                    <p className="settings-description">Choose the look that feels comfortable for your workspace.</p>
                    <div className="settings-theme-options">
                      <button className={`settings-theme-option ${!dark ? 'selected' : ''}`} onClick={() => setDark(false)}><span className="theme-preview light-preview"><i /><i /><i /></span><strong>Light mode</strong><small>Bright and clean</small></button>
                      <button className={`settings-theme-option ${dark ? 'selected' : ''}`} onClick={() => setDark(true)}><span className="theme-preview dark-preview"><i /><i /><i /></span><strong>Dark mode</strong><small>Easy on the eyes</small></button>
                    </div>
                  </section>

                  <section className="panel settings-card">
                    <div className="settings-card-heading"><div><span className="eyebrow">STAY ON TRACK</span><h2>Notification preferences</h2></div><div className="settings-heading-icon"><Bell size={19} /></div></div>
                    <p className="settings-description">Choose which reminders appear in your notification center.</p>
                    <div className="settings-toggle-list">
                      {[
                        ['taskReminders', 'Task reminders', 'Unfinished tasks scheduled for today or earlier', ListTodo],
                        ['habitReminders', 'Habit reminders', 'Habits you have not completed today', Flame],
                        ['eventReminders', 'Upcoming events', 'Events scheduled within the next 7 days', CalendarDays],
                        ['goalReminders', 'Goal deadlines', 'Goals approaching their target date', Target]
                      ].map(([key, title, description, Icon]) => (
                        <div className="settings-toggle-row" key={key}>
                          <div className="settings-toggle-icon"><Icon size={18} /></div>
                          <div className="settings-toggle-copy"><strong>{title}</strong><span>{description}</span></div>
                          <button type="button" role="switch" aria-checked={!!appSettings[key]} className={`settings-switch ${appSettings[key] ? 'on' : ''}`} onClick={() => setAppSettings(current => ({ ...current, [key]: !current[key] }))}><span /></button>
                        </div>
                      ))}
                    </div>
                  </section>

                  <section className="panel settings-card">
                    <div className="settings-card-heading"><div><span className="eyebrow">WORKSPACE DEFAULTS</span><h2>Preferences</h2></div><div className="settings-heading-icon"><CalendarDays size={19} /></div></div>
                    <div className="settings-form-grid">
                      <label className="settings-field"><span>Opening page</span><select value={appSettings.startPage} onChange={e => setAppSettings(current => ({ ...current, startPage: e.target.value }))}><option>Overview</option><option>My Tasks</option><option>Habits</option><option>Goals</option><option>Calendar</option><option>Expenses</option><option>Analytics</option></select></label>
                      <label className="settings-field"><span>Week starts on</span><select value={appSettings.weekStarts} onChange={e => setAppSettings(current => ({ ...current, weekStarts: e.target.value }))}><option>Monday</option><option>Sunday</option></select></label>
                    </div>
                    <p className="settings-hint">Your opening page will be used the next time you open LifeOS.</p>
                  </section>
                </div>

                <aside className="settings-side-column">
                  <section className="panel settings-card settings-data-card">
                    <div className="settings-card-heading"><div><span className="eyebrow">YOUR INFORMATION</span><h2>Data management</h2></div><div className="settings-heading-icon"><Wallet size={19} /></div></div>
                    <p className="settings-description">Your LifeOS data stays in this browser. Keep a backup whenever you need one.</p>
                    <button className="settings-action-button" onClick={() => {
                      const backup = { exportedAt: new Date().toISOString(), profile: profileSettings, settings: appSettings, tasks, goals, habits, events, transactions, monthlyBudget, focusSessions, readNotificationIds }
                      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' })
                      const url = URL.createObjectURL(blob)
                      const link = document.createElement('a')
                      link.href = url
                      link.download = `lifeos-backup-${dateKey()}.json`
                      link.click()
                      URL.revokeObjectURL(url)
                    }}><ArrowUpRight size={17} /> Export my data</button>
                    <button className="settings-danger-button" onClick={() => {
                      if (!window.confirm('Reset all LifeOS data in this browser? This cannot be undone. Export a backup first if you need one.')) return
                      const keys = ['lifeos-tasks', 'lifeos-goals', 'lifeos-habits', 'lifeos-focus-sessions', 'lifeos-events', 'lifeos-transactions', 'lifeos-monthly-budget', 'lifeos-read-notifications', 'lifeos-profile', 'lifeos-settings', 'lifeos-theme']
                      keys.forEach(key => localStorage.removeItem(key))
                      setTasks(initialTasks); setGoals(initialGoals); setHabits(initialHabits); setEvents([]); setTransactions([]); setMonthlyBudget(10000); setFocusSessions(0); setReadNotificationIds([])
                      setProfileSettings({ name: 'My Workspace', email: '', photo: '' })
                      setAppSettings({ taskReminders: true, habitReminders: true, eventReminders: true, goalReminders: true, startPage: 'Overview', weekStarts: 'Monday' })
                      setDark(true); setActivePage('Overview')
                    }}><Trash2 size={17} /> Reset all app data</button>
                    <div className="settings-data-note"><CheckCircle2 size={16} /><span>Data is stored locally in your browser. It is not uploaded to a server.</span></div>
                  </section>
                  <section className="panel settings-card settings-about-card">
                    <div className="settings-card-heading"><div><span className="eyebrow">A LITTLE ABOUT</span><h2>LifeOS</h2></div><div className="settings-heading-icon"><Sparkles size={19} /></div></div>
                    <p>One simple space to organize your days, build habits, reach goals and understand your progress.</p>
                    <div className="settings-version-row"><span>Version</span><strong>1.0.0</strong></div>
                    <div className="settings-version-row"><span>Built for</span><strong>Your everyday</strong></div>
                  </section>
                </aside>
              </div>
            </section>

          ) : activePage === 'Overview' || activePage === 'My Tasks' ? (

            /* OVERVIEW AND TASKS */
            <>
              <section className="welcome-section">
                <div>
                  <div className="date-label">
                    <CalendarDays size={15} /> {dateText}
                  </div>
                  <h1>
                    {greeting}, <span>Achiever.</span> <span className="wave">✦</span>
                  </h1>
                  <p>Make today count. You're doing better than you think.</p>
                </div>

                <div className="welcome-decoration">
                  <div className="orbit orbit-one" />
                  <div className="orbit orbit-two" />
                  <Sparkles size={35} />
                </div>
              </section>

              <section className="stats-grid">
                <motion.div className="stat-card purple" whileHover={{ y: -5 }}>
                  <div className="stat-top"><span>Tasks completed</span><CheckCircle2 /></div>
                  <div className="stat-number">{completed}<small>/{tasks.length}</small></div>
                  <div className="stat-bottom"><span>{progress}% completion</span><ArrowUpRight size={16} /></div>
                  <div className="progress-track"><div style={{ width: `${progress}%` }} /></div>
                </motion.div>

                <motion.div className="stat-card blue" whileHover={{ y: -5 }}>
                  <div className="stat-top"><span>Daily productivity</span><BarChart3 /></div>
                  <div className="stat-number">{progress}<small>%</small></div>
                  <div className="stat-bottom"><span>Based on your tasks</span><ArrowUpRight size={16} /></div>
                  <div className="progress-track"><div style={{ width: `${progress}%` }} /></div>
                </motion.div>

                <motion.div className="stat-card orange" whileHover={{ y: -5 }}>
                  <div className="stat-top"><span>Active habits</span><Flame /></div>
                  <div className="stat-number">{String(habits.length).padStart(2, '0')}</div>
                  <div className="stat-bottom"><span>Keep your momentum</span><ArrowUpRight size={16} /></div>
                  <div className="stat-decoration">✦</div>
                </motion.div>

                <motion.div className="stat-card green" whileHover={{ y: -5 }}>
                  <div className="stat-top"><span>Goals in progress</span><Target /></div>
                  <div className="stat-number">{String(activeGoals).padStart(2, '0')}</div>
                  <div className="stat-bottom"><span>One step at a time</span><ArrowUpRight size={16} /></div>
                  <div className="stat-decoration">↗</div>
                </motion.div>
              </section>

              <section className="dashboard-grid">
                <div className="panel tasks-panel">
                  <div className="panel-heading">
                    <div>
                      <span className="eyebrow">STAY ON TRACK</span>
                      <h2>{activePage === 'My Tasks' ? 'All your tasks' : 'Today’s tasks'}</h2>
                    </div>
                    <span className="task-counter">{completed}/{tasks.length} done</span>
                  </div>

                  <form className="add-task-form" onSubmit={addTask}>
                    <Plus size={19} />

                    <input
                      value={newTask}
                      onChange={e => setNewTask(e.target.value)}
                      placeholder="Add a new task..."
                    />

                    <input
                      type="date"
                      value={newTaskDate}
                      onChange={e => setNewTaskDate(e.target.value)}
                      aria-label="Task date"
                    />

                    <button type="submit">Add task</button>
                  </form>

                  <div className="task-list">
                    {tasks.map(task => (
                      <div
                        className={`task-row ${task.done ? 'task-done' : ''}`}
                        key={task.id}
                      >
                        <button
                          className="task-check"
                          onClick={() => toggleTask(task.id)}
                        >
                          {task.done
                            ? <CheckCircle2 size={21} />
                            : <Circle size={21} />}
                        </button>

                        <div className="task-info">
                          <strong>{task.title}</strong>
                          <span>
                            <Clock3 size={13} /> {task.time} <i /> {task.tag}
                            {task.date && <> <i /> {task.date}</>}
                          </span>
                        </div>

                        <button
                          className="delete-task"
                          onClick={() => deleteTask(task.id)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))}

                    {tasks.length === 0 && (
                      <div className="empty-state">
                        No tasks yet. Add your first task above!
                      </div>
                    )}
                  </div>

                  <div className="task-footer">
                    <span>{tasks.length - completed} tasks remaining</span>
                    <span className="live-status"><i /> Live progress</span>
                  </div>
                </div>

                <div className="right-column">
                  <div className="panel focus-panel">
                    <div className="panel-heading">
                      <div>
                        <span className="eyebrow">YOUR DAILY FOCUS</span>
                        <h2>Focus mode</h2>
                      </div>
                      <div className="focus-icon"><Target size={20} /></div>
                    </div>

                    <div className="focus-mode-tabs">
                      <button
                        className={focusMode === 'focus' ? 'selected' : ''}
                        onClick={() => changeFocusMode('focus')}
                      >
                        Focus
                      </button>

                      <button
                        className={focusMode === 'short' ? 'selected' : ''}
                        onClick={() => changeFocusMode('short')}
                      >
                        Short break
                      </button>

                      <button
                        className={focusMode === 'long' ? 'selected' : ''}
                        onClick={() => changeFocusMode('long')}
                      >
                        Long break
                      </button>
                    </div>

                    <div className="focus-circle">
                      <div className="focus-inner">
                        <span>{focusMode === 'focus' ? 'STAY FOCUSED' : 'TAKE A BREAK'}</span>
                        <strong>{formatTimer()}</strong>
                        <small>{focusMode === 'focus' ? 'MINUTES' : 'RELAX'}</small>
                      </div>
                    </div>

                    <p className="focus-description">
                      {isRunning
                        ? 'Keep going. You are doing great!'
                        : focusMode === 'focus'
                          ? 'One thing at a time. Give it your best.'
                          : 'Take a breath. You deserve a little break.'}
                    </p>

                    <div className="focus-controls">
                      <button
                        className="focus-button"
                        onClick={() => setIsRunning(!isRunning)}
                        disabled={remainingSeconds === 0}
                      >
                        {isRunning ? 'Pause session' : 'Start session'}
                        <ArrowUpRight size={16} />
                      </button>

                      <button className="focus-reset" onClick={resetFocusTimer}>
                        <Clock3 size={18} />
                      </button>
                    </div>

                    <div className="focus-session-count">
                      <Flame size={16} />
                      Completed focus sessions: <strong>{focusSessions}</strong>
                    </div>
                  </div>

                  <div className="quote-card">
                    <Sparkles size={19} />
                    <p>"Great things are done by a series of small things brought together."</p>
                    <span>— Vincent van Gogh</span>
                  </div>
                </div>
              </section>
            </>

          ) : (
            <section className="coming-panel">
              <div className="coming-icon"><Sparkles size={32} /></div>
              <span className="eyebrow">YOUR PERSONAL WORKSPACE</span>
              <h1>{activePage}</h1>
              <p>This space is ready for its next feature. We'll build it step by step!</p>
              <button
                className="focus-button"
                onClick={() => setActivePage('Overview')}
              >
                Back to overview
              </button>
            </section>
          )}

          <footer className="footer">
            Made for a better everyday <span>✦</span> LifeOS © 2026
          </footer>
        </div>
      </main>
    </div>
  )
}

export default App
