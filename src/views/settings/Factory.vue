<template>
  <MainLayout>
    <div class="p-4">
      <!-- Search and Add Permissions Section -->
      <div class="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between mb-3">
        <a-input
          :value="searchQuery"
          @input="(e) => (searchQuery = e.target.value)"
          placeholder="Search Factory..."
          class="w-full sm:w-[300px]"
          allow-clear
        />

        <div class="flex flex-wrap gap-2">
          <a-button type="default" @click="goBack" class="flex items-center">
            <left-outlined /> Previous Page</a-button
          >
          <a-button
            class="flex items-center"
            type="primary"
            @click="isModalVisible = true"
          >
            <plus-outlined /> Add New factory
          </a-button>
        </div>
      </div>

      <!-- Add permission modal start -->
      <a-modal
        v-model:visible="isModalVisible"
        :title="isEditing ? 'Edit Factory' : 'Add New Factory'"
        @cancel="handleCancel"
        :footer="null"
      >
        <a-form @finish="handleSubmit" :model="form">
          <!-- Insert form (shown when not editing) -->
          <div v-if="!isEditing" class="insert">
            <div>
              <label for="" class="font-semibold"
                >Factory Name <span class="text-red-600">*</span></label
              >
              <a-form-item
                class="mb-4"
                :rules="[{ required: true, message: 'Please input factory name!' }]"
              >
                <a-input
                  class="mt-1 bg-transparent"
                  v-model:value="form.FieldValue"
                  placeholder="Enter factory name..."
                />
              </a-form-item>
            </div>

            <div>
              <label for="" class="font-semibold"
                >Status <span class="text-red-600">*</span></label
              >
              <a-form-item>
                <a-select
                  v-model:value="form.Active"
                  placeholder="Select Status"
                  class="border-gray-300 rounded-lg mt-1"
                >
                  <a-select-option value="Y">Active</a-select-option>
                  <a-select-option value="N">Inactive</a-select-option>
                </a-select>
              </a-form-item>
            </div>
          </div>

          <!-- Edit form (shown when editing) -->
          <div v-else class="mb-4">
            <!-- <div>
              <label for="" class="font-semibold">Old Factory</label>
              <a-input class="mt-1 bg-transparent" v-model:value="form.OldValue" disabled />
            </div> -->
            <div>
              <label for="" class="font-semibold"
                >Factory Name <span class="text-red-600">*</span></label
              >
              <a-form-item
                class="mb-4"
                :rules="[{ required: true, message: 'Please input factory name!' }]"
              >
                <a-input
                  class="mt-1 bg-transparent"
                  v-model:value="form.FieldValue"
                  placeholder="Enter new factory name..."
                />
              </a-form-item>
            </div>
            <div>
              <label for="" class="font-semibold"
                >Status <span class="text-red-600">*</span></label
              >
              <a-form-item>
                <a-select
                  v-model:value="form.Active"
                  placeholder="Select Status"
                  class="border-gray-300 rounded-lg mt-1"
                >
                  <a-select-option value="Y">Active</a-select-option>
                  <a-select-option value="N">Inactive</a-select-option>
                </a-select>
              </a-form-item>
            </div>
          </div>

          <!-- Submit and Cancel Buttons -->
          <div class="flex justify-end space-x-2">
            <a-button @click="handleCancel">Cancel</a-button>
            <a-button :disabled="isLoading" type="primary" html-type="submit">
              {{ isEditing ? "Update" : "Submit" }}
            </a-button>
          </div>
        </a-form>
      </a-modal>
      <!-- Add permission modal end -->

      <!-- Permissions Table -->
      <div class="overflow-x-auto mt-4">
        <table class="min-w-full border border-gray-300">
          <thead>
            <tr class="bg-gray-100 text-gray-600 font-semibold border-b border-gray-300">
              <th class="py-4 px-4 text-left">Factory Name</th>
              <th class="py-4 px-4 text-left">Status</th>
              <th class="py-4 px-4 text-center">Actions</th>
            </tr>
          </thead>
          <tbody class="bg-white text-gray-800">
            <!-- <tr v-if="isLoading" class="border-b border-[#152A5A]">
              <td colspan="10" class="py-4 text-center"><a-spin /></td>
            </tr> -->
            <tr v-if="paginatedList.length === 0" class="border-b border-gray-300">
              <td colspan="4" class="py-4 text-center">
                <a-empty description="No Factories Found" class="my-8">
                  <a-spin v-if="isLoading" />
                </a-empty>
              </td>
            </tr>
            <tr
              v-for="(factory, index) in paginatedList"
              :key="factory.FactoryID || index"
              :class="{ 'bg-gray-50': index % 2 === 0 }"
              class="border-b border-gray-300"
            >
              <td class="py-2 px-4">{{ factory.FactoryName }}</td>
              <td class="py-2 px-4">
                <span :class="factory.Active === 'Y' ? 'text-green-500' : 'text-red-500'">
                  {{ factory.Active === "Y" ? "Active" : "Inactive" }}
                </span>
              </td>

              <td class="text-center w-16 py-2">
                <button
                  type="button"
                  class="bg-blue-200 text-blue-700 edit-btn inline-flex items-center justify-center rounded p-2 size-8 hover:bg-blue-700"
                  @click="handleEdit(factory.FactoryID)"
                >
                  <EditOutlined class="align-middle" />
                </button>
                <!-- <a-popconfirm title="Are you sure delete?" @confirm="
                  async () => {
                    const res = await deleteUser(user.id);
                    if (res) await fetchUsers();
                  }
                ">
                  <button type="button"
                    class="bg-red-200 text-red-700 delete-btn inline-flex items-center justify-center rounded p-2 size-8 hover:bg-red-700 ml-2">
                    <DeleteOutlined class="align-middle" />
                  </button>
                </a-popconfirm> -->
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
              (total, range) => `${range[0]}-${range[1]} of ${total} factories`
            "
          />
        </div>
      </div>
    </div>
  </MainLayout>
</template>

<script setup>
import Cookies from "js-cookie";
import { computed, onMounted, reactive, ref, watch } from "vue";
import { useRouter } from "vue-router";
import MainLayout from "@/components/layout/MainLayout.vue";
import {
  LeftOutlined,
  PlusOutlined,
  DeleteOutlined,
  EditOutlined,
} from "@ant-design/icons-vue";
import { apiBase } from "../../config";
import axios from "axios";
import { showNotification } from "../../utilities/notification";
import { getTokenConfig } from "../../utilities/tokenConfig";

const router = useRouter();

const form = ref({
  TableName: "Factory",
  FieldName: "FactoryName",
  FieldValue: "",
  SelectedId: "FactoryID",
  SelectedIdValue: "",
  Active: "",
});

const isModalVisible = ref(false);
const isEditing = ref(false);
const editingId = ref(null);

const isLoading = ref(false);

const factoriesList = ref([]);

const searchQuery = ref("");
const currentPage = ref(1);
const pageSize = ref(12);

const filteredList = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  if (!q) return factoriesList.value;
  return factoriesList.value.filter((f) =>
    (f.FactoryName || "").toLowerCase().includes(q)
  );
});

const paginatedList = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value;
  return filteredList.value.slice(start, start + pageSize.value);
});

watch(searchQuery, () => {
  currentPage.value = 1;
});

const getFactory = async () => {
  try {
    isLoading.value = true;
    const response = await axios.get(`${apiBase}/factories`, getTokenConfig());
    if (response?.status == 200) {
      console.log(response.data);
      factoriesList.value = response?.data;
      isLoading.value = false;
    }
  } catch (error) {
    console.error("Error fetching permissions:", error);
    factoriesList.value = [];
    showNotification("error", error?.message || "An error occurred while fetching data.");
    isLoading.value = false;
  }
};

const handleSubmit = async () => {
  isLoading.value = true;
  try {
    if (!form.value.Active) {
      form.value.Active = "Y";
    }

    if (isEditing.value) {
      const payload = {
        TableName: "Factory",
        FieldName: "FactoryName",
        FieldValue: form.value.FieldValue,
        SelectedId: "FactoryID",
        SelectedIdValue: editingId.value,
        Active: form.value.Active,
      };

      const response = await axios.post(
        `${apiBase}/machine_setting_update`,
        payload,
        getTokenConfig()
      );

      if (response?.status >= 200 && response?.status < 300) {
        showNotification(
          "success",
          response.data?.message || "Factory updated successfully."
        );
        handleCancel();
        await getFactory();
      } else {
        showNotification("error", response.data?.message || "Failed to update factory.");
      }
    } else {
      const payload = {
        TableName: "Factory",
        FieldName: "FactoryName",
        FieldValue: form.value.FieldValue,
        SelectedId: "FactoryID",
        SelectedIdValue: "",
        FactoryID: "",
        Active: form.value.Active,
      };

      const response = await axios.post(
        `${apiBase}/machine_settings_store`,
        payload,
        getTokenConfig()
      );

      if (response?.status >= 200 && response?.status < 300) {
        showNotification(
          "success",
          response.data?.message || "Factory created successfully."
        );
        handleCancel();
        await getFactory();
      } else {
        showNotification("error", response.data?.message || "Failed to create factory.");
      }
    }
  } catch (error) {
    showNotification("error", error.response?.data?.message || "Error saving factory");
  } finally {
    isLoading.value = false;
  }
};

const handleEdit = async (id) => {
  try {
    const response = await axios.get(`${apiBase}/factories/${id}`, getTokenConfig());
    if (response.data) {
      form.value = {
        TableName: "Factory",
        FieldName: "FactoryName",
        FieldValue: response.data.FactoryName,
        SelectedId: "FactoryID",
        SelectedIdValue: response.data.FactoryID, // This is crucial for updates
        Active: response.data.Active,
      };
      editingId.value = id;
      isEditing.value = true;
      isModalVisible.value = true;
    }
  } catch (error) {
    showNotification("error", error.response?.data?.message || "Error fetching factory");
  }
};

onMounted(() => {
  getFactory();
});

const handleCancel = () => {
  resetForm();
  isModalVisible.value = false;
};

const resetForm = () => {
  form.value = {
    TableName: "Factory",
    FieldName: "FactoryName",
    FieldValue: "",
    OldValue: "",
    Active: "Y",
  };
  editingId.value = null;
  isEditing.value = false;
};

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
  /* background-color: #f3f4f6; */
  border-radius: 5px;
  border: 1px solid #d1d5db;
}

.delete-btn:hover {
  background-color: #fca5a5 !important;
}
</style>
