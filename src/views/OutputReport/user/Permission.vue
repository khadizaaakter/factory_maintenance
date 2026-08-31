<template>
  <MainLayout>
    <div class="p-4">
      <div class="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between mb-3">
        <input type="text" placeholder="Search User..." v-model="searchQuery" class="w-full sm:w-[300px] px-4 py-2 border rounded"
          @input="handleSearch" />
        <div>
          <!-- <button @click="isModalVisible = true" class="px-4 py-2 bg-[#000180] text-white rounded hover:bg-indigo-600">
            <PlusOutlined class="mr-2 align-middle" /> Add New Permissions
          </button> -->

          <div class="flex flex-wrap gap-2">
            <a-button type="default" @click="goBack" class="flex items-center px-3">
              <left-outlined /> Previous Page</a-button>
            <a-button class="flex items-center px-2.5" type="primary" @click="isModalVisible = true">
              <plus-outlined /> Add New Permission
            </a-button>
          </div>
          <!-- Add permission modal start -->
          <a-modal v-model:visible="isModalVisible" title="Add New User" @ok="handleSubmit" @cancel="handleCancel"
            :footer="null">
            <form @submit.prevent="addNewPermissions" class="space-y-4">
              <!-- Name Field -->
              <div>
                <label for="name" class="block text-sm font-medium text-gray-700">Permission Name</label>
                <input id="name" v-model="form.name" type="text" placeholder="Enter here..."
                  class="mt-1 w-full px-3 py-1.5 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500" />
              </div>

              <!-- Submit and Cancel Buttons -->
              <div class="flex justify-end space-x-2">
                <a-button type="default" @click="handleCancel">Cancel</a-button>
                <a-button type="primary" html-type="submit">Submit</a-button>
              </div>
            </form>
          </a-modal>
          <!-- Add permission modal end -->
        </div>
      </div>

      <!-- Snackbar for delete confirmation -->
      <div v-if="isSnackbarVisible" class="fixed bottom-4 right-4 bg-green-500 text-white px-4 py-2 rounded">
        {{ deletedMessage }}
        <button @click="isSnackbarVisible = false" class="ml-2">Close</button>
      </div>

      <!-- Permissions Table -->
      <div class="overflow-x-auto">
        <table class="min-w-full border border-gray-300">
          <thead>
            <tr class="bg-gray-100 text-gray-600 font-semibold border-b border-gray-300">

              <th class="py-4 px-4 text-left">Permissions Name</th>
              <th class="py-4 px-4 text-center">Actions</th>
            </tr>
          </thead>
          <tbody class="bg-white text-gray-800">
            <tr v-if="isLoading" class="border-b border-gray-300">
              <td colspan="2" class="py-4 text-center"><a-spin /></td>
            </tr>
            <tr v-if="!isLoading && (!permissions || permissions.length === 0)" class="border-b border-gray-300">
              <td colspan="2" class="py-4 text-center"> <a-empty description="No roles Found" class="my-6" /></td>
            </tr>
            <tr v-for="(permission, index) in permissions" :key="permission.id"
              :class="{ 'bg-gray-50': index % 2 === 0, 'bg-white': index % 2 !== 0 }" class="border-b border-gray-300">

              <td class="py-2 px-4">{{ permission.name }}</td>
              <td class="text-center py-2 w-16">
                <a-popconfirm title="Are you sure delete?" @confirm="() => deletePermission(permission.id)">
                  <button
                    class="bg-red-200 text-red-700 delete-btn inline-flex items-center justify-center p-2 size-8 hover:bg-red-700  rounded"
                    type="text" danger>
                    <delete-outlined class="" /> </button>
                </a-popconfirm>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </MainLayout>
</template>

<script setup>
import { onMounted, ref } from "vue";
import axios from "axios";
import Cookies from "js-cookie";
import MainLayout from "@/components/layout/MainLayout.vue";
import { LeftOutlined, PlusOutlined, DeleteOutlined } from "@ant-design/icons-vue";
import { apiBase } from "@/config";
import { useRouter } from "vue-router";

const router = useRouter();
const searchQuery = ref("");
const isLoading = ref(false);
const permissions = ref([]);
const backupPermissions = ref([]);
const isSnackbarVisible = ref(false);
const deletedMessage = ref("");
const isModalVisible = ref(false);
const form = ref({
  name: "",
});


// permiision list
const getPermissions = async () => {
  isLoading.value = true;
  try {
    const token = Cookies.get("mmms_session");
    const config = {
      headers: { Authorization: `Bearer ${token}` },
    };
    const res = await axios.get(`${apiBase}/permissions`, config);
    permissions.value = res?.data?.permissions || [];
    backupPermissions.value = [...permissions.value];
  } catch (err) {
    console.error(err);
  } finally {
    isLoading.value = false;
  }
};

// serch permission
const handleSearch = () => {
  const searchTerm = searchQuery.value.toLowerCase();
  permissions.value = searchTerm
    ? backupPermissions.value.filter((permission) =>
      permission.name.toLowerCase().includes(searchTerm)
    )
    : [...backupPermissions.value];
};

// delete permission
const deletePermission = async (id) => {
  isLoading.value = true;
  try {
    const token = Cookies.get("mmms_session");
    const config = {
      headers: { Authorization: `Bearer ${token}` },
    };
    const res = await axios.delete(`${apiBase}/permissions/${id}`, config);
    if (res.status === 200 || res.status === 204) {
      deletedMessage.value = "Permission deleted successfully";
      isSnackbarVisible.value = true;
      await getPermissions();
    }
  } catch (err) {
    console.error(err);
  } finally {
    isLoading.value = false;
  }
};

// add new permmssion
const addNewPermissions = async () => {
  isLoading.value = true;
  try {
    const token = Cookies.get("mmms_session");
    const config = {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
    const payload = {
      name: form.value.name,  // Adjusted for form object reference
    };

    console.log("Payload:", payload); // Debugging line

    const res = await axios.post(`${apiBase}/permissions`, payload, config);
    if (res.status === 200 || res.status === 201) {
      // Reload permissions without redirect
      await getPermissions();
      isModalVisible.value = false;
      form.value.name = ""; // Reset form field
    } else {
      console.error(res.data.message);
    }
  } catch (err) {
    console.error(err);
  } finally {
    isLoading.value = false;
  }
};

// Navigate Back
const goBack = () => {
  router.back();
};

const handleCancel = () => {
  isModalVisible.value = false;
};

onMounted(getPermissions);
</script>

<style scoped>
input {
  outline: none;
}

.ant-modal-body {
  background-color: #f9f9f9;
}

.ant-form-item-label {
  font-weight: bold;
}

.ant-input,
.ant-select-selector {
  background-color: #f3f4f6;
  border-radius: 5px;
  border: 1px solid #d1d5db;
}

.delete-btn:hover {
  background-color: #fca5a5 !important;
}


</style>
