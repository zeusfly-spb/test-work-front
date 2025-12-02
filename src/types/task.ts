export interface Task {
  id: number
  title: string
  completed: boolean
  createdAt: Date
  updatedAt: Date
  completedAt: Date | null
}

export interface TaskChangeLog {
  id: number
  taskId: number
  taskTitle: string
  action: 'created' | 'completed' | 'uncompleted' | 'deleted' | 'updated'
  timestamp: Date
}

export type TaskFilter = 'all' | 'active' | 'completed'

