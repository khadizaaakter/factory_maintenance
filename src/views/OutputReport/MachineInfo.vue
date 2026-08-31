<template>
  <MainLayout>
    <div class="p-4">
      <a-form @finish="getMaintenanceChart" :model="form">
        <div class="grid grid-cols-6 md:grid-cols-12 gap-4 mb-4">
          <!-- Factory Name-->
          <div class="flex flex-col col-span-6">
            <label class="text-gray-700 font-medium mb-1">Factory Name</label>
            <a-select
              v-model:value="form.FactoryID"
              :options="factoriesList"
              placeholder="Select Factory"
              :loading="isLoading"
              class="w-full"
              show-search
              allow-clear
              option-filter-prop="label"
              required
            ></a-select>
          </div>
          <!-- M/C Name-->
          <div class="flex flex-col col-span-6">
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
              required
            ></a-select>
          </div>
          <!-- Main Part -->
          <!-- <div class="flex flex-col col-span-6">
            <label class="text-gray-700 font-medium mb-1">Main Part</label>
            <a-select v-model:value="form.MainPartID" :options="mainPartsList" placeholder="Select Part"
              :loading="isLoading" class="w-full" show-search allow-clear
              option-filter-prop="label"></a-select>
          </div> -->

          <!-- Part category  -->
          <!-- <div class="flex flex-col col-span-6">
            <label class="text-gray-700 font-medium mb-1">Part category </label>
            <a-select v-model:value="form.PartCategoryID" :options="partCategoriesList" placeholder="Select Part"
              :loading="isLoading" class="w-full"></a-select>
          </div> -->

          <!-- Component name -->
          <!-- <div class="flex flex-col col-span-6">
            <label class="text-gray-700 font-medium mb-1">Component name </label>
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
          </div> -->

          <!-- Maintenance Type -->
          <!-- <div class="flex flex-col col-span-6">
            <label class="text-gray-700 font-medium mb-1">Maintenance Type</label>

            <a-select v-model:value="form.MaintenanceTypeID" :options="maintenanceTypesList"
              placeholder="Select Component" :loading="isLoading" class="w-full"></a-select>
          </div> -->
          <!-- Date -->
          <div class="flex flex-col col-span-6">
            <label class="text-gray-700 font-medium mb-1">Date</label>
            <a-date-picker v-model:value="form.Period" picker="month" class="w-full" />
          </div>
        </div>
        <div class="flex items-end">
          <a-button html-type="submit" type="primary">Filter</a-button>
        </div>
      </a-form>

      <!-- Responsive container for the table -->
      <div v-if="maintenanceChart.length" class="overflow-x-auto mt-4">
        <MachineInfoChart
          class="mt-4"
          :chart="maintenanceChart"
          :total-days="totalDays"
          :period="form.Period"
        />
      </div>
      <div
        v-else-if="hasSearched && !isLoading"
        class="mt-6 border border-dashed border-gray-300 rounded p-8 text-center text-gray-500"
      >
        No data found
      </div>
    </div>
  </MainLayout>
</template>

<script setup>
import { onMounted, reactive, ref } from "vue";
import MainLayout from "@/components/layout/MainLayout.vue";
import MachineInfoChart from "./MachineInfoChart.vue";
import axios from "axios";
import { apiBase } from "../../config";
import { getTokenConfig } from "../../utilities/tokenConfig";
import { showNotification } from "../../utilities/notification";
import dayjs from "dayjs";

const isLoading = ref(false);
const hasSearched = ref(false);
const maintenanceChart = ref([]);
const totalDays = ref(30);
const factoriesList = ref([]);
const machinesList = ref([]);
const mainPartsList = ref([]);
const componentsList = ref([]);
const partCategoriesList = ref([]);
const maintenanceTypesList = ref([]);

const form = reactive({
  FactoryID: "",
  MachineID: "",
  // MainPartID: "",
  PartCategoryID: "",
  // ComponentID: "",
  MaintenanceTypeID: "",
  Period: "",
});

const getMaintenanceChart = async () => {
  console.log("Payload being sent:", form);

  const payload = {
    FactoryID: form.FactoryID,
    MachineID: form.MachineID,
    // MainPartID: form.MainPartID,
    PartCategoryID: form.PartCategoryID,
    // ComponentID: form.ComponentID,
    MaintenanceTypeID: form.MaintenanceTypeID,
    Period: dayjs(form.Period).format("YYYYMM"),
  };

  console.log("Payload being sent:", payload);

  try {
    isLoading.value = true;
    const response = await axios.post(
      `${apiBase}/get_maintenance_chart`,
      payload,
      getTokenConfig()
    );
    if (response?.status == 200) {
      maintenanceChart.value = response?.data?.data || [];
      totalDays.value =
        Number(response?.data?.TotalDays) ||
        dayjs(payload.Period, "YYYYMM").daysInMonth() ||
        30;
      localStorage.setItem("date", payload.Period);
    }
  } catch (error) {
    console.error("Error fetching permissions:", error);
    maintenanceChart.value = [];
    showNotification("error", error?.message || "An error occurred while fetching data.");
  } finally {
    hasSearched.value = true;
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
        // value: factory.MainPartID,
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
        // value: factory.ComponentID,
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

const getPartCategories = async () => {
  try {
    isLoading.value = true;
    const response = await axios.get(`${apiBase}/part-categories`, getTokenConfig());
    if (response?.status == 200) {
      partCategoriesList.value = response?.data?.map((factory) => ({
        label: factory.PartCategoryName,
        value: factory.PartCategoryID,
      }));

      console.log(partCategoriesList.value);

      isLoading.value = false;
    }
  } catch (error) {
    console.error("Error fetching permissions:", error);
    partCategoriesList.value = [];
    showNotification("error", error?.message || "An error occurred while fetching data.");
    isLoading.value = false;
  }
};

const getMaintenanceTypes = async () => {
  try {
    isLoading.value = true;
    const response = await axios.get(`${apiBase}/maintenance_types`, getTokenConfig());
    if (response?.status == 200) {
      maintenanceTypesList.value = response?.data?.map((factory) => ({
        label: factory.MaintenanceTypeName,
        value: factory.MaintenanceTypeID,
      }));

      isLoading.value = false;
    }
  } catch (error) {
    console.error("Error fetching permissions:", error);
    maintenanceTypesList.value = [];
    showNotification("error", error?.message || "An error occurred while fetching data.");
    isLoading.value = false;
  }
};

onMounted(() => {
  getFactory();
  getMachines();
  getMainParts();
  getComponent();
  getPartCategories();
  getMaintenanceTypes();
});
</script>
