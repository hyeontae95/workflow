<template>
  <div class="condition-node">
    <Handle type="target" position="top" />
    <div class="rhombus">
      <input type="text" v-model="data.condition" placeholder="조건명 작성" />
    </div>

    <Handle type="source" position="right" id="false" class="condition-false" />
    <Handle type="source" position="bottom" id="true" class="condition-true" />
  </div>
</template>

<script setup>
import { Handle } from "@vue-flow/core";
import { defineProps } from "vue";

const props = defineProps(["data"]);
</script>

<style scoped>
.condition-node {
  width: 100px;
  height: 100px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.rhombus {
  width: 80px;
  height: 80px;
  background: #f1c40f;
  transform: rotate(45deg);
  border: 2px solid #f39c12;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
}
.rhombus input {
  transform: rotate(-45deg);
  width: 100px;
  text-align: center;
  border: none;
  background: none;
  font-weight: bold;
  color: #c0392b;
  box-sizing: border-box;
}
.condition-true {
  background: #2ecc71;
  border-color: #27ae60;
}
.condition-false {
  background: #e74c3c;
  border-color: #c0392b;
}
</style>
