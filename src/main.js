import "./assets/main.css";

import { createApp } from "vue";
import App from "./App.vue";

// 💡 Vue Flow의 핵심 스타일 임포트 (필수!)
import "@vue-flow/core/dist/style.css";
// 💡 기본 노드와 핸들의 모양을 위한 스타일 (선택적이지만 권장)
import "@vue-flow/core/dist/theme-default.css";

createApp(App).mount("#app");
