import piniaPluginPersistedstate from "pinia-plugin-persistedstate";
import { createApp } from "vue";
import App from "./App.vue";
import Antd from "ant-design-vue";
import router from "./router";
import { lineSpinner } from 'ldrs'

import "./style.css";
import "ant-design-vue/dist/reset.css";
import { createPinia } from "pinia";

const app = createApp(App);

const pinia = createPinia();
pinia.use(piniaPluginPersistedstate);

lineSpinner.register();

app.use(router).use(Antd).use(pinia).mount("#app");
