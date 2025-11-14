<template>
  <div id="workflow-builder">
    <div class="sidebar palette">
      <h2>🎨 Palette</h2>
      <Palette />
    </div>

    <div class="canvas-wrapper" @drop="onDrop" @dragover="onDragOver">
      <VueFlow
        v-model="elements"
        :fit-view-on-render="true"
        :default-zoom="1"
        :min-zoom="0.5"
        :max-zoom="2"
        @node-drag="handleNodeMoveDrag"
        @node-drag-stop="handleNodeMoveStop"
        @nodes-change="logElements"
        @edges-change="logElements"
        @connect="onConnect"
        @pane-click="resetSelected"
        :node-types="nodeTypes"
        :zoom-on-scroll="true"
        :edge-options="edgeOptions"
      >
        <Background :gap="15" />
        <Controls />
        <MiniMap />

        <template #node-nodeContainer="props">
          <CustomNodeContainer
            v-bind="props"
            :is-hovered="hoveredContainerId === props.id"
          />
        </template>
      </VueFlow>
    </div>

    <div class="sidebar data-view">
      <div class="json-output-area">
        <h2>💾 WorkFlow Data (JSON)</h2>
        <pre>{{ workflowData }}</pre>
      </div>

      <div class="json-input-area">
        <h2>⬆️ JSON Input</h2>
        <textarea
          v-model="dataInput"
          placeholder="여기에 JSON 데이터를 입력하세요."
        ></textarea>
        <button @click="applyJsonData">Load JSON to Canvas</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import {
  ref,
  computed,
  watch,
  provide,
  nextTick,
  markRaw,
  onMounted,
  onBeforeUnmount,
} from "vue";
import {
  VueFlow,
  useVueFlow,
  isNode,
  updateEdge,
  addEdge,
} from "@vue-flow/core";

import { Background } from "@vue-flow/background";
import { Controls } from "@vue-flow/controls";
import { MiniMap } from "@vue-flow/minimap";

import "@vue-flow/core/dist/style.css";
import "@vue-flow/core/dist/theme-default.css";

import Palette from "./components/Palette.vue";
import CustomNodeContainer from "./components/nodes/CustomNodeContainer.vue";
import CustomNode from "./components/nodes/CustomNode.vue";
import EndNode from "./components/nodes/EndNode.vue";
import ConditionNode from "./components/nodes/ConditionNode.vue";
import WorkFlowTitle from "./components/WorkFlowTitle.vue";

const CONTAINER_HEADER_HEIGHT = 75;
const NODE_HEIGHT_INCREMENT = 230;

const initialElements = ref([]);
const elements = ref(initialElements.value);
const workflowTitle = ref("새 워크플로우");

const hoveredContainerId = ref(null);

const {
  onConnect,
  addEdges,
  getNodes,
  getEdges,
  fitView,
  setNodes,
  setEdges,
  project,
} = useVueFlow({
  id: "workflow-editor",
  elements,
});

const nodeTypes = {
  customNode: markRaw(CustomNode),
  nodeContainer: markRaw(CustomNodeContainer),
  endNode: markRaw(EndNode),
  conditionNode: markRaw(ConditionNode),
};

const edgeOptions = ref({
  type: "default",
  animated: false,
  style: {
    strokeWidth: 3,
    stroke: "#000000",
  },
  zIndex: 1000,
  markerEnd: {
    type: "arrowclosed",
    width: 10,
    height: 10,
    color: "#000000",
  },
});

const getContainerChildCount = (containerId) => {
  return getNodes.value.filter((n) => n.parentNode === containerId).length;
};

const updateParentContainerHeight = (containerId, deltaHeight) => {
  const container = getNodes.value.find((n) => n.id === containerId);

  if (container && container.type === "nodeContainer") {
    let currentHeight = 300;
    if (container.style && container.style.height) {
      currentHeight = parseFloat(container.style.height) || 300;
    }

    const newHeight = Math.max(300, currentHeight + deltaHeight);

    setNodes((nodes) =>
      nodes.map((n) => {
        if (n.id === containerId) {
          return {
            ...n,
            style: {
              ...(n.style || {}),
              height: `${newHeight}px`,
            },
          };
        }
        return n;
      })
    );
  }
};

const workflowData = computed(() => {
  return JSON.stringify(
    {
      title: workflowTitle.value,
      nodes: getNodes.value.map((n) => ({
        id: n.id,
        type: n.type,
        data: n.data,
        position: n.position,
        ...(n.style && { style: n.style }),
        ...(n.parentNode && { parentNode: n.parentNode }),
        ...(n.extent && { extent: n.extent }),
      })),
      edges: getEdges.value,
    },
    null,
    2
  );
});

const logElements = (changes) => {
  if (changes && Array.isArray(changes)) {
    changes.forEach((change) => {
      if (change.type === "remove") {
        const removedNode = getNodes.value.find((n) => n.id === change.id);
        if (removedNode?.type === "nodeContainer") {
          const children = getNodes.value.filter(
            (n) => n.parentNode === removedNode.id
          );

          if (children.length > 0) {
            const childIdsToRemove = children.map((c) => c.id);

            setNodes(
              getNodes.value.filter((n) => !childIdsToRemove.includes(n.id))
            );

            setEdges(
              getEdges.value.filter(
                (edge) =>
                  !childIdsToRemove.includes(edge.source) &&
                  !childIdsToRemove.includes(edge.target)
              )
            );

            console.log(
              `컨테이너 [${removedNode.data.name}] 삭제: ${childIdsToRemove.length}개의 자식 노드 자동 삭제됨.`
            );
          }
        }
        if (removedNode?.parentNode) {
          const removedNodeParentId = removedNode.parentNode;

          nextTick(() => {
            const container = getNodes.value.find(
              (n) => n.id === removedNodeParentId
            );
            let currentHeight = 300;
            if (container?.style?.height) {
              currentHeight = parseFloat(container.style.height) || 300;
            }

            if (currentHeight > 300) {
              updateParentContainerHeight(
                removedNodeParentId,
                -NODE_HEIGHT_INCREMENT
              );
            }
          });
        }
      }
    });
  }
};
watch(workflowData, logElements);

const dataInput = ref("");

const applyJsonData = () => {
  try {
    const data = JSON.parse(dataInput.value);

    if (data && Array.isArray(data.nodes) && Array.isArray(data.edges)) {
      if (data.title) {
        workflowTitle.value = data.title;
      }

      setNodes(data.nodes);

      const edgesWithDefaults = data.edges.map((edge) => ({
        ...edgeOptions.value,
        ...edge,
      }));

      setEdges(edgesWithDefaults);

      alert(
        `"${workflowTitle.value}" 워크플로우를 캔버스에 성공적으로 로드했습니다.`
      );

      nextTick(fitView);
      logElements();
    } else {
      alert("JSON 형식이 유효하지 않거나 nodes/edges 배열이 없습니다.");
    }
  } catch (e) {
    alert("JSON 파싱 에러: 입력된 데이터가 유효한 JSON 형식이 아닙니다.");
    console.error("JSON 파싱 에러:", e);
  }
};

onConnect((params) => {
  console.log("지금 실행이야");
  addEdges([
    {
      ...params,
      ...edgeOptions.value,
      id: `edge-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
    },
  ]);
  logElements();
});

const resetSelected = () => {
  setNodes((nodes) => nodes.map((n) => ({ ...n, selected: false })));
  setEdges((edges) => edges.map((e) => ({ ...e, selected: false })));
};

const findParentContainerAndCalculatePosition = (
  absolutePosition,
  movingNodeId,
  movingNodeDimensions
) => {
  const containerCheckPosition = movingNodeDimensions
    ? {
        x: absolutePosition.x + movingNodeDimensions.width / 2,
        y: absolutePosition.y + movingNodeDimensions.height / 2,
      }
    : absolutePosition;

  const container = getNodes.value.find((n) => {
    if (n.type !== "nodeContainer" || n.id === movingNodeId) {
      return false;
    }

    return (
      containerCheckPosition.x >= n.position.x &&
      containerCheckPosition.x <= n.position.x + (n.dimensions?.width || 0) &&
      containerCheckPosition.y >= n.position.y &&
      containerCheckPosition.y <= n.position.y + (n.dimensions?.height || 0)
    );
  });

  let parentId = undefined;
  let extentSetting = undefined;
  let newPosition = absolutePosition;

  if (container) {
    const parentPosition = container.position;

    newPosition = {
      x: absolutePosition.x - parentPosition.x,
      y: absolutePosition.y - parentPosition.y,
    };

    newPosition.y = Math.max(newPosition.y, CONTAINER_HEADER_HEIGHT);

    parentId = container.id;
    extentSetting = "parent";
  }

  return { parentId, extentSetting, newPosition };
};

provide("vueFlowFunctions", {
  elements,
  workflowTitle,
  onConnect,
  addEdges,
  getNodes,
  getEdges,
  fitView,
  setNodes,
  setEdges,
  onDragStart: (event, type) => {
    if (event.dataTransfer) {
      event.dataTransfer.setData("application/vueflow", type);
      event.dataTransfer.effectAllowed = "move";
    }
  },
});

const onDragOver = (event) => {
  event.preventDefault();
  if (event.dataTransfer) {
    event.dataTransfer.dropEffect = "move";
  }

  const OFFSET_X = 215;
  const OFFSET_Y = 60;
  const absolutePosition = project({
    x: event.clientX - OFFSET_X,
    y: event.clientY - OFFSET_Y,
  });

  const { parentId } =
    findParentContainerAndCalculatePosition(absolutePosition);

  hoveredContainerId.value = parentId;
};

const onDrop = (event) => {
  const type = event.dataTransfer?.getData("application/vueflow");
  if (type) {
    const OFFSET_X = 215;
    const OFFSET_Y = 60;
    const absolutePosition = project({
      x: event.clientX - OFFSET_X,
      y: event.clientY - OFFSET_Y,
    });

    let { parentId, extentSetting, newPosition } =
      findParentContainerAndCalculatePosition(absolutePosition);

    let defaultData = { name: `새 ${type} 이름` };
    let defaultStyle = {};
    let labelText = `New ${type}`;
    switch (type) {
      case "customNode":
        defaultData.contents = "내용을 작성하세요.";
        labelText = "Node";
        break;
      case "conditionNode":
        defaultData.condition = "조건식";
        labelText = "Condition";
        break;
      case "endNode":
        labelText = "End";
        break;
      case "nodeContainer":
        parentId = undefined;
        extentSetting = undefined;
        defaultData.name = "Parent Container";
        defaultStyle = { width: "400px", height: "300px" };
        break;
    }

    const newNode = {
      id: `node-${Date.now()}`,
      type,
      label: labelText,
      position: newPosition,
      data: defaultData,
      style: defaultStyle,
      parentNode: parentId,
      extent: extentSetting,
    };

    elements.value.push(newNode);

    if (parentId) {
      const childCount_after = getContainerChildCount(parentId);
      if (childCount_after >= 1) {
        updateParentContainerHeight(parentId, NODE_HEIGHT_INCREMENT);
      }
    }

    hoveredContainerId.value = null;
    nextTick(() => {
      logElements();
    });
  }
};

const handleNodeMoveDrag = (event) => {
  const movedNode = event.node;
  if (movedNode.type === "nodeContainer") {
    hoveredContainerId.value = null;
    return;
  }

  if (movedNode.parentNode) {
    const parentNode = elements.value.find(
      (n) => n.id === movedNode.parentNode
    );

    if (parentNode && parentNode.dimensions && movedNode.dimensions) {
      const parentWidth = parentNode.dimensions.width;
      const parentHeight = parentNode.dimensions.height;
      const PADDING = 5;

      const minX = PADDING;
      const maxX = parentWidth - movedNode.dimensions.width - PADDING;

      const minY = CONTAINER_HEADER_HEIGHT;
      const maxY = parentHeight - movedNode.dimensions.height - PADDING;

      movedNode.position.x = Math.max(
        minX,
        Math.min(movedNode.position.x, maxX)
      );
      movedNode.position.y = Math.max(
        minY,
        Math.min(movedNode.position.y, maxY)
      );

      hoveredContainerId.value = null;
      return;
    }
  }

  const absolutePosition = movedNode.position;

  const { parentId } = findParentContainerAndCalculatePosition(
    absolutePosition,
    movedNode.id,
    movedNode.dimensions
  );

  hoveredContainerId.value = parentId;
};

const handleNodeMoveStop = (event) => {
  const movedNode = event.node;

  if (movedNode.type === "nodeContainer") {
    hoveredContainerId.value = null;
    logElements();
    return;
  }

  if (movedNode.parentNode) {
    hoveredContainerId.value = null;
    logElements();
    return;
  }

  const absolutePosition = movedNode.position;

  const {
    parentId: newParentId,
    extentSetting: newExtent,
    newPosition,
  } = findParentContainerAndCalculatePosition(
    absolutePosition,
    movedNode.id,
    movedNode.dimensions
  );

  const oldParentId = movedNode.parentNode;
  const isGrouping = newParentId && !oldParentId;

  if (
    movedNode.parentNode !== newParentId ||
    movedNode.position.y !== newPosition.y
  ) {
    setNodes((nodes) =>
      nodes.map((n) => {
        if (n.id === movedNode.id) {
          return {
            ...n,
            parentNode: newParentId,
            extent: newExtent,
            position: newPosition,
          };
        }
        return n;
      })
    );

    if (isGrouping) {
      nextTick(() => {
        const childCount_after = getContainerChildCount(newParentId);
        if (childCount_after >= 2) {
          updateParentContainerHeight(newParentId, NODE_HEIGHT_INCREMENT);
        }
      });
    }
  }

  hoveredContainerId.value = null;
  logElements();
};

const handleKeyDown = (event) => {
  const selectedElements = elements.value.filter((el) => el.selected);

  if (
    selectedElements.length > 0 &&
    (event.key === "Backspace" || event.key === "Delete")
  ) {
    if (
      event.target.tagName === "INPUT" ||
      event.target.tagName === "TEXTAREA"
    ) {
      return;
    }

    event.preventDefault();

    const idsToRemove = selectedElements.map((el) => el.id);

    const newElements = elements.value.filter(
      (el) => !idsToRemove.includes(el.id)
    );

    elements.value = newElements;

    const changes = selectedElements.map((el) => ({
      id: el.id,
      type: "remove",
      item: el,
    }));
    logElements(changes);
  }
};

onMounted(() => {
  window.addEventListener("keydown", handleKeyDown);
});

onBeforeUnmount(() => {
  window.removeEventListener("keydown", handleKeyDown);
});
</script>

<style>
.vue-flow__node {
  border: none !important;
  padding: 0 !important;
  min-width: 0 !important;
  min-height: 0 !important;
}

.vue-flow__node.selected .custom-node,
.vue-flow__node.selected .condition-node .rhombus,
.vue-flow__node.selected .end-node {
  box-shadow: 0 0 0 3px #3498db !important;
}
.vue-flow__edge.selected .vue-flow__edge-path {
  stroke-dasharray: 5, 5;
  animation: dashdraw 0.5s linear infinite;
}

@keyframes dashdraw {
  from {
    stroke-dashoffset: 10;
  }
  to {
    stroke-dashoffset: 0;
  }
}

.vue-flow__controls-button {
  width: 25px !important;
  height: 25px !important;
  margin: 5px !important;
  border: 1px solid #ddd !important;
  background-color: #f9f9f9 !important;
  border-radius: 4px !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
}

.vue-flow__controls-button svg {
  width: 16px !important;
  height: 16px !important;
  fill: #555 !important;
}

.vue-flow__handle {
  width: 10px;
  height: 10px;
  background: #3498db;
  border: 1px solid #fff;
  z-index: 10;
}
.vue-flow__handle.connectable {
  cursor: crosshair;
}
.vue-flow__handle.bottom {
  border-radius: 0 0 50% 50%;
  bottom: -5px;
}
.vue-flow__handle.top {
  border-radius: 50% 50% 0 0;
  top: -5px;
}
.vue-flow__handle.right {
  border-radius: 0 50% 50% 0;
  right: -5px;
  top: 50%;
  transform: translateY(-50%);
}

.vue-flow__handle.condition-false {
  background: #e74c3c;
}
.vue-flow__handle.condition-true {
  background: #2ecc71;
}
</style>

<style scoped>
#workflow-builder {
  display: flex;
  height: 100vh;
  width: 100vw;
  overflow-x: hidden;
}

.sidebar {
  flex: 1;
  min-width: 180px;
  padding: 15px;
  box-sizing: border-box;
  overflow-y: auto;
}
.palette {
  border-right: 1px solid #ddd;
  background-color: #f7f7f7;
}

.data-view {
  flex: 2;
  min-width: 250px;
  border-left: 1px solid #ddd;
  background-color: #f7f7f7;
  display: flex;
  flex-direction: column;
}

.json-output-area,
.json-input-area {
  flex: 1;
  padding: 15px;
  box-sizing: border-box;
  overflow: hidden;
}

.json-input-area {
  border-top: 1px solid #ddd;
}

.json-output-area pre {
  white-space: pre-wrap;
  word-wrap: break-word;
  height: calc(100% - 60px);
  overflow-y: auto;
  background-color: #eee;
  padding: 10px;
  border-radius: 4px;
}

.json-input-area textarea {
  width: 100%;
  height: calc(100% - 100px);
  padding: 10px;
  border: 1px solid #ccc;
  border-radius: 4px;
  box-sizing: border-box;
  resize: none;
  font-family: monospace;
  font-size: 0.85em;
  margin-bottom: 10px;
}

.json-input-area button {
  width: 100%;
  padding: 10px;
  background-color: #3498db;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-weight: bold;
}

.canvas-wrapper {
  flex: 7;
  height: 100%;
}
</style>
