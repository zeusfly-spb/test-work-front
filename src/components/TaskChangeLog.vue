<template>
  <v-card>
    <v-card-title class="d-flex align-center">
      <v-icon class="mr-2">mdi-history</v-icon>
      Лента изменений
    </v-card-title>
    <v-card-text>
      <v-list v-if="changeLog.length > 0" lines="two" density="compact">
        <v-list-item v-for="log in changeLog" :key="log.id">
          <template v-slot:prepend>
            <v-icon :color="getActionColor(log.action)" class="mr-2">
              {{ getActionIcon(log.action) }}
            </v-icon>
          </template>
          
          <v-list-item-title>
            {{ getActionText(log.action) }} задача "{{ log.taskTitle }}"
          </v-list-item-title>
          <v-list-item-subtitle>
            {{ formatDateTime(log.timestamp) }}
          </v-list-item-subtitle>
        </v-list-item>
      </v-list>
      <v-alert v-else type="info" variant="tonal">
        Пока нет записей об изменениях
      </v-alert>
    </v-card-text>
  </v-card>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useTaskLog } from '@/composables/useTaskLog'
import type { TaskChangeLog } from '@/types/task'

const { changeLog, getActionText, formatDateTime, loadLog } = useTaskLog()

onMounted(() => {
  loadLog()
})

const getActionColor = (action: TaskChangeLog['action']): string => {
  const colorMap: Record<TaskChangeLog['action'], string> = {
    created: 'success',
    completed: 'primary',
    uncompleted: 'warning',
    deleted: 'error',
    updated: 'info'
  }
  return colorMap[action]
}

const getActionIcon = (action: TaskChangeLog['action']): string => {
  const iconMap: Record<TaskChangeLog['action'], string> = {
    created: 'mdi-plus-circle',
    completed: 'mdi-check-circle',
    uncompleted: 'mdi-restore',
    deleted: 'mdi-delete-circle',
    updated: 'mdi-pencil-circle'
  }
  return iconMap[action]
}
</script>

<style scoped>
.v-list-item {
  border-bottom: 1px solid rgba(0, 0, 0, 0.12);
}

.v-list-item:last-child {
  border-bottom: none;
}
</style>

