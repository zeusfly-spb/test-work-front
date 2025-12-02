<template>
  <v-app>
    <v-app-bar color="white" density="compact">
      <object
        class="logo ml-12 mr-4"
        data="https://storage.yandexcloud.net/forlogo/logo.svg" 
      />
      <v-app-bar-title>Управление задачами</v-app-bar-title>
    </v-app-bar>

    <v-main>
      <v-container fluid>
        <v-row>
          <v-col cols="12" md="8">
            <v-container>
              <TaskList />
            </v-container>
          </v-col>
          <v-col cols="12" md="4">
            <v-container>
              <TaskChangeLog />
            </v-container>
          </v-col>
        </v-row>
      </v-container>
    </v-main>
  </v-app>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import TaskList from '@/components/TaskList.vue'
import TaskChangeLog from '@/components/TaskChangeLog.vue'
import { useTasks } from '@/composables/useTasks'
import { useTaskLog } from '@/composables/useTaskLog'

const { loadTasks } = useTasks()
const { loadLog } = useTaskLog()

onMounted(() => {
  loadTasks()
  loadLog()
})
</script>

<style scoped>
.logo {
  width: 50px;
  height: 50px;
}
</style>