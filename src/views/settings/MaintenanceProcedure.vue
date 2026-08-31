<template>
  <MainLayout>
    <div class="p-4">
      <!-- Search and Add Permissions Section -->
      <div class="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between mb-3">
        <a-input
          placeholder="Search Maintenance Type..."
          class="w-full sm:w-[300px]"
          @input="searchList($event.target.value)"
        />

        <div class="flex flex-wrap gap-2">
          <a-button type="default" @click="goBack" class="flex items-center">
            <left-outlined /> Previous Page</a-button
          >
          <a-button class="flex items-center" type="primary" @click="isModalVisible = true">
            <plus-outlined /> Add Maintenance Type
          </a-button>
        </div>
      </div>

      <!-- Add permission modal start -->
      <a-modal
        v-model:visible="isModalVisible"
        title="Add Maintenance Type"
        @cancel="handleCancel"
        :footer="null"
      >
        <a-form @finish="addFrequencies" :model="form" class="space-y-4">
          <!-- Name Field -->
          <a-form-item
            name="name"
            label="Part Name"
            :rules="[
              {
                required: true,
                message: 'Please input your maintenance mype name!',
              },
            ]"
          >
            <a-input
              name="status"
              v-model:value="form.name"
              placeholder="Enter maintenance procedure name..."
            />
          </a-form-item>

          <a-form-item
            label="Status"
            :rules="[{ required: true, message: 'Please select a status!' }]"
          >
            <a-select
              v-model:value="form.status"
              placeholder="Select Status"
              class="border-gray-300 rounded-lg"
            >
              <a-select-option :value="1">Active</a-select-option>
              <a-select-option :value="0">Inactive</a-select-option>
            </a-select>
          </a-form-item>

          <!-- Submit and Cancel Buttons -->
          <div class="flex justify-end space-x-2">
            <a-button type="default" @click="handleCancel">Cancel</a-button>
            <a-button type="primary" html-type="submit">Submit</a-button>
          </div>
        </a-form>
      </a-modal>
      <!-- Add permission modal end -->

      <!-- Permissions Table -->
      <div class="overflow-x-auto mt-4">
        <table class="min-w-full border border-gray-300">
          <thead>
            <tr class="bg-gray-100 text-gray-600 font-semibold border-b border-gray-300">
              <th class="py-4 px-4 text-left">Maintenance Type</th>
              <th class="py-4 px-4 text-left">Status</th>
              <th class="py-4 px-4 text-center">Actions</th>
            </tr>
          </thead>
          <tbody class="bg-white text-gray-800">
            <tr
              v-if="maintenanceProcedureList.length === 0"
              class="border-b border-gray-300"
            >
              <td colspan="4" class="py-4 text-center">
                <a-spin />
                <a-empty description="No Maintenance Types Found" class="my-8" />
              </td>
            </tr>
            <tr
              v-for="(item, index) in maintenanceProcedureList"
              :key="item.MaintenanceProcedureID"
              :class="{ 'bg-gray-50': index % 2 === 0 }"
              class="border-b border-gray-300"
            >
              <td class="py-2 px-4">
                {{ item.MaintenanceProcedureName }}
              </td>
              <td class="py-2 px-4">
                {{ item.Active === "Y" ? "Active" : "Inactive" }}
              </td>
              <td class="text-center w-16 py-2">
                <button
                  type="button"
                  class="bg-blue-200 text-blue-700 edit-btn inline-flex items-center justify-center rounded p-2 size-8 hover:bg-blue-700"
                  @click="handleEdit(item)"
                >
                  <EditOutlined class="align-middle" />
                </button>
                <a-popconfirm
                  title="Are you sure delete?"
                  @confirm="() => deleteProcedure(item.MaintenanceProcedureID)"
                >
                  <button
                    type="button"
                    class="bg-red-200 text-red-700 delete-btn inline-flex items-center justify-center rounded p-2 size-8 hover:bg-red-700 ml-2"
                  >
                    <DeleteOutlined />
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
import { onMounted, reactive, ref } from "vue";
import { useRouter } from "vue-router";
import MainLayout from "@/components/layout/MainLayout.vue";
import {
  LeftOutlined,
  PlusOutlined,
  DeleteOutlined,
  EditOutlined,
} from "@ant-design/icons-vue";
import axios from "axios";
import { apiBase } from "../../config";
import { getTokenConfig } from "../../utilities/tokenConfig";
import { showNotification } from "../../utilities/notification";

const router = useRouter();

const isModalVisible = ref(false);
const isEditing = ref(false);
const editingId = ref(null);

const form = reactive({
  name: "",
  status: 1,
});

const maintenanceProcedureList = ref([]);
const isLoading = ref(false);

const getMaintenanceProcedure = async () => {
  try {
    isLoading.value = true;

    const response = await axios.get(
      `${apiBase}/maintenance_procedures`,
      getTokenConfig()
    );

    if (response?.status === 200) {
      maintenanceProcedureList.value = response.data.data;
    }
  } catch (error) {
    console.error(error);
    maintenanceProcedureList.value = [];
    showNotification("error", error?.message);
  } finally {
    isLoading.value = false;
  }
};

const addFrequencies = async () => {
  try {
    const payload = {
      MaintenanceProcedureName: form.name,
      Active: form.status === 1 ? "Y" : "N",
    };

    if (isEditing.value && editingId.value) {
      await axios.put(
        `${apiBase}/maintenance_procedures/${editingId.value}`,
        payload,
        getTokenConfig()
      );

      showNotification("success", "Updated successfully");
    } else {
      await axios.post(`${apiBase}/maintenance_procedures`, payload, getTokenConfig());

      showNotification("success", "Created successfully");
    }

    await getMaintenanceProcedure();
    handleCancel();
  } catch (error) {
    console.error(error);
    showNotification("error", error?.response?.data?.message || error.message);
  }
};

const handleEdit = (item) => {
  form.name = item.MaintenanceProcedureName;
  form.status = item.Active === "Y" ? 1 : 0;

  isEditing.value = true;
  editingId.value = item.MaintenanceProcedureID;

  isModalVisible.value = true;
};

const deleteProcedure = async (id) => {
  try {
    await axios.delete(`${apiBase}/maintenance_procedures/${id}`, getTokenConfig());

    showNotification("success", "Deleted successfully");

    await getMaintenanceProcedure();
  } catch (error) {
    console.error("DELETE ERROR:", error);

    showNotification("error", error?.response?.data?.message || error.message);
  }
};

const resetForm = () => {
  form.name = "";
  form.status = 1;
  isEditing.value = false;
  editingId.value = null;
};

const handleCancel = () => {
  resetForm();
  isModalVisible.value = false;
};
const goBack = () => {
  router.back();
};

onMounted(() => {
  getMaintenanceProcedure();
});
</script>

<style scoped>
.ant-modal-body {
  background-color: #f9f9f9;
}

.edit-btn:hover {
  background-color: #93c5fd !important;
  border-color: #93c5fd !important;
  color: #1d4ed8;
}

.delete-btn:hover {
  background-color: #fca5a5 !important;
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
