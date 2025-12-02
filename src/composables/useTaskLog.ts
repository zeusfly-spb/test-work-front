import { ref, computed } from 'vue'
import type { TaskChangeLog } from '@/types/task'

const STORAGE_KEY = 'tasks-app-log'
const MAX_LOG_ITEMS = 100

// Глобальное состояние лога (singleton)
const changeLog = ref<TaskChangeLog[]>([])

// Загрузка лога из localStorage
const loadLog = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      const logs: TaskChangeLog[] = JSON.parse(stored)
      changeLog.value = logs.map(log => ({
        ...log,
        timestamp: new Date(log.timestamp)
      }))
    }
  } catch (error) {
    console.error('Ошибка загрузки лога:', error)
    changeLog.value = []
  }
}

// Сохранение лога в localStorage
const saveLog = () => {
  try {
    // Ограничиваем размер лога
    const logsToSave = changeLog.value.slice(-MAX_LOG_ITEMS)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(logsToSave))
  } catch (error) {
    console.error('Ошибка сохранения лога:', error)
  }
}

// Сокращение названия задачи для лога
const truncateTitle = (title: string, maxLength: number = 30): string => {
  if (title.length <= maxLength) return title
  return title.substring(0, maxLength) + '...'
}

// Добавление записи в лог
const addLogEntry = (
  taskId: number,
  taskTitle: string,
  action: TaskChangeLog['action']
) => {
  const logEntry: TaskChangeLog = {
    id: Date.now(),
    taskId,
    taskTitle: truncateTitle(taskTitle),
    action,
    timestamp: new Date()
  }

  changeLog.value.unshift(logEntry)
  
  // Ограничиваем размер лога
  if (changeLog.value.length > MAX_LOG_ITEMS) {
    changeLog.value = changeLog.value.slice(0, MAX_LOG_ITEMS)
  }

  saveLog()
}

// Получение текста действия на русском
const getActionText = (action: TaskChangeLog['action']): string => {
  const actionMap: Record<TaskChangeLog['action'], string> = {
    created: 'Создана',
    completed: 'Завершена',
    uncompleted: 'Возобновлена',
    deleted: 'Удалена',
    updated: 'Обновлена'
  }
  return actionMap[action]
}

// Форматирование даты и времени
const formatDateTime = (date: Date): string => {
  return new Intl.DateTimeFormat('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  }).format(date)
}

// Отсортированный лог (новые сверху)
const sortedLog = computed(() => {
  return [...changeLog.value].sort((a, b) => 
    b.timestamp.getTime() - a.timestamp.getTime()
  )
})

export function useTaskLog() {
  return {
    changeLog: sortedLog,
    loadLog,
    addLogEntry,
    getActionText,
    formatDateTime
  }
}

