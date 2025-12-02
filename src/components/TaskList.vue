<template>
  <div>
    <h1 class="text-h4 mb-4">Мои задачи</h1>
    
    <div class="filter-section mb-4">
      <v-btn 
        @click="currentFilter = 'all'"
        :class="{ 'bg-primary': currentFilter === 'all' }"
        variant="tonal"
        class="mr-2"
      >
        Все ({{ taskStats.total }})
      </v-btn>
      <v-btn 
        @click="currentFilter = 'active'"
        :class="{ 'bg-primary': currentFilter === 'active' }"
        variant="tonal"
        class="mr-2"
      >
        Активные ({{ taskStats.active }})
      </v-btn>
      <v-btn 
        @click="currentFilter = 'completed'"
        :class="{ 'bg-primary': currentFilter === 'completed' }"
        variant="tonal"
        class="mr-2"
      >
        Завершенные ({{ taskStats.completed }})
      </v-btn>
    </div>

    <v-form @submit.prevent="handleAddTask" class="mb-6">
      <v-text-field
        v-model="newTaskTitle"
        label="Новая задача"
        :rules="[value => !!value || 'Введите текст задачи']"
        variant="outlined"
        density="comfortable"
      />
      <v-btn type="submit" color="primary" class="mt-2">Добавить</v-btn>
    </v-form>

    <v-list lines="two" class="elevation-1 rounded">
      <v-list-item v-for="task in filteredTasks" :key="task.id">
        <template v-slot:prepend>
          <v-checkbox
            :model-value="task.completed"
            @update:model-value="handleToggleTask(task.id)"
            density="comfortable"
          />
        </template>
        
        <v-list-item-title 
          :class="{ 'text-decoration-line-through text-grey': task.completed }"
          class="font-weight-medium"
        >
          {{ task.title }}
        </v-list-item-title>
        <v-list-item-subtitle>
          Создано: {{ formatDate(task.createdAt) }}
          | Обновлено: {{ formatDate(task.updatedAt) }}
          <span v-if="task.completed">
            | Завершено: {{ formatDate(task.completedAt) }}
          </span>
        </v-list-item-subtitle>
        
        <template v-slot:append>
          <div v-if="pendingDeletions.has(task.id)" class="deletion-pending">
            <v-chip color="error" size="small" class="mr-2">
              Удаление через {{ deletionTimers[task.id]?.timeLeft || 10 }}
            </v-chip>
            <v-btn 
              @click="cancelDeletion(task.id)"
              variant="text"
              color="warning"
              size="small"
            >
              Отмена
            </v-btn>
          </div>
          <v-btn 
            v-else
            icon 
            @click="startDeletion(task.id)"
            variant="text"
            color="error"
            size="small"
          >
            <v-icon>mdi-delete</v-icon>
          </v-btn>
        </template>
      </v-list-item>
    </v-list>

    <v-card class="mt-6">
      <v-card-text>
        <p>Всего задач: {{ taskStats.total }}</p>
        <p>Активных: {{ taskStats.active }}</p>
        <p>Завершенных: {{ taskStats.completed }}</p>
        <p>Процент завершения: {{ taskStats.percentage }}%</p>
      </v-card-text>
    </v-card>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useTasks } from '@/composables/useTasks'
import { useTaskLog } from '@/composables/useTaskLog'
import { formatDate } from '@/utils/dateFormatter'

interface DeletionTimer {
  timerId: number
  timeLeft: number
}

const { 
  tasks, 
  currentFilter, 
  filteredTasks, 
  taskStats, 
  addTask, 
  toggleTask, 
  deleteTask 
} = useTasks()

const { addLogEntry } = useTaskLog()

const newTaskTitle = ref('')
const pendingDeletions = ref<Set<number>>(new Set())
const deletionTimers = ref<Record<number, DeletionTimer>>({})

const handleAddTask = () => {
  if (!newTaskTitle.value.trim()) return
  
  const task = addTask(newTaskTitle.value)
  if (task) {
    addLogEntry(task.id, task.title, 'created')
    newTaskTitle.value = ''
  }
}

const handleToggleTask = (id: number) => {
  const task = toggleTask(id)
  if (task) {
    const action = task.completed ? 'completed' : 'uncompleted'
    addLogEntry(task.id, task.title, action)
  }
}

const startDeletion = (id: number) => {
  const task = tasks.value.find(t => t.id === id)
  if (!task) return

  pendingDeletions.value.add(id)
  
  const timerId = window.setInterval(() => {
    if (deletionTimers.value[id]) {
      deletionTimers.value[id].timeLeft--
      
      if (deletionTimers.value[id].timeLeft <= 0) {
        if (deleteTask(id)) {
          addLogEntry(id, task.title, 'deleted')
        }
        pendingDeletions.value.delete(id)
        
        const timer = deletionTimers.value[id]
        if (timer) {
          clearInterval(timer.timerId)
          delete deletionTimers.value[id]
        }
      }
    }
  }, 1000)
  
  deletionTimers.value[id] = {
    timerId,
    timeLeft: 10
  }
}

const cancelDeletion = (id: number) => {
  pendingDeletions.value.delete(id)
  
  const timer = deletionTimers.value[id]
  if (timer) {
    clearInterval(timer.timerId)
    delete deletionTimers.value[id]
  }
}
</script>

<style scoped>
.filter-section {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.deletion-pending {
  display: flex;
  align-items: center;
}

.text-decoration-line-through {
  text-decoration: line-through;
}

@media (max-width: 960px) {
  .filter-section {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .filter-section button {
    width: 100%;
    margin-bottom: 8px;
  }
}
</style>

