<template>
  <div class="node-container" :class="{ 'is-hovered': isHovered }">
    <div class="container-header">
      <label>Container Name:</label>
      <input type="text" v-model="data.name" />
    </div>

    <div class="container-body">
      <p class="guide">여기에 노드를 드래그하세요 (parent node로 종속).</p>
    </div>
  </div>
</template>

<script setup>
import { defineProps } from "vue";

const props = defineProps(["data", "id", "isHovered"]);
</script>

<style scoped>
.node-container {
  border: 2px dashed #9b59b6;
  padding: 5px;
  background-color: rgba(247, 243, 249, 0.8);
  width: 100%;
  height: 100%;
  box-shadow: 0 0 10px rgba(155, 89, 182, 0.2);
  transition: all 0.2s ease-in-out;
}
.vue-flow__node.selected .node-container {
  border-style: solid;
  border-color: #8e44ad;
  box-shadow: 0 0 15px rgba(142, 68, 173, 0.7);
}
.node-container.is-hovered {
  border-color: #8e44ad;
  box-shadow: 0 0 15px rgba(142, 68, 173, 0.4);
}
.container-header {
  height: 40px;
  background-color: #f0f0f0;
  border-bottom: 1px solid #ddd;
  padding: 5px 10px;
  display: flex;
  align-items: center;
  margin-bottom: 5px;
}
.container-header label {
  font-weight: bold;
  margin-right: 10px;
  font-size: 0.9em;
}
.container-header input {
  flex-grow: 1;
  padding: 3px;
  border: 1px solid #ccc;
  border-radius: 3px;
  box-sizing: border-box;
}
.container-body {
  padding: 5px;
  height: calc(100% - 45px);
  box-sizing: border-box;
}
.container-body .guide {
  color: #777;
  font-size: 0.8em;
  text-align: center;
  padding: 10px 0;
  border: 1px dashed #eee;
  border-radius: 4px;
  margin-top: 10px;
}
</style>
