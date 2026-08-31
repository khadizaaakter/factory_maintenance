<template>
  <MainLayout>
    <div class="p-4">
      <div class="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between mb-3">
        <input type="text" placeholder="Search User..." class="w-full sm:w-[300px] px-4 py-2 border rounded"
          @input="searchList($event.target.value)" />

        <div class="overflow-x-auto max-w-full sm:mt-0 mt-2">
          <a-button-group class="whitespace-nowrap">
            <a-button class="px-2" type="primary" @click="$router.push({ name: 'userRole' })">
              Role List
            </a-button>

            <a-button class="px-2" type="primary" @click="$router.push({ name: 'userPermission' })">
              Permissions List
            </a-button>

            <a-button class="flex items-center px-2" type="primary" @click="isModalVisible = true">
              <PlusOutlined /> Add New User
            </a-button>
          </a-button-group>
        </div>

        <!-- add user modal start -->

        <a-modal v-model:visible="isModalVisible" title="Add New User" @ok="handleSubmit(form)" @cancel="handleCancel"
          :footer="null">
          <a-form :model="form" @finish="handleSubmit(form)" class="space-y-4" :layout="'vertical'">
            <!-- Name Field -->
            <a-form-item label="Name" name="name" :rules="[{ required: true, message: 'Please input the name!' }]">
              <a-input v-model:value="form.name" id="name" placeholder="Enter here..." />
            </a-form-item>

            <!-- Email Field -->
            <a-form-item label="Email" name="email"
              :rules="[{ required: true, message: 'Please input a valid email!', type: 'email' }]">
              <a-input v-model:value="form.email" id="email" type="email" placeholder="example@demo.com" />
            </a-form-item>

            <!-- Password Field -->
            <a-form-item label="Password" name="password"
              :rules="[{ required: true, message: 'Please input the password!' }]">
              <a-input-password v-model:value="form.password" id="password" placeholder="Password" />
            </a-form-item>

            <!-- Role Selection -->
            <a-form-item label="Select Role" name="roles"
              :rules="[{ required: true, message: 'Please select a role!' }]">
              <a-select v-model:value="form.roles" id="role" placeholder="Select Role" :loading="isLoading" allow-clear>
                <a-select-option v-for="(role, index) in rollList" :key="index" :value="role?.name">
                  {{ role?.name }}
                </a-select-option>
              </a-select>
            </a-form-item>

            <!-- Submit and Cancel Buttons -->
            <div class="flex justify-end mt-4">
              <a-button type="default" class="mr-2" @click="handleCancel">
                Cancel
              </a-button>
              <a-button type="primary" html-type="submit">
                Submit
              </a-button>
            </div>
          </a-form>
        </a-modal>
        <!-- ad user modal end -->

      </div>
      <div class="overflow-x-auto">
        <table class="min-w-full border border-gray-300">
          <thead>
            <tr class="bg-gray-100 text-gray-600 font-semibold border-b border-gray-300">

              <th class="py-4 px-4">User</th>
              <th class="py-4 px-4">Email</th>
              <th class="py-4 px-4">Role</th>
              <th class="py-4 px-4">Permissions</th>
              <th class="py-4 px-4 text-center">Actions</th>
            </tr>
          </thead>
          <tbody class="bg-white text-gray-800">
            <tr v-if="isLoading" class="border-b border-gray-300">
              <td colspan="6" class="py-4 text-center"><a-spin /></td>
            </tr>
            <tr v-if="!isLoading && (!usersList || usersList.length === 0)" class="border-b border-gray-300">
              <td colspan="5" class="py-4 text-center"> <a-empty description="No roles Found" class="my-8" /></td>
            </tr>
            <tr v-for="(user, index) in usersList" :key="user.id" :class="{
              'bg-gray-50': index % 2 === 0,
              'bg-white': index % 2 !== 0,
            }" class="border-b border-gray-300">

              <td class="py-2 px-4">{{ user.name }}</td>
              <td class="py-2 px-4">{{ user.email }}</td>
              <td class="py-2 px-4">
                <div v-if="user.roles.length">
                  <span v-for="(role, index) in user.roles" :key="index">
                    {{ role.name
                    }}<span class="mr-1" v-if="index + 1 < user.roles.length">,</span>
                  </span>
                </div>
                <div v-else>-</div>
              </td>
              <td class="py-2 px-4">
                <!-- Display all permissions here -->
                <div v-if="user?.permissions?.length">
                  <span v-for="(permission, index) in user?.permissions" :key="index">
                    {{ permission.name }}
                    <span class="mr-1" v-if="index + 1 < user.permissions.length">, </span>
                  </span>
                </div>
                <div v-else>-</div>
              </td>
              <td class="text-center w-16 py-2">
                <button type="button"
                  class="bg-blue-200 text-blue-700 edit-btn inline-flex items-center justify-center rounded p-2 size-8 hover:bg-blue-700"
                  @click="handleEdit(user.id)">
                  <EditOutlined class="align-middle" />
                </button>
                <a-popconfirm title="Are you sure delete?" @confirm="async () => {
                  const res = await deleteUser(user.id);
                  if (res) await fetchUsers();
                }
                  ">
                  <button type="button"
                    class="bg-red-200 text-red-700 delete-btn inline-flex items-center justify-center rounded p-2 size-8 hover:bg-red-700 ml-2">
                    <DeleteOutlined class="align-middle" />
                  </button>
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
import MainLayout from "@/components/layout/MainLayout.vue";
import Cookies from "js-cookie";
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
} from "@ant-design/icons-vue";
import { onMounted, ref } from "vue";
import { useUserStore } from "@/stores/users";
import axios from "axios";
import { apiBase } from "../../../config";
import { showNotification } from "../../../utilities/notification";
import { useRouter } from "vue-router";


const router = useRouter();
const usersList = ref([]);
const backupList = ref([]);
const isLoading = ref(false);
const isModalVisible = ref(false);
const rollList = ref([]);
const permissionList = ref([]);

const form = ref({
  name: "",
  email: "",
  password: "",
  roles: "",
});

const userStore = useUserStore();
const { deleteUser } = userStore;


// /fetch table data
const fetchUsers = async () => {
  isLoading.value = true;
  try {
    const token = Cookies.get("mmms_session");
    const config = {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
    const response = await axios.get(`${apiBase}/user_list`, config);
    isLoading.value = false;
    if (response?.status == 200) {
      if (response?.data?.status == 'success') {
        usersList.value = response?.data?.users
        backupList.value = response?.data?.users
      }
    }

  } catch (error) {
    //isLoading.value = false;
    isLoading.value = false;
    usersList.value = []

    console.log(error);
    showNotification("error", error?.message);
  }
};


// search list
const searchList = (query) => {
  usersList.value = query
    ? backupList.value.filter((user) =>
      user.name.toLowerCase().includes(query.toLowerCase())
    )
    : backupList.value;
};


// submit form
const handleSubmit = async (userInfo) => {

  isLoading.value = true;
  try {
    const token = Cookies.get("mmms_session");
    const config = {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
    const response = await axios.post(
      `${apiBase}/register`,
      userInfo,
      config
    );
    isLoading.value = false;
    if (response?.status == 201) {
      if (response?.data?.status == 'success') {
        console.log(response?.data);
        showNotification("success", response?.data?.message);
        fetchUsers();
        ressetForm();
      }
    } else if (response?.status === 200) {
      showNotification("error", response?.data?.message?.email?.at(0));
    }
    isModalVisible.value = false;

  } catch (error) {
    isLoading.value = false;
    console.log(error);
    showNotification("error", error?.message);
    isModalVisible.value = false;
  }
};


const ressetForm = () => {
  form.value = {
    name: "",
    email: "",
    password: "",
    roles: "",
  }
}

// role list
const getRoleList = async () => {
  isLoading.value = true;
  const token = Cookies.get("mmms_session");
  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  }
  try {
    const res = await axios.get(`${apiBase}/roles`, config);
    // console.log(res
    if (res?.status === 200) {
      console.log(res?.data?.role);
      rollList.value = res?.data?.role;
    }
    isLoading.value = false;
  } catch (error) {
    console.log(error);
    isLoading.value = false;
    rollList.value = [];
  }
}


const handleCancel = () => {
  isModalVisible.value = false;
};

// handle edit
const handleEdit = (id) => {
  router.push({ name: "editUser", params: { id } });
};

// get permission
const getPermissions = async () => {
  isLoading.value = true;
  const token = Cookies.get("mmms_session");
  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    }
  };
  try {
    const response = await axios.get(`${apiBase}/permissions`, config);

    if (response?.status == 200 && response?.data?.status === "Success") {
      permissionList.value = response?.data?.permissions;
      console.log(11, permissionList.value);

    }
  } catch (error) {
    console.error("Error fetching permissions:", error);
  }
};

onMounted(() => {
  getRoleList();
  fetchUsers();
  getPermissions();
});
</script>

<style scoped>
tr td {
  text-align: center;
}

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


.edit-btn:hover {
  background-color: #93c5fd !important;
  border-color: #93c5fd !important;
  color: #1d4ed8;
}

.delete-btn:hover {
  background-color: #fca5a5 !important;
}

:where(.css-dev-only-do-not-override-17yhhjv).ant-btn-group>.ant-btn-primary:not(:first-child):not(:disabled) {
  border-inline-start-color: #fff !important;
}

:where(.css-dev-only-do-not-override-17yhhjv).ant-btn-group>span:not(:last-child):not(:disabled),
:where(.css-dev-only-do-not-override-17yhhjv).ant-btn-group>.ant-btn-primary:not(:last-child):not(:disabled),
:where(.css-dev-only-do-not-override-17yhhjv).ant-btn-group>span:not(:last-child)>.ant-btn-primary:not(:disabled),
:where(.css-dev-only-do-not-override-17yhhjv).ant-btn-group>.ant-btn-primary:not(:last-child)>.ant-btn-primary:not(:disabled) {
  border-inline-end-color: #fff !important;
}

.ant-btn-primary:hover {
  background-color: #9fa58d !important;
}
</style>
