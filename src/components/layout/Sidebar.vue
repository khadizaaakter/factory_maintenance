<template>
  <a-layout-sider v-model:collapsed="collapsed" collapsible class="fixed w-full">
    <div class="text-uppercase text-yellow-400 text-center hidden lg:block font-bold text-4xl py-4 px-2 ">
      MCF
    </div>

    <Menu />
  </a-layout-sider>
</template>

<script setup>
import Menu from "./MenuList.vue";
import { ref } from "vue";

const collapsed = ref(false);

</script>

<style>
.menu-item .anticon {
  display: inline-flex;
  align-items: center;
  font-size: 18px;
}

.menu-item span {
  display: inline-flex;
  align-items: center;
}
.ant-layout-sider-has-trigger {
  flex: 0 0 270px !important;
  max-width: 270px !important;
  min-width: 270px !important;
  width: 270px !important;
}

.ant-layout-sider-has-trigger .ant-layout-sider-trigger {
  width: 270px !important;
  background-color: #515643 !important;
}

.ant-menu-dark .ant-menu-item-selected {
  background-color: #515643 !important;
  font-weight: 600;
}

:where(.css-dev-only-do-not-override-17yhhjv).ant-menu-dark:not(.ant-menu-horizontal) .ant-menu-item:not(.ant-menu-item-selected):hover {
  color: #000 !important;
}

:where(.css-dev-only-do-not-override-17yhhjv).ant-menu-dark:not(.ant-menu-horizontal) .ant-menu-item:not(.ant-menu-item-selected):active {
  background-color: #515643 !important;
  color: #fff !important;
}

.ant-layout-sider-collapsed .logo-text {
  font-size: 0.8rem;
  display: none;
}

.collapse-logo-text {
  display: none;
}

.ant-layout-sider-collapsed .collapse-logo-text {
  display: block;
}

.ant-layout-sider-collapsed {
  flex: 0 0 100px !important;
  max-width: 100px !important;
  min-width: 100px !important;
  width: 100px !important;
}

.ant-layout-sider-collapsed .ant-layout-sider-trigger {
  width: 100px !important;
}

.ant-menu-title-content {
  display: flex;
  align-items: center;
}

:where(.css-dev-only-do-not-override-17yhhjv).ant-menu-dark .ant-menu-submenu-selected>.ant-menu-submenu-title {
  color: #000 !important;
}

:where(.css-dev-only-do-not-override-17yhhjv).ant-menu-dark .ant-menu-submenu-title:hover:not(.ant-menu-item-selected):not(.ant-menu-submenu-selected) {
  color: #000 !important;
}

.ant-layout-sider-collapsed .remove {
  display: none;
}

.sidebar-header {
  position: fixed;
  height: 70px;
  background-color: white;
  width: 270px;
  z-index: 9999999;

}


/* sidebar fixed */
.ant-menu-root {
  position: fixed;
  width: 270px;
  overflow-y: auto;
  z-index: 9999999;
  height: 80vh !important;
}

.ant-layout-sider-collapsed .ant-menu-root {
  width: 100px !important;
}


.ant-layout-sider-collapsed .sidebar-header {
  width: 100px !important;
  display: flex;
  justify-content: center;

}


.ant-layout-sider-collapsed .sidebar-header {
  width: 100px !important;
  display: flex;
  justify-content: center;

}
</style>
