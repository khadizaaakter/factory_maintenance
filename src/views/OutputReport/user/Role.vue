<template>
  <MainLayout>
    <div class="p-4">
      <div class="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between mb-3">
        <input type="text" placeholder="Search User..." class="w-full sm:w-[300px] px-4 py-2 border rounded"
          @input="searchList($event.target.value)" />
        <div>
          <!-- <button @click="openModal(false)" class="px-4 py-2 bg-[#000180] text-white rounded hover:bg-indigo-600">
            <PlusOutlined class="mr-2 align-middle" /> Add New Role
          </button> -->
          <div class="flex flex-wrap gap-2">
            <a-button type="default" @click="goBack" class="flex items-center">
              <left-outlined /> Previous Page</a-button>
            <a-button class="flex items-center" type="primary" @click="openModal(false)">
              <plus-outlined /> Add New Role
            </a-button>
          </div>

          <!-- Add/Edit Role Modal -->
          <a-modal v-model:visible="isModalVisible" centered :title="isEditMode ? 'Edit Role' : 'Create New Role'"
            @ok="handleSubmit" @cancel="handleCancel" :footer="null">
            <form @submit.prevent="isEditMode ? performUpdateRole(roleId) : createRole()">
              <div class="grid grid-cols-1 gap-4 mt-3">
                <div class="flex flex-col mb-3">
                  <label for="name">Role Name</label>
                  <input id="name" v-model="formData.name" type="text" placeholder="Enter role name.."
                    class="px-4 py-1.5 border rounded col-span-2 mt-1 w-full" />
                </div>

                <div class="col-span-2 h-36 overflow-auto">
                  <p for="permissions">Select Permissions</p>
                  <p v-if="isLoading">Loading...</p>
                  <p class="mb-1" v-for="item in permissionList" :key="item?.id">
                    <label><input type="checkbox" :value="item?.name" v-model="formData.permission" />
                      <span class="align-baseline ml-2 capitalize">{{ item?.name }}</span></label>
                  </p>
                </div>
              </div>

              <!-- Submit and Cancel Buttons -->
              <div class="flex gap-x-2 justify-end mt-4">
                <a-button type="default" html-type="button" @click="handleCancel">
                  Cancel
                </a-button>
                <a-button type="primary" html-type="submit">
                  {{ isEditMode ? 'Update' : 'Submit' }}
                </a-button>
              </div>
            </form>
          </a-modal>
          <!-- Add/Edit Role Modal end -->
        </div>
      </div>

      <!-- Snackbar for delete confirmation -->
      <div v-if="isSnackbarVisible" class="fixed bottom-4 right-4 bg-green-500 text-white px-4 py-2 rounded">
        {{ deletedMessage }}
        <button @click="isSnackbarVisible = false" class="ml-2">Close</button>
      </div>

      <!-- role Table -->
      <div class="overflow-x-auto">
        <table class="min-w-full border border-gray-300">
          <thead>
            <tr class="bg-gray-100 text-gray-600 font-semibold border-b border-gray-300">

              <th class="py-4 px-4 text-center" colspan="2">Role</th>
              <th class="py-4 text-left">Permissions Name</th>
              <th class="py-4 px-4 text-center">Actions</th>
            </tr>
          </thead>
          <tbody class="bg-white text-gray-800">

            <tr v-if="isLoading" class="border-b border-gray-300">
              <td colspan="6" class="py-4 text-center"> <a-spin /></td>
            </tr>
            <tr v-if="!isLoading && (!roleList || roleList.length === 0)" class="border-b border-gray-300">
              <td colspan="5" class="py-4 text-center">
                <a-empty description="No roles Found" class="my-8" />
              </td>
            </tr>
            <tr v-for="(role, index) in roleList" :key="role?.id"
              :class="{ 'bg-gray-50': index % 2 === 0, 'bg-white': index % 2 !== 0 }" class="border-b border-gray-300">

              <td class="text-center py-2" colspan="2">{{ role?.name }}</td>
              <td>
                <div v-if="!role?.permissions?.length">-</div>
                <div v-else>
                  <span v-for="(permission, index) in role?.permissions" :key="index">
                    {{ permission?.name }}<span class="mr-1" v-if="index + 1 != role?.permissions?.length">,</span>
                  </span>
                </div>
              </td>
              <td class="text-center py-2 w-16">
                <div class="flex justify-center gap-x-2">
                  <!-- <a-button type="button"
                    class="bg-blue-200 text-blue-700 edit-btn rounded inline-flex items-center justify-center  "
                    @click="openModal(true, role)">
                    <EditOutlined class="align-middle" />
                  </a-button> -->
                  <a-popconfirm title="Are you sure delete?" @confirm="deleteRole(role?.id)">
                    <button type="button"
                      class=" bg-red-200 text-red-700 delete-btn rounded inline-flex items-center justify-center p-2 size-8 hover:bg-red-700 ">
                      <DeleteOutlined class="align-middle" />
                    </button>
                  </a-popconfirm>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </MainLayout>
</template>

<script setup>
import MainLayout from "@/components/layout/MainLayout.vue";
import { PlusOutlined, EditOutlined, DeleteOutlined, LeftOutlined } from "@ant-design/icons-vue";
import { onMounted, ref } from "vue";
import { useUserStore } from "@/stores/users";
import { storeToRefs } from "pinia";
import axios from "axios";
import { apiBase } from "../../../config";
import { useRouter } from "vue-router";
import Cookies from "js-cookie";
import { showNotification } from "../../../utilities/notification";


const router = useRouter();
const backupList = ref(null);
const roleList = ref(null);
const isModalVisible = ref(false);
const isEditMode = ref(false);
const selectedRole = ref(null);
const isDeleting = ref(false);

const userStore = useUserStore();
const { editRole, getPermission } = userStore;
const { isLoading } = storeToRefs(userStore);

const permissionList = ref(null);
const formData = ref({
  name: "",
  permission: [],
});

// roll list
const fetchData = async () => {
  const token = Cookies.get("mmms_session");
  const config = {
    headers: {
      Authorization: `Bearer ${token}`
    },

  };
  isLoading.value = true;
  try {

    const response = await axios.get(`${apiBase}/roles`, config);
    isLoading.value = false;
    if (response?.status == 200) {
      if (response?.data?.status == 'Success') {
        console.log(response?.data);
        roleList.value = response?.data?.role
        backupList.value = response?.data?.role
      }

    }
  } catch (error) {
    isLoading.value = false;
    roleList.value = [];
    backupList.value = [];
  }
}


//search role
const searchList = (query) => {
  roleList.value = query
    ? backupList.value.filter((role) => role?.name?.toLowerCase().includes(query.toLowerCase()))
    : backupList.value;
};

const openModal = (editMode, role = null) => {
  isEditMode.value = editMode;
  isModalVisible.value = true;
  if (editMode && role) {
    formData.value = { name: role.name, permission: [...role.permissions.map((perm) => perm.name)] };
    selectedRole.value = role;
  } else {
    formData.value = { name: "", permission: [] };
  }
};


// create role
const createRole = async () => {
  const token = Cookies.get("mmms_session");
  const config = {
    headers: {
      Authorization: `Bearer ${token}`
    },
  };
  try {
    const response = await axios.post(`${apiBase}/roles`, formData.value, config);
    if (response?.data?.status === 200 && response?.data?.message === "Success") {
      showNotification("Success", response?.data?.message);
    }
    isModalVisible.value = false;
    fetchData();
  } catch (error) {
    isLoading.value = false;
    console.error(error);
    showNotification("error", error?.message);
    isModalVisible.value = false;
  }
};

// delete roll
const deleteRole = async (id) => {
  isDeleting.value = true;
  try {
    const token = Cookies.get("mmms_session");
    const config = {
      headers: {
        Authorization: `Bearer ${token}`
      },
    };
    const response = await axios.delete(`${apiBase}/roles/${id}`, config);
    isDeleting.value = false;
    if (response?.data?.status == 200 && response?.data?.message === "Success") {

      showNotification("Success", response?.data?.message);
    }
    isDeleting.value = false;
    fetchData();
  } catch (error) {
    isDeleting.value = false;
    isLoading.value = false;
    fetchData();
    showNotification("error", error?.message);

  }
};


// const performUpdateRole = async () => {
//   const res = await editRole(selectedRole.value.id, formData.value); // Use editRole from userStore
//   await fetchData();
//   isModalVisible.value = false;
//   res?.status === 204 ? showNotification("success", "Role updated successfully") : showNotification("error", "Failed to update role");
// };
const performUpdateRole = async (roleId, roleData) => {
  try {
    const token = Cookies.get("mmms_session");
    const config = {
      headers: {
        Authorization: `Bearer ${token}`
      }
    };
    const response = await axios.put(`${apiBase}/roles/${roleId}`, roleData, config);
    if (response.data.status == 200 && response.data.message === "Success") {
      console.log(`Updating role with ID: ${roleId}, Data:`, roleData);
      showNotification("Success", response?.data?.message);
    }
    isModalVisible.value = false;
    fetchData();
  } catch (error) {
    isLoading.value = false;
    console.log(error);
    showNotification("error", error?.message);
    isModalVisible.value = false;
  }
};


const handleCancel = () => {
  isModalVisible.value = false;
  formData.value = { name: "", permission: [] };
};


// Navigate Back
const goBack = () => {
  router.back();
};


onMounted(async () => {
  await fetchData();
  permissionList.value = await getPermission();
});
</script>


<style scoped>
.delete-btn:hover {
  background-color: #fca5a5 !important;
  color: #b91c1c !important;
}
</style>