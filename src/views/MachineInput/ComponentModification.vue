<template>
  <MainLayout>
    <div class="p-4">
      <!-- Form Section -->
      <a-form @finish="getMaintenanceMaster" :model="form">
        <div class="grid grid-cols-1 md:grid-cols-5 gap-4 mb-4">
          <!-- Machine Name -->
          <div class="flex flex-col">
            <label class="text-gray-700 font-medium mb-1">Factory</label>
            <a-select
              v-model:value="form.FactoryID"
              :options="factoriesList"
              placeholder="Select Factory"
              :loading="isLoading"
              class="w-full"
              show-search
              allow-clear
              option-filter-prop="label"
            ></a-select>
          </div>
          <!-- Machine Name -->
          <div class="flex flex-col">
            <label class="text-gray-700 font-medium mb-1">Machine Name</label>
            <a-select
              v-model:value="form.MachineID"
              :options="machinesList"
              placeholder="Select Machine"
              :loading="isLoading"
              class="w-full"
              show-search
              allow-clear
              option-filter-prop="label"
            ></a-select>
          </div>

          <!-- Main Part -->
          <div class="flex flex-col">
            <label class="text-gray-700 font-medium mb-1">Main Part</label>
            <a-select
              v-model:value="form.MainPartID"
              :options="mainPartsList"
              placeholder="Select Part"
              :loading="isLoading"
              class="w-full"
              show-search
              allow-clear
              option-filter-prop="label"
            ></a-select>
          </div>
          <!-- Component Name  -->
          <div class="flex flex-col">
            <label class="text-gray-700 font-medium mb-1">Component Name </label>
            <a-select
              v-model:value="form.ComponentID"
              :options="componentsList"
              placeholder="Select Component"
              :loading="isLoading"
              class="w-full"
              show-search
              allow-clear
              option-filter-prop="label"
            ></a-select>
          </div>

          <!-- Submit Button -->
          <div class="flex items-end">
            <a-button html-type="submit" type="primary">Filter</a-button>
          </div>
        </div>
      </a-form>

      <!-- Table Section -->
      <div class="overflow-x-auto">
        <table class="min-w-full table-auto border border-gray-300 text-left">
          <thead>
            <tr class="bg-gray-100">
              <th class="px-4 py-2 border">Machine Name</th>
              <th class="px-4 py-2 border">Main Part</th>
              <!-- <th class="px-4 py-2 border">Component ID</th> -->
              <!-- <th class="px-4 py-2 border">Part Category</th> -->
              <th class="px-4 py-2 border">Component Name</th>
              <th class="px-4 py-2 border">Code No.</th>
              <th class="px-4 py-2 border">Maint. Module</th>
              <th class="px-4 py-2 border">Action</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="isLoading" class="border-b border-gray-300">
              <td colspan="10" class="py-4 text-center">
                <a-empty
                  description="loading . . ."
                  class="my-8 font-semibold text-center"
                >
                  <a-spin />
                </a-empty>
              </td>
            </tr>
            <tr
              v-if="maintenanceMasterList.length === 0"
              class="border-b border-gray-300"
            >
              <td colspan="10" class="py-4 text-center">
                <h2>No Data Found!</h2>
              </td>
            </tr>
            <tr
              v-for="record in maintenanceMasterList"
              :key="record.MaintenanceMasterID || record.CodeNo"
              class="hover:bg-gray-50"
            >
              <td class="px-4 py-2 border">{{ record.MachineName }}</td>
              <td class="px-4 py-2 border">{{ record.MainPartName }}</td>
              <!-- <td class="px-4 py-2 border">{{ record.ComponentID }}</td> -->
              <!-- <td class="px-4 py-2 border">Part !</td> -->
              <td class="px-4 py-2 border">{{ record.ComponentName }}</td>
              <td class="px-4 py-2 border">{{ record.CodeNo }}</td>
              <td class="px-4 py-2 border">{{ record.MaintenanceTypeName }}</td>
              <td class="px-4 py-2 border">
                <div class="flex space-x-2">
                  <a-button
                    class="bg-blue-200 border-0 text-blue-600 hover:text-blue-700"
                    @click="showModal(record)"
                    >Edit</a-button
                  >
                  <a-button
                    class="bg-red-200 border-0"
                    danger
                    @click="deleteRecord(record)"
                    >Delete</a-button
                  >
                </div>
              </td>
            </tr>
          </tbody>
        </table>

        <!-- edit modal strat-->
        <a-modal v-model:open="open" centered title="Edit Record" :footer="null">
          <a-form layout="vertical" class="overflow-y-auto" :model="editRecord">
            <!-- Main Part -->
            <a-form-item label="Main Part">
              <a-select
                v-model:value="editRecord.MainPartID"
                :options="mainPartsList"
                placeholder="Select Part"
                :loading="isLoading"
                class="w-full"
              ></a-select>
            </a-form-item>
            <a-form-item label="Part Category">
              <a-select
                v-model:value="editRecord.PartCategoryID"
                :options="partCategoriesList"
                placeholder="Select Part Category"
                :loading="isLoading"
                class="w-full"
                allow-clear
              ></a-select>
            </a-form-item>
            <!-- Component Name -->
            <a-form-item label="Component Name">
              <a-select
                v-model:value="editRecord.ComponentID"
                class="w-full"
                :options="componentsList"
                placeholder="Select Component"
                :loading="isLoading"
              ></a-select>
            </a-form-item>
            <a-form-item label="Code No.">
              <a-input v-model:value="editRecord.CodeNo" />
            </a-form-item>
            <a-form-item label="Maint. Type">
              <a-select
                v-model:value="editRecord.MaintenanceTypeID"
                class="w-full"
                :options="maintenanceTypesList"
                placeholder="Maintenance Type"
                :loading="isLoading"
              ></a-select>
            </a-form-item>
            <!-- Submit and Cancel Buttons -->
            <div class="flex justify-end mt-4">
              <a-button type="default" class="mr-2" @click="open = false">
                Cancel
              </a-button>
              <a-button type="primary" :loading="isSubmitting" @click="updateMaintenance">
                Save
              </a-button>
            </div>
          </a-form>
        </a-modal>
        <!-- edit modal end-->
      </div>

      <!-- Delete Confirmation Modal -->
      <a-modal centered v-model:visible="showDeleteModal" title="Confirm Delete">
        <p>Do you want to delete this record?</p>
        <template #footer>
          <a-button type="primary" danger :loading="isDeleting" @click="confirmDelete"
            >Yes</a-button
          >
          <a-button :disabled="isDeleting" @click="showDeleteModal = false">No</a-button>
        </template>
      </a-modal>
    </div>
  </MainLayout>
</template>

<script setup>
import { onMounted, reactive, ref } from "vue";
import MainLayout from "@/components/layout/MainLayout.vue";
import axios from "axios";
import { apiBase } from "../../config";
import { getTokenConfig } from "../../utilities/tokenConfig";
import { showNotification } from "../../utilities/notification";
import { Form } from "ant-design-vue";

const showDeleteModal = ref(false);

const data = ref([
  {
    mcName: "IMM A1-260T",
    componentId: "548799545",
    mainPart: "Injection Molding Part",
    partCategory: "Hydraulic",
    componentName: "Grease EP-1",
    codeNo: "5000056968",
    maintType: "Catalog instruction – C",
  },
  {
    mcName: "IMM A1-260T",
    componentId: "879456611",
    mainPart: "Clamping Part",
    partCategory: "Lubricant",
    componentName: "Gear Oil ISO VG 220 (ENI RGB 220)",
    codeNo: "5000067786",
    maintType: "Experience – E",
  },
]);

const open = ref(false);
const editRecord = ref({
  MaintenanceMasterID: null,
  FactoryID: "",
  MachineID: "",
  MainPartID: "",
  ComponentID: "",
  PartCategoryID: null,
  MaintenanceTypeID: "",
  CodeNo: "",
});

const isLoading = ref(false);
const isSubmitting = ref(false);
const isDeleting = ref(false);
const recordToDelete = ref(null);
const factoriesList = ref([]);
const machinesList = ref([]);
const mainPartsList = ref([]);
const componentsList = ref([]);
const maintenanceTypesList = ref([]);
const partCategoriesList = ref([]);
const maintenanceMasterList = ref([]);

const form = reactive({
  FactoryID: "",
  MachineID: "",
  MainPartID: "",
  ComponentID: "",
});

const getMaintenanceMaster = async () => {
  console.log("Payload being sent:", form);

  const payload = {
    FactoryID: form.FactoryID,
    MachineID: form.MachineID,
    MainPartID: form.MainPartID,
    ComponentID: form.ComponentID,
  };
  console.log("Payload being sent:", payload);

  try {
    isLoading.value = true;
    const response = await axios.post(
      `${apiBase}/get_maintenance_master`,
      payload,
      getTokenConfig()
    );
    if (response?.status == 200) {
      maintenanceMasterList.value = response?.data?.data;
      console.log("Data", maintenanceMasterList.value);
      isLoading.value = false;
    }
  } catch (error) {
    console.error("Error fetching permissions:", error);
    maintenanceMasterList.value = [];
    showNotification("error", error?.message || "An error occurred while fetching data.");
    isLoading.value = false;
  }
};

const getFactory = async () => {
  try {
    isLoading.value = true;
    const response = await axios.get(`${apiBase}/factories`, getTokenConfig());
    if (response?.status == 200) {
      factoriesList.value = response?.data?.map((factory) => ({
        label: factory.FactoryName,
        value: factory.FactoryID,
      }));

      isLoading.value = false;
    }
  } catch (error) {
    console.error("Error fetching permissions:", error);
    factoriesList.value = [];
    showNotification("error", error?.message || "An error occurred while fetching data.");
    isLoading.value = false;
  }
};
const getMachines = async () => {
  try {
    isLoading.value = true;
    const response = await axios.get(`${apiBase}/machines`, getTokenConfig());
    if (response?.status == 200) {
      machinesList.value = response?.data?.map((factory) => ({
        label: factory.MachineName,
        value: factory.MachineID,
      }));

      isLoading.value = false;
    }
  } catch (error) {
    console.error("Error fetching permissions:", error);
    machinesList.value = [];
    showNotification("error", error?.message || "An error occurred while fetching data.");
    isLoading.value = false;
  }
};

const getMainParts = async () => {
  try {
    isLoading.value = true;
    const response = await axios.get(`${apiBase}/main-parts`, getTokenConfig());
    if (response?.status == 200) {
      mainPartsList.value = response?.data?.map((factory) => ({
        label: factory.MainPartName,
        value: factory.MainPartID,
      }));

      isLoading.value = false;
    }
  } catch (error) {
    console.error("Error fetching permissions:", error);
    mainPartsList.value = [];
    showNotification("error", error?.message || "An error occurred while fetching data.");
    isLoading.value = false;
  }
};
const getComponent = async () => {
  try {
    isLoading.value = true;
    const response = await axios.get(`${apiBase}/components`, getTokenConfig());
    if (response?.status == 200) {
      componentsList.value = response?.data?.map((factory) => ({
        label: factory.ComponentName,
        value: factory.ComponentID,
      }));

      isLoading.value = false;
    }
  } catch (error) {
    console.error("Error fetching permissions:", error);
    componentsList.value = [];
    showNotification("error", error?.message || "An error occurred while fetching data.");
    isLoading.value = false;
  }
};

const getMaintenanceTypes = async () => {
  try {
    isLoading.value = true;
    const response = await axios.get(`${apiBase}/maintenance_types`, getTokenConfig());
    if (response?.status == 200) {
      maintenanceTypesList.value = response?.data?.map((type) => ({
        label: type.MaintenanceTypeName,
        value: type.MaintenanceTypeID,
      }));
      isLoading.value = false;
    }
  } catch (error) {
    console.error("Error fetching maintenance types:", error);
    maintenanceTypesList.value = [];
    showNotification("error", error?.message || "An error occurred while fetching data.");
    isLoading.value = false;
  }
};

const getPartCategories = async () => {
  try {
    isLoading.value = true;
    const response = await axios.get(`${apiBase}/part-categories`, getTokenConfig());
    if (response?.status == 200) {
      partCategoriesList.value = response?.data?.map((category) => ({
        label: category.PartCategoryName,
        value: category.PartCategoryID,
      }));
      isLoading.value = false;
    }
  } catch (error) {
    console.error("Error fetching part categories:", error);
    partCategoriesList.value = [];
    showNotification("error", error?.message || "An error occurred while fetching data.");
    isLoading.value = false;
  }
};

onMounted(() => {
  getFactory();
  getMachines();
  getMainParts();
  getComponent();
  getMaintenanceTypes();
  getPartCategories();
});

const toNum = (v) => (v === null || v === undefined || v === "" ? null : Number(v));

const showModal = (record) => {
  editRecord.value = {
    MaintenanceMasterID: record.MaintenanceMasterID,
    FactoryID: toNum(record.FactoryID),
    MachineID: toNum(record.MachineID),
    MainPartID: toNum(record.MainPartID),
    ComponentID: toNum(record.ComponentID),
    PartCategoryID: toNum(record.PartCategoryID),
    MaintenanceTypeID: toNum(record.MaintenanceTypeID),
    CodeNo: record.CodeNo,
  };
  open.value = true;
};

const deleteRecord = (record) => {
  recordToDelete.value = record;
  showDeleteModal.value = true;
};

const confirmDelete = async () => {
  if (!recordToDelete.value?.MaintenanceMasterID) {
    showNotification("error", "Missing record ID.");
    return;
  }
  try {
    isDeleting.value = true;
    const response = await axios.delete(
      `${apiBase}/maintenance/${recordToDelete.value.MaintenanceMasterID}`,
      getTokenConfig()
    );
    if (response?.status === 200) {
      showNotification(
        "success",
        response?.data?.message || "Record deleted successfully"
      );
      maintenanceMasterList.value = maintenanceMasterList.value.filter(
        (r) => r.MaintenanceMasterID !== recordToDelete.value.MaintenanceMasterID
      );
      showDeleteModal.value = false;
      recordToDelete.value = null;
    }
  } catch (error) {
    console.error("Error deleting record:", error);
    showNotification(
      "error",
      error?.response?.data?.message || error?.message || "Delete failed."
    );
  } finally {
    isDeleting.value = false;
  }
};

const updateMaintenance = async () => {
  if (!editRecord.value.MaintenanceMasterID) {
    showNotification("error", "Missing record ID.");
    return;
  }
  try {
    isSubmitting.value = true;
    const payload = {
      FactoryID: editRecord.value.FactoryID,
      MachineID: editRecord.value.MachineID,
      MainPartID: editRecord.value.MainPartID,
      ComponentID: editRecord.value.ComponentID,
      PartCategoryID: editRecord.value.PartCategoryID,
      MaintenanceTypeID: editRecord.value.MaintenanceTypeID,
      CodeNo: editRecord.value.CodeNo,
    };
    const response = await axios.put(
      `${apiBase}/maintenance/${editRecord.value.MaintenanceMasterID}`,
      payload,
      getTokenConfig()
    );
    if (response?.status === 200) {
      showNotification(
        "success",
        response?.data?.message || "Record updated successfully"
      );
      open.value = false;
      await getMaintenanceMaster();
    }
  } catch (error) {
    console.error("Error updating record:", error);
    showNotification(
      "error",
      error?.response?.data?.message || error?.message || "Update failed."
    );
  } finally {
    isSubmitting.value = false;
  }
};
</script>
