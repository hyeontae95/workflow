<template>
  <div class="end-node">
    <Handle type="target" position="top" />
    <div class="end-label">🏁 End</div>
  </div>
</template>

<script setup>
import { Handle } from "@vue-flow/core";
</script>

<style scoped>
.end-node {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  border: 3px solid #e74c3c;
  background-color: #fceae9;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
}
.end-label {
  font-weight: bold;
  color: #e74c3c;
  font-size: 1.1em;
}
</style>
