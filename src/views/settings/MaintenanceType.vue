<template>
  <MainLayout>
    <div class="p-4">
      <!-- Search and Add Permissions Section -->
      <div class="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between mb-3">
        <a-input
          :value="searchQuery"
          @input="(e) => (searchQuery = e.target.value)"
          placeholder="Search maintenance module..."
          class="w-full sm:w-[300px]"
          allow-clear
        />

        <div class="flex flex-wrap gap-2">
          <a-button type="default" @click="goBack" class="flex items-center px-2">
            <left-outlined />Previous Page</a-button
          >
          <a-button
            class="flex items-center px-2"
            type="primary"
            @click="isModalVisible = true"
          >
            <plus-outlined />Add Maintenance Module
          </a-button>
        </div>
      </div>
      <!-- Add permission modal start -->
      <a-modal
        v-model:visible="isModalVisible"
        :title="editingId ? 'Edit Maintenance Module' : 'Add Maintenance Module'"
        @cancel="handleCancel"
        :footer="null"
      >
        <a-form @finish="submitMaintenanceType" :model="form" class="space-y-4">
          <!-- Name Field -->
          <a-form-item
            label="Part Name"
            :rules="[
              {
                required: true,
                message: 'Please input your maintenance module name!',
              },
            ]"
          >
            <a-input
              v-model:value="form.name"
              placeholder="Enter maintenance Module name..."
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
            <a-button type="primary" html-type="submit" :loading="isSubmitting"
              >Submit</a-button
            >
          </div>
        </a-form>
      </a-modal>
      <!-- Add permission modal end -->

      <!-- Permissions Table -->
      <div class="overflow-x-auto mt-4">
        <table class="min-w-full border border-gray-300">
          <thead>
            <tr class="bg-gray-100 text-gray-600 font-semibold border-b border-gray-300">
              <th class="py-4 px-4 text-left">Maintenance Module</th>
              <th class="py-4 px-4 text-left">Status</th>
              <th class="py-4 px-4 text-center">Actions</th>
            </tr>
          </thead>
          <tbody class="bg-white text-gray-800">
            <tr v-if="paginatedList.length === 0" class="border-b border-gray-300">
              <td colspan="4" class="py-4 text-center">
                <a-empty description="No Maintenance Modules Found" class="my-8" />
                <a-spin v-if="isLoading" />
              </td>
            </tr>
            <tr
              v-for="(frequency, index) in paginatedList"
              :key="frequency.MaintenanceTypeID || index"
              :class="{ 'bg-gray-50': index % 2 === 0 }"
              class="border-b border-gray-300"
            >
              <td class="py-2 px-4">{{ frequency.MaintenanceTypeName }}</td>
              <td class="py-2 px-4">
                {{ frequency.Active === "Y" ? "Active" : "Inactive" }}
              </td>
              <td class="text-center w-16 py-2">
                <button
                  type="button"
                  class="bg-blue-200 text-blue-700 edit-btn inline-flex items-center justify-center rounded p-2 size-8 hover:bg-blue-700"
                  @click="handleEditID(frequency.MaintenanceTypeID)"
                >
                  <EditOutlined class="align-middle" />
                </button>
                <a-popconfirm
                  title="Are you sure delete?"
                  @confirm="deleteMaintenanceType(frequency.MaintenanceTypeID)"
                >
                  <button
                    type="button"
                    class="bg-red-200 text-red-700 delete-btn inline-flex items-center justify-center rounded p-2 size-8 hover:bg-red-700 ml-2"
                  >
                    <DeleteOutlined class="align-middle" />
                  </button>
                </a-popconfirm>
              </td>
            </tr>
          </tbody>
        </table>

        <!-- Pagination -->
        <div class="flex justify-end mt-4" v-if="filteredList.length > 0">
          <a-pagination
            v-model:current="currentPage"
            v-model:page-size="pageSize"
            :total="filteredList.length"
            :show-size-changer="true"
            :page-size-options="['10', '20', '50', '100']"
            :show-total="
              (total, range) => `${range[0]}-${range[1]} of ${total} maintenance modules`
            "
          />
        </div>
      </div>
    </div>
  </MainLayout>
</template>

<script setup>
import { computed, onMounted, reactive, ref, watch } from "vue";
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
const editingId = ref(null);

const form = reactive({
  name: "",
  status: 1,
});

const maintenanceTypeList = ref([]);
const isLoading = ref(false);

const searchQuery = ref("");
const currentPage = ref(1);
const pageSize = ref(10);

const filteredList = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  if (!q) return maintenanceTypeList.value;
  return maintenanceTypeList.value.filter((t) =>
    (t.MaintenanceTypeName || "").toLowerCase().includes(q)
  );
});

const paginatedList = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value;
  return filteredList.value.slice(start, start + pageSize.value);
});

watch(searchQuery, () => {
  currentPage.value = 1;
});

const getMaintenanceType = async () => {
  try {
    isLoading.value = true;
    const response = await axios.get(`${apiBase}/maintenance_types`, getTokenConfig());
    if (response?.status == 200) {
      const data = response?.data;
      maintenanceTypeList.value = Array.isArray(data) ? data : data?.data || [];
      isLoading.value = false;
    }
  } catch (error) {
    console.error("Error fetching permissions:", error);
    maintenanceTypeList.value = [];
    showNotification("error", error?.message || "An error occurred while fetching data.");
    isLoading.value = false;
  }
};

onMounted(() => {
  getMaintenanceType();
});

const isSubmitting = ref(false);

const submitMaintenanceType = async () => {
  try {
    isSubmitting.value = true;

    const payload = {
      MaintenanceTypeName: form.name,
      Active: form.status === 1 ? "Y" : "N",
    };

    let response;
    if (editingId.value) {
      // ✅ Update (PUT)
      response = await axios.put(
        `${apiBase}/maintenance_types/${editingId.value}`,
        payload,
        getTokenConfig()
      );
    } else {
      // ✅ Create (POST)
      response = await axios.post(
        `${apiBase}/maintenance_types`,
        payload,
        getTokenConfig()
      );
    }

    if (response?.status === 200 || response?.status === 201) {
      showNotification(
        "success",
        editingId.value
          ? "Maintenance Module updated successfully"
          : "Maintenance Module created successfully"
      );

      // ✅ Refresh table
      await getMaintenanceType();

      // ✅ Reset form + close modal
      handleCancel();
    }
  } catch (error) {
    console.error("Submit error:", error);
    showNotification("error", error?.response?.data?.message || error.message);
  } finally {
    isSubmitting.value = false;
  }
};

const handleEditID = async (id) => {
  try {
    const response = await axios.get(
      `${apiBase}/maintenance_types/${id}`,
      getTokenConfig()
    );

    if (response.data) {
      editingId.value = id;
      form.name = response.data.MaintenanceTypeName;
      form.status = response.data.Active === "Y" ? 1 : 0;

      isModalVisible.value = true;
    }
  } catch (error) {
    console.error(error); // 👈 ADD THIS (important)
    showNotification(
      "error",
      error?.response?.data?.message || error.message || "Error fetching MaintenanceType"
    );
  }
};

const deleteMaintenanceType = async (id) => {
  try {
    const response = await axios.delete(
      `${apiBase}/maintenance_types/${id}`,
      getTokenConfig()
    );

    if (response?.status === 200 || response?.status === 204) {
      showNotification("success", "Maintenance Module deleted successfully");
      await getMaintenanceType();
    }
  } catch (error) {
    console.error("Delete error:", error);
    showNotification("error", error?.response?.data?.message || error.message);
  }
};

const handleCancel = () => {
  resetForm();
  isModalVisible.value = false;
};

const resetForm = () => {
  editingId.value = null;
  form.name = "";
  form.status = 1;
};

// const handleEdit = (index) => {
//   const frequency = frequenciesList.value[index];
//   Object.assign(form, frequency);
//   isModalVisible.value = true;
// };

const goBack = () => {
  router.back();
};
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
