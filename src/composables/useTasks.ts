import { ref, computed } from 'vue'
import type { Task, TaskFilter } from '@/types/task'

const STORAGE_KEY = 'tasks-app-data'

interface StoredData {
  tasks: Task[]
  lastId: number
}

// Глобальное состояние задач (singleton)
const tasks = ref<Task[]>([])
const currentFilter = ref<TaskFilter>('all')
const lastId = ref<number>(0)
let isLoaded = false

// Сохранение в localStorage
const saveTasks = () => {
  try {
    const data: StoredData = {
      tasks: tasks.value,
      lastId: lastId.value
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch (error) {
    console.error('Ошибка сохранения задач:', error)
  }
}

// Инициализация с тестовыми данными
const initializeDefaultTasks = () => {
  tasks.value = [
    {
      id: 1,
      title: 'Изучить Vue 3 Composition API',
      completed: true,
      createdAt: new Date('2024-01-15'),
      updatedAt: new Date('2024-01-20'),
      completedAt: new Date('2024-01-20')
    },
    {
      id: 2,
      title: 'Написать тестовое задание',
      completed: false,
      createdAt: new Date('2024-02-01'),
      updatedAt: new Date('2024-02-01'),
      completedAt: null
    },
    {
      id: 3,
      title: 'Рефакторинг legacy кода',
      completed: false,
      createdAt: new Date('2024-02-10'),
      updatedAt: new Date('2024-02-10'),
      completedAt: null
    },
    {
      id: 4,
      title: 'Изучить Pinia и лучшие практики',
      completed: true,
      createdAt: new Date('2024-01-25'),
      updatedAt: new Date('2024-01-30'),
      completedAt: new Date('2024-01-30')
    }
  ]
  lastId.value = 4
  saveTasks()
}

// Загрузка из localStorage
const loadTasks = () => {
  if (isLoaded) return // Уже загружено
  
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      const data: StoredData = JSON.parse(stored)
      tasks.value = data.tasks.map(task => ({
        ...task,
        createdAt: new Date(task.createdAt),
        updatedAt: new Date(task.updatedAt),
        completedAt: task.completedAt ? new Date(task.completedAt) : null
      }))
      lastId.value = data.lastId || 0
    } else {
      // Инициализация с тестовыми данными
      initializeDefaultTasks()
    }
    isLoaded = true
  } catch (error) {
    console.error('Ошибка загрузки задач:', error)
    initializeDefaultTasks()
    isLoaded = true
  }
}

// Computed свойства для фильтрации и статистики
const filteredTasks = computed(() => {
  switch (currentFilter.value) {
    case 'active':
      return tasks.value.filter(t => !t.completed)
    case 'completed':
      return tasks.value.filter(t => t.completed)
    default:
      return tasks.value
  }
})

const taskStats = computed(() => {
  const total = tasks.value.length
  const active = tasks.value.filter(t => !t.completed).length
  const completed = tasks.value.filter(t => t.completed).length
  const percentage = total > 0 ? ((completed / total) * 100).toFixed(1) : '0'
  return { total, active, completed, percentage }
})

// Методы работы с задачами
const addTask = (title: string): Task | null => {
  const trimmedTitle = title.trim()
  if (!trimmedTitle) return null

  lastId.value += 1
  const newTask: Task = {
    id: lastId.value,
    title: trimmedTitle,
    completed: false,
    createdAt: new Date(),
    updatedAt: new Date(),
    completedAt: null
  }

  tasks.value.push(newTask)
  saveTasks()
  return newTask
}

const toggleTask = (id: number): Task | null => {
  const task = tasks.value.find(t => t.id === id)
  if (!task) return null

  task.completed = !task.completed
  task.updatedAt = new Date()
  task.completedAt = task.completed ? new Date() : null
  saveTasks()
  return task
}

const deleteTask = (id: number): boolean => {
  const index = tasks.value.findIndex(t => t.id === id)
  if (index === -1) return false

  tasks.value.splice(index, 1)
  saveTasks()
  return true
}

export function useTasks() {
  // Автоматическая загрузка при первом использовании
  if (!isLoaded) {
    loadTasks()
  }
  
  return {
    tasks,
    currentFilter,
    filteredTasks,
    taskStats,
    loadTasks,
    addTask,
    toggleTask,
    deleteTask
  }
}

