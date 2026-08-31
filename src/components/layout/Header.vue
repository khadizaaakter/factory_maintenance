<template>
  <a-layout-header style="background: #fff; padding: 0px 15px">
    <nav class="flex lg:space-x-4 items-center justify-between lg:justify-end">
      <!-- Sidebar Toggle Icon -->
      <Icon class="size-7 text-gray-700 cursor-pointer block lg:hidden" icon="icon-park-outline:application-menu"
        @click="openSidebar" />

      <!-- Avatar and Name -->
      <div class="flex items-center gap-x-3">
        <div>
          <a-avatar class="bg-gray-400 me-2" :size="40">
            <template #icon>
              <img src="@/assets/images/vite.svg" alt="" />
            </template>
          </a-avatar>
          <span class="font-medium text-gray-700">{{ userInfo?.name || 'Guest' }}</span>
        </div>

        <!-- Notification Icon -->
        <a-button type="text" shape="circle" class="text-gray-700 flex items-center justify-center text-base">
          <template #icon>
            <Icon icon="mdi:bell" />
          </template>
        </a-button>

        <!-- Logout Button -->
        <a-button type="text" class="text-gray-700 flex gap-1 items-center text-base m-0 md:p-2" @click="handleLogout"
          style="margin: 0;">
          <template #icon>
            <Icon icon="mdi:logout" />
          </template>
          Logout
        </a-button>
      </div>
    </nav>

    <!-- Sidebar with Backdrop -->
    <div v-if="isSidebarOpen" class="fixed inset-0 z-50 flex">
      <!-- Backdrop -->
      <div class="fixed inset-0 bg-black opacity-50" @click="closeSidebar"></div>

      <!-- Sidebar Content -->
      <div class="relative w-64 bg-[#8b9373] h-full shadow-lg z-10 ">
        <button class="absolute top-2 right-2 bg-gray-100 p-1 rounded text-gray-700" @click="closeSidebar">
          <Icon icon="mdi:close" class="text-xl" />
        </button>
        <div class="p-0">
          <!-- <p class="text-gray-700 p-2"></p> -->
          <div
            class="text-uppercase bg-[#8b9373] flex gap-2 items-center text-yellow-400 text-center font-bold text-uppercase text-xl  py-4 px-10 ">
            MCF
          </div>
          <Menu />
        </div>
      </div>
    </div>
  </a-layout-header>
</template>

<script setup>
import Menu from "./MenuList.vue";
import { useLoginStore } from "@/stores/login.js";
import { storeToRefs } from "pinia";
import { useRouter } from "vue-router";
import { ref } from "vue";
import { Icon } from "@iconify/vue";

const loginStore = useLoginStore();
const { userInfo } = storeToRefs(loginStore);
const router = useRouter();

// Sidebar open state
const isSidebarOpen = ref(false);

const openSidebar = () => {
  isSidebarOpen.value = true;
};

const closeSidebar = () => {
  isSidebarOpen.value = false;
};

// Logout handler
const handleLogout = () => {
  loginStore.logout(router);
};
</script>


<style scoped>
.header-container {
  display: flex;
  justify-content: end;
  gap: 40px;
  align-items: center;
  padding: 0 20px !important;
  height: auto !important;
  line-height: normal !important;
  padding: 20px;
}

.user-profile {
  display: flex;
  align-items: center;
  gap: 10px;
}

.user-info {
  display: flex;
  flex-direction: column;
}

.user-name {
  font-weight: 500;
  color: #333;
  font-size: 14px;
}

.user-role {
  color: #666;
  font-size: 12px;
}

.new-request-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #333;
  font-size: 13px;
  text-align: right;
}

.plus-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #4caf50;
  color: white;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  font-size: 16px;
}

@media (max-width: 991.98px) {
  .header-container {
    justify-content: space-between;
  }
}
</style>
