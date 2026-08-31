<template>
  <a-layout class="min-h-screen">
    <SidebarComponent />
    <a-layout>
      <HeaderComponent />
      <a-layout-content class="p-8">
        <slot></slot>
      </a-layout-content>
      <a-layout-footer style="text-align: center">
        ACI limited ©{{ currentYear }} Created by ACI Developer
      </a-layout-footer>
    </a-layout>

  </a-layout>
</template>

<script setup>
import { ref } from "vue";
import HeaderComponent from "./Header.vue";
import SidebarComponent from "./Sidebar.vue";
const currentYear = ref(new Date().getFullYear());
</script>
