<template>
  <div class="title-editor">
    <label for="workflow-title">WorkFlow Title:</label>
    <input
      id="workflow-title"
      type="text"
      v-model="workflowTitle"
      placeholder="워크플로우 제목을 입력하세요."
    />
  </div>
</template>

<script setup>
import { inject } from "vue";

const { workflowTitle } = inject("vueFlowFunctions");
</script>

<style scoped>
.title-editor {
  padding-bottom: 10px;
  border-bottom: 1px solid #eee;
  margin-bottom: 10px;
}
.title-editor label {
  display: block;
  font-weight: bold;
  margin-bottom: 5px;
  font-size: 0.9em;
}
.title-editor input {
  width: 100%;
  padding: 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
  box-sizing: border-box;
}
</style>
