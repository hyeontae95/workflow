<template>
  <div class="custom-node">
    <Handle type="target" position="top" />
    <div class="node-content">
      <label>Node Name:</label>
      <input type="text" v-model="data.name" />

      <label>Contents:</label>
      <textarea v-model="data.contents" rows="3"></textarea>
    </div>

    <Handle type="source" position="bottom" />
  </div>
</template>

<script setup>
import { Handle } from "@vue-flow/core";
import { defineProps, ref, watch, onMounted, nextTick } from "vue";

const props = defineProps(["data"]);
</script>

<style scoped>
.custom-node {
  border: 2px solid #3498db;
  border-radius: 8px;
  padding: 10px;
  min-width: 150px;
  background: #ecf0f1;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
  font-size: 0.9em;
}
.vue-flow__node.selected .custom-node {
  border-color: #2980b9;
  box-shadow: 0 0 10px rgba(41, 128, 185, 0.7);
}

.node-content label {
  display: block;
  font-weight: bold;
  margin-top: 5px;
}
.node-content input,
.node-content textarea {
  width: 100%;
  padding: 5px;
  margin-bottom: 5px;
  border: 1px solid #ccc;
  border-radius: 3px;
  box-sizing: border-box;
}
.node-content textarea {
  resize: vertical;
  min-height: 50px;
}
</style>
