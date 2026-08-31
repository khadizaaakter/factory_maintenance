<template>
  <MainLayout>
    <div class="p-4">
      <!-- Form -->
      <a-form @finish="getMaintenanceSchedule" :model="form">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 mb-4 items-center">
          <!-- Factory Name -->
          <div class="col-span-2">
            <label class="text-gray-700 font-medium mb-2">Factory Name</label>
            <a-select
              v-model:value="form.factory"
              :options="factoriesList"
              placeholder="Select Factory"
              show-search
              class="w-full mt-1"
              :loading="isLoading"
            ></a-select>
          </div>

          <!-- Machine Name -->
          <div class="col-span-2">
            <label class="text-gray-700 font-medium mb-2">Machine Name</label>
            <a-select
              v-model:value="form.machine"
              :options="machinesList"
              placeholder="Select M/C"
              show-search
              option-filter-prop="label"
              class="w-full mt-1"
              :loading="isLoading"
            ></a-select>
          </div>

          <!-- Date -->
          <div class="col-span-4">
            <div class="flex gap-2 items-center">
              <div>
                <label class="text-gray-700 font-medium block mb-1">Date From</label>
                <a-date-picker v-model:value="form.startDate" class="w-4/4" />
              </div>
              <div>
                <label class="text-gray-700 font-medium block mb-1">Date To</label>
                <a-date-picker v-model:value="form.endDate" />
              </div>
              <div>
                <h2 class="text-white select-none">.</h2>
                <a-button html-type="submit" type="primary" class="w-24">Filter</a-button>
              </div>
            </div>
          </div>
        </div>
      </a-form>

      <!-- Table -->
      <div class="overflow-x-auto">
        <table class="w-full border-collapse border border-gray-300">
          <thead>
            <tr class="bg-blue-200">
              <th class="border px-4 py-2 font-semibold">Scheduled Date</th>
              <th class="border px-4 py-2 font-semibold">Factory</th>
              <th class="border px-4 py-2 font-semibold">Machine Name</th>
              <th class="border px-4 py-2 font-semibold">Main Part</th>
              <th class="border px-4 py-2 font-semibold">Component Name</th>
              <th class="border px-4 py-2 font-semibold">Maint. Type</th>
              <th class="border px-4 py-2 font-semibold">Status</th>
              <th class="border px-4 py-2 font-semibold">Remark</th>
              <th class="border px-4 py-2 font-semibold">Action</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="isLoading">
              <td colspan="11" class="py-4 text-center"><a-spin /> Loading...</td>
            </tr>
            <tr v-if="!isLoading && maintenanceScheduleList.length === 0">
              <td colspan="11" class="py-4 text-center">No Data Found!</td>
            </tr>
            <tr v-for="(row, index) in paginatedList" :key="row.scheduleId || index">
              <td class="border px-4 py-2">{{ row.ScheduledDate }}</td>
              <td class="border px-4 py-2">{{ row.Factory }}</td>
              <td class="border px-4 py-2">{{ row.MachineName }}</td>
              <td class="border px-4 py-2">{{ row.MainPart }}</td>
              <td class="border px-4 py-2">{{ row.ComponentName }}</td>
              <td
                class="border px-4 py-2"
                :style="{
                  color: maintenanceConfig[row.MaintenanceType]?.color,
                  fontWeight: 'bold',
                }"
              >
                {{ row.MaintenanceType }}
              </td>
              <!-- <td class="border px-4 py-2">
                <a-input type="text" :value="row.Unit" class="text-right" disabled />
              </td> -->
              <!-- <td class="border px-4 py-2">
                <a-input-number
                  v-model:value="row.ActualCost"
                  class="text-right"
                  @update:value="
                    row.TotalCost = Number(row.ActualCost) * Number(row.ActualQuantity)
                  "
                />
              </td> -->
              <!-- <td class="border px-4 py-2">
                <a-input-number
                  v-model:value="row.ActualQuantity"
                  class="text-right"
                  @update:value="
                    row.TotalCost = Number(row.ActualCost) * Number(row.ActualQuantity)
                  "
                />
              </td> -->
              <!-- <td class="border px-4 py-2">
                <a-input-number
                  v-model:value="row.TotalCost"
                  class="text-right"
                  disabled
                />
              </td> -->
              <td class="border px-4 py-2">
                <a-select
                  v-model:value="row.status"
                  :options="statusList"
                  placeholder="Select Status"
                  style="width: 110px"
                />
              </td>
              <td class="border px-4 py-2">
                <a-input v-model:value="row.Remark" placeholder="Enter remark" />
              </td>
              <td class="border px-4 py-2">
                <button
                  class="p-2 px-4 bg-blue-500 text-white rounded-lg"
                  @click="saveStatus(row)"
                >
                  Submit
                </button>
              </td>
            </tr>
          </tbody>
        </table>

        <!-- Pagination -->
        <div class="flex justify-end mt-4" v-if="maintenanceScheduleList.length > 0">
          <a-pagination
            v-model:current="currentPage"
            v-model:page-size="pageSize"
            :total="maintenanceScheduleList.length"
            :show-size-changer="true"
            :page-size-options="['10', '20', '50', '100']"
            :show-total="(total, range) => `${range[0]}-${range[1]} of ${total} items`"
          />
        </div>
      </div>
    </div>
  </MainLayout>
</template>

<script setup>
import { computed, onMounted, reactive, ref, watch } from "vue";
import MainLayout from "@/components/layout/MainLayout.vue";
import { showNotification } from "../../utilities/notification";
import { getTokenConfig } from "../../utilities/tokenConfig";
import { apiBase } from "../../config";
import axios from "axios";
import dayjs from "dayjs";

const maintenanceScheduleList = ref([]);
const factoriesList = ref([]);
const machinesList = ref([]);
const isLoading = ref(false);

const currentPage = ref(1);
const pageSize = ref(10);

const paginatedList = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value;
  return maintenanceScheduleList.value.slice(start, start + pageSize.value);
});

const form = reactive({
  factory: "",
  machine: "",
  startDate: "",
  endDate: "",
});

// color change -
const maintenanceConfig = {
  Clean: { color: "#f59e0b" },
  Check: { color: "#07BC11" },
  Repair: { color: "#ef4444" },
  Change: { color: "#6366f1" },
};

// Fetch factories
const getFactory = async () => {
  try {
    const response = await axios.get(`${apiBase}/factories`, getTokenConfig());
    if (response?.status === 200) {
      factoriesList.value = response.data.map((f) => ({
        label: f.FactoryName,
        value: f.FactoryID,
      }));
    }
  } catch (error) {
    console.error("Error fetching factories:", error);
    showNotification("error", "Failed to load factories.");
  }
};

// Fetch machines for selected factory
const getMachines = async (factoryId) => {
  if (!factoryId) {
    machinesList.value = [];
    form.machine = "";
    return;
  }
  try {
    const response = await axios.get(
      `${apiBase}/machines?factory=${factoryId}`,
      getTokenConfig()
    );
    if (response?.status === 200) {
      machinesList.value = response.data.map((m) => ({
        label: m.MachineName,
        value: m.MachineID,
      }));
    }
  } catch (error) {
    console.error("Error fetching machines:", error);
    machinesList.value = [];
    showNotification("error", "Failed to load machines.");
  }
};

// Watch factory change to reload machines
watch(
  () => form.factory,
  (newFactoryId) => {
    getMachines(newFactoryId);
  }
);

// Fetch maintenance schedule
const getMaintenanceSchedule = async () => {
  const params = {};
  if (form.factory) params.factory_id = form.factory;
  if (form.machine) params.machine_id = form.machine;
  if (form.startDate) params.start_date = dayjs(form.startDate).format("YYYY-MM-DD");
  if (form.endDate) params.end_date = dayjs(form.endDate).format("YYYY-MM-DD");

  try {
    isLoading.value = true;
    const response = await axios.get(`${apiBase}/maintenance_status_list`, {
      ...getTokenConfig(),
      params,
    });
    if (response?.status === 200) {
      maintenanceScheduleList.value = (response?.data?.data || []).map((row) => ({
        ...row,
        scheduleId: row.MaintenanceScheduleID,
        MainPartName: row.MainPart,
        MaintenanceTypeName: row.MaintenanceType,
        ActualCost: Number(row.UnitCost) || 0,
        ActualQuantity: Number(row.Quantity) || 0,
        TotalCost: Number(row.TotalCost) || 0,
        StatusID: row.StatusID ? Number(row.StatusID) : null,
        Remark: row.Remark || row.Remarks || "",
        status: row.StatusID ? Number(row.StatusID) : null,
      }));
      currentPage.value = 1;
    }
  } catch (error) {
    console.error("Error fetching schedule:", error);
    maintenanceScheduleList.value = [];
    showNotification("error", "Failed to fetch maintenance schedule.");
  } finally {
    isLoading.value = false;
  }
};

// Save status
const saveStatus = async (row) => {
  if (!row?.scheduleId) {
    showNotification("error", "Missing schedule ID, cannot update.");
    return;
  }

  if (!row.status) {
    showNotification("warning", "Please select a status.");
    return;
  }

  const payload = {
    StatusID: Number(row.status),
    Remark: row.Remark || "",
  };

  try {
    const response = await axios.post(
      `${apiBase}/maintenance_status_add/${row.scheduleId}`,
      payload,
      getTokenConfig()
    );

    if (response?.data?.success) {
      showNotification("success", response.data.message || "Status saved successfully.");
      await getMaintenanceSchedule();
    } else {
      showNotification("error", "Failed to save status.");
    }
  } catch (error) {
    console.error("Error saving status:", error);
    showNotification("error", error?.response?.data?.message || "Failed to save status.");
  }
};

// get status khadiza
const statusList = ref([]);

const getStatus = async () => {
  try {
    const response = await axios.get(`${apiBase}/status_get`, getTokenConfig());

    if (response?.status === 200) {
      const data = response.data?.data || response.data || [];

      statusList.value = data.map((status) => ({
        label: status.StatusName,
        value: Number(status.StatusID),
      }));
    }
  } catch (error) {
    console.error("Error fetching status:", error);
    showNotification("error", "Failed to fetch status.");
  }
};

onMounted(() => {
  getFactory();
  getStatus();
});
</script>

<style scoped>
tr td {
  text-align: center;
}
</style>
