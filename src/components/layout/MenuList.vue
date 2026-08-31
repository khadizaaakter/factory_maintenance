<template>
  <a-menu
    v-model:selectedKeys="selectedKeys"
    v-model:openKeys="openKeys"
    theme="dark"
    mode="inline"
    class="h-screen overflow-y-auto"
  >
    <!-- <a-menu-item key="Home" class="menu-item">
      <router-link :to="{ name: 'home' }">
        <dashboard-outlined />
        <span>Home</span>
      </router-link>
    </a-menu-item> -->
    <a-menu-item key="newMachineEntry" class="menu-item">
      <router-link :to="{ name: 'newMachineEntry' }">
        <plus-circle-outlined />
        <span>New Machine Entry</span>
      </router-link>
    </a-menu-item>
    <a-menu-item key="componentModification" class="menu-item">
      <router-link :to="{ name: 'componentModification' }">
        <tool-outlined />
        <span>Component Modification</span>
      </router-link>
    </a-menu-item>
    <a-menu-item key="maintenanceSchedule" class="menu-item">
      <router-link :to="{ name: 'maintenanceSchedule' }">
        <calendar-outlined />
        <span>Maintenance Schedule</span>
      </router-link>
    </a-menu-item>
    <a-menu-item key="maintenanceStatus" class="menu-item">
      <router-link :to="{ name: 'maintenanceStatus' }">
        <sync-outlined />
        <span>Maintenance Status</span>
      </router-link>
    </a-menu-item>
    <a-menu-item key="budget" class="menu-item">
      <router-link :to="{ name: 'budget' }">
        <dollar-outlined />
        <span>Budget & BOQ</span>
      </router-link>
    </a-menu-item>

    <a-menu-item key="actualCost" class="menu-item">
      <router-link :to="{ name: 'actualCost' }">
        <calculator-outlined />
        <span>Actual Cost & BOQ</span>
      </router-link>
    </a-menu-item>

    <a-menu-item key="machineInfo" class="menu-item">
      <router-link :to="{ name: 'machineInfo' }">
        <info-circle-outlined />
        <span>Machine Information</span>
      </router-link>
    </a-menu-item>
    <a-menu-item key="userManagement" class="menu-item">
      <router-link :to="{ name: 'userManagement' }">
        <team-outlined />
        <span>User Management</span>
      </router-link>
    </a-menu-item>
    <!-- <a-sub-menu key="settings">
      <template #title>
        <span>
          <SettingOutlined />
          <span>Settings</span>
        </span>
      </template>

    </a-sub-menu> -->

    <a-sub-menu key="settings">
      <template #title>
        <SettingOutlined />
        <span>Settings</span>
      </template>
      <a-menu-item key="factory">
        <router-link :to="{ name: 'factory' }">Factory</router-link>
      </a-menu-item>
      <a-menu-item key="machineName">
        <router-link :to="{ name: 'machineName' }">Machine Name</router-link>
      </a-menu-item>
      <a-menu-item key="mainPart">
        <router-link :to="{ name: 'mainPart' }">Main Part</router-link>
      </a-menu-item>
      <a-menu-item key="component">
        <router-link :to="{ name: 'component' }">Component</router-link>
      </a-menu-item>
      <!-- <a-menu-item key="partCategory">
        <router-link :to="{ name: 'partCategory' }">Part Category</router-link>
      </a-menu-item> -->
      <!-- <a-menu-item key="status">
        <router-link :to="{ name: 'status' }">Job Type</router-link>
      </a-menu-item> -->
      <a-menu-item key="maintenanceType">
        <router-link :to="{ name: 'maintenanceType' }">Maintenance Module</router-link>
      </a-menu-item>
      <a-menu-item key="maintenanceProcedure">
        <router-link :to="{ name: 'maintenanceProcedure' }">Maintenance Type</router-link>
      </a-menu-item>
    </a-sub-menu>
  </a-menu>
</template>
<script setup>
import {
  DashboardOutlined,
  PlusCircleOutlined,
  ToolOutlined,
  CalendarOutlined,
  SyncOutlined,
  InfoCircleOutlined,
  TeamOutlined,
  SettingOutlined,
  DollarOutlined,
  CalculatorOutlined,
  ProfileOutlined,
} from "@ant-design/icons-vue";

import { ref, watch } from "vue";
import { useRoute } from "vue-router";

const route = useRoute();
const selectedKeys = ref([route?.name]);
const openKeys = ref([]);

watch(
  () => route?.path,
  () => {
    // console.log(route?.path);
    openKeys.value = [route?.path?.split("/")?.at(1)];
  },
  { immediate: true }
);
</script>
