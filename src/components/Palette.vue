<template>
  <div>
    <WorkFlowTitle />

    <hr />
    <h3>노드 컴포넌트 목록</h3>

    <div
      class="drag-item"
      v-for="item in nodeItems"
      :key="item.type"
      :draggable="true"
      @dragstart="onDragStart($event, item.type)"
    >
      <span class="icon">{{ item.icon }}</span>
      {{ item.label }}
    </div>

    <p class="guide">노드를 캔버스로 드래그하세요.</p>
  </div>
</template>

<script setup>
import { inject } from "vue";
import WorkFlowTitle from "./WorkFlowTitle.vue";

const { onDragStart } = inject("vueFlowFunctions");

const nodeItems = [
  { label: "Node Container", type: "nodeContainer", icon: "📦" },
  { label: "Node", type: "customNode", icon: "📝" },
  { label: "Condition Node", type: "conditionNode", icon: "💎" },
  { label: "End", type: "endNode", icon: "🏁" },
];
</script>

<style scoped>
.drag-item {
  padding: 10px;
  margin-bottom: 10px;
  border: 1px solid #ccc;
  border-radius: 4px;
  background-color: #fff;
  cursor: grab;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
  display: flex;
  align-items: center;
}
.drag-item .icon {
  margin-right: 10px;
  font-size: 1.2em;
}
.guide {
  margin-top: 20px;
  font-size: 0.9em;
  color: #777;
  text-align: center;
  border-top: 1px dashed #eee;
  padding-top: 10px;
}
</style>
