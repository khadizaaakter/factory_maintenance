<template>
  <MainLayout>
    <div class="p-4">
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
        <!-- Factory -->
        <div class="flex flex-col">
          <label class="text-gray-700 font-medium mb-1">Factory</label>
          <a-select
            v-model:value="selectedFactory"
            placeholder="Select Factory"
            class="w-full"
            @change="fetchMachines"
            show-search
            allow-clear
            :options="factoryOptions"
            :filter-option="filterOption"
            option-filter-prop="label"
          />
        </div>

        <!-- Machine Name -->
        <div class="flex flex-col">
          <label class="text-gray-700 font-medium mb-1">Machine Name</label>
          <a-select
            v-model:value="selectedMachine"
            placeholder="Select Machine"
            class="w-full"
            show-search
            allow-clear
            :options="machineOptions"
            :filter-option="filterOption"
            option-filter-prop="label"
          />
        </div>

        <!-- Submit Button -->
        <div class="flex items-end gap-2">
          <a-button type="primary" @click="getMaintenanceSchedule">Filter</a-button>
          <a-button @click="goToMachineInfo" class="machine-info-btn">
            Machine Information
          </a-button>
        </div>
      </div>

      <!-- Loader -->
      <div v-if="isLoading" class="flex justify-center items-center py-8">
        <a-spin size="large" />
      </div>

      <!-- Responsive container for the table -->
      <div v-else class="overflow-x-auto">
        <table class="table-auto w-full border-collapse">
          <!-- Table Header -->
          <thead>
            <tr>
              <th class="border p-2 bg-blue-100 font-semibold">Factory</th>
              <th class="border p-2 bg-blue-100 font-semibold">Machine Name</th>
              <th class="border p-2 bg-blue-100 font-semibold">Main Part</th>
              <!-- <th class="border p-2 bg-blue-100 font-semibold">Maintenance Type</th> -->
              <th class="border p-2 bg-blue-100 font-semibold">Component Code</th>
              <th class="border p-2 bg-blue-100 font-semibold">Component Name</th>
              <!-- <th class="border p-2 bg-blue-100 font-semibold">Schedule Date</th> -->
              <th class="border p-2 bg-blue-100 font-semibold">Action</th>
            </tr>
          </thead>

          <tbody>
            <tr v-for="(row, index) in paginatedList" :key="row.scheduleId || index">
              <td class="border p-2 text-center">{{ row.FactoryName }}</td>
              <td class="border p-2 text-center">{{ row.MachineName }}</td>
              <td class="border p-2 text-center">{{ row.MainPartName }}</td>
              <!-- <td class="border p-2 text-center">{{ row.MaintenanceTypeName }}</td> -->
              <td class="border p-2 text-center">{{ row.CodeNo }}</td>
              <td class="border p-2 text-center">{{ row.ComponentName }}</td>
              <!-- <td class="border p-2 text-center">
                {{ row.scheduleDate ? row.scheduleDate.format("YYYY-MM-DD") : "—" }}
              </td> -->
              <td class="border p-2 text-center">
                <!-- <a-button
                  type="primary"
                  @click="openScheduleModal(row)"
                  class="custom-blue-btn"
                  >+ Add Schedule</a-button
                > -->
                <a-button
                  type="primary"
                  @click="openScheduleModal(row)"
                  class="custom-blue-btn"
                >
                  + Add Schedule
                </a-button>
              </td>
            </tr>

            <tr v-if="!isLoading && maintenanceScheduleList.length === 0">
              <td colspan="7" class="text-center p-4 text-gray-500">No data found</td>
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

      <!-- Add Maintenance Schedule Modal -->
      <a-modal
        v-model:open="isModalOpen"
        :footer="null"
        :width="560"
        centered
        @cancel="closeScheduleModal"
      >
        <template #title>
          <div class="flex items-center gap-2 text-lg font-semibold">
            <CalendarOutlined style="color: #16a34a" />
            <span>Add Maintenance Schedule</span>
          </div>
        </template>

        <div v-if="activeRow" class="schedule-modal-body">
          <!-- Component info -->
          <div class="text-sm text-gray-600 mb-0">
            <span class="font-medium">Component:</span>
            {{ activeRow.ComponentName || "—" }}
            <span class="mx-2 text-gray-300">|</span>
            <span class="font-medium">Code:</span> {{ activeRow.CodeNo || "—" }}
          </div>

          <!-- Schedule date label -->
          <div class="form-label">SCHEDULE DATE <span class="text-red-500">*</span></div>

          <!-- Inline calendar -->
          <div class="calendar-wrapper">
            <a-calendar
              v-model:value="activeRow.scheduleDate"
              :fullscreen="false"
              class="custom-calendar"
            />
          </div>

          <!-- Selected date display -->
          <a-input
            :value="
              activeRow.scheduleDate ? activeRow.scheduleDate.format('YYYY-MM-DD') : ''
            "
            placeholder="Select date above"
            readonly
            class="mt-2"
          />

          <!-- Maintenance type -->
          <div class="form-label mt-2">
            WHAT DO YOU WANT TO DO? <span class="text-red-500">*</span>
          </div>
          <div class="grid grid-cols-4 gap-3">
            <!-- <div
              v-for="option in maintenanceOptions"
              :key="option.value"
              class="type-card"
              :class="{
                'type-card--active': activeRow.maintenanceProcedure === option.value,
              }"
              @click="selectMaintenanceType(option.value)"
            > -->
            <div
              v-for="option in maintenanceOptions"
              :key="option.value"
              class="type-card"
              :class="{
                'type-card--active': activeRow.maintenanceProcedure === option.value,
                'opacity-50 cursor-not-allowed': option.disabled,
              }"
              @click="!option.disabled && selectMaintenanceType(option.value)"
            >
              <component
                :is="option.icon"
                class="type-card__icon"
                :style="{ color: option.color }"
              />
              <div class="type-card__label">{{ option.value }}</div>
            </div>
          </div>

          <!-- Cost details (only for Repair / Change) -->
          <template v-if="showCostDetails()">
            <div class="form-label mt-2 flex items-center gap-1">
              <span style="color: #f59e0b">🪙</span>
              <span>COST DETAILS</span>
            </div>

            <div class="grid grid-cols-2 gap-3">
              <!-- Unit -->
              <div class="flex flex-col">
                <label class="text-xs text-gray-500 mb-1">UNIT</label>
                <a-select
                  v-model:value="activeRow.unitId"
                  placeholder="Select Unit"
                  :options="units"
                  show-search
                  option-filter-prop="label"
                />
              </div>

              <!-- Unit Cost -->
              <div class="flex flex-col">
                <label class="text-xs text-gray-500 mb-1">UNIT COST (৳)</label>
                <a-input-number
                  min="0"
                  v-model:value="activeRow.unitCost"
                  placeholder="e.g. 40"
                  class="w-full"
                  @update:value="updateTotalCost(activeRow)"
                />
              </div>

              <!-- Quantity -->
              <div class="flex flex-col">
                <label class="text-xs text-gray-500 mb-1">QUANTITY</label>
                <a-input-number
                  min="0"
                  v-model:value="activeRow.quantity"
                  placeholder="e.g. 12"
                  class="w-full"
                  @update:value="updateTotalCost(activeRow)"
                />
              </div>

              <!-- Total Cost -->
              <div class="flex flex-col">
                <label class="text-xs text-gray-500 mb-1">TOTAL COST (৳)</label>
                <a-input
                  :value="activeRow.totalCost || ''"
                  placeholder="Auto-calculated"
                  disabled
                />
              </div>
            </div>
          </template>

          <!-- Footer buttons -->
          <div class="flex justify-end gap-2 mt-2">
            <a-button @click="closeScheduleModal">Cancel</a-button>
            <a-button
              type="primary"
              style="background-color: #16a34a; border-color: #16a34a"
              @click="saveSchedule(activeRow)"
            >
              Save Schedule
            </a-button>
          </div>
        </div>
      </a-modal>
    </div>
  </MainLayout>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { useRouter } from "vue-router";
import MainLayout from "@/components/layout/MainLayout.vue";
import axios from "axios";
import { apiBase } from "../../config";
import { getTokenConfig } from "../../utilities/tokenConfig";
import { showNotification } from "../../utilities/notification";
import dayjs from "dayjs";
import {
  CalendarOutlined,
  ClearOutlined,
  SearchOutlined,
  ToolOutlined,
  SyncOutlined,
} from "@ant-design/icons-vue";

const router = useRouter();

const goToMachineInfo = () => {
  router.push({ name: "machineInfo" });
};

// Reactive state
const units = ref([]);
const factories = ref([]);
const machines = ref([]);
const selectedFactory = ref(null);
const selectedMachine = ref(null);
const maintenanceScheduleList = ref([]);
const isLoading = ref(false);

const currentPage = ref(1);
const pageSize = ref(10);

const paginatedList = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value;
  return maintenanceScheduleList.value.slice(start, start + pageSize.value);
});

const factoryOptions = computed(() =>
  factories.value.map((f) => ({ label: f.FactoryName, value: f.FactoryID }))
);
const machineOptions = computed(() =>
  machines.value.map((m) => ({ label: m.MachineName, value: m.MachineID }))
);
const filterOption = (input, option) =>
  (option?.label ?? "").toLowerCase().includes(input.toLowerCase());

// Modal state
const isModalOpen = ref(false);
const activeRow = ref(null);

const maintenanceOptions = ref([]);

const procedureStyleMap = {
  Clean: { icon: ClearOutlined, color: "#f59e0b" },
  Check: { icon: SearchOutlined, color: "#3b82f6" },
  Repair: { icon: ToolOutlined, color: "#ef4444" },
  Change: { icon: SyncOutlined, color: "#6366f1" },
};

const showCostDetails = () => {
  return (
    activeRow.value?.maintenanceProcedure === "Repair" ||
    activeRow.value?.maintenanceProcedure === "Change"
  );
};

// Fetch factories on mount
onMounted(() => {
  fetchFactories();
  getUnits();
  getMaintenanceProcedures();
});

const getMaintenanceProcedures = async () => {
  try {
    const response = await axios.get(
      `${apiBase}/maintenance_procedures`,
      getTokenConfig()
    );
    // maintenanceOptions.value = (response?.data?.data || []).map((p) => ({
    //   id: p.MaintenanceProcedureID,
    //   value: p.MaintenanceProcedureName,
    //   icon: procedureStyleMap[p.MaintenanceProcedureName]?.icon,
    //   color: procedureStyleMap[p.MaintenanceProcedureName]?.color,
    // }));

    maintenanceOptions.value = (response?.data?.data || []).map((p) => ({
      id: p.MaintenanceProcedureID,
      value: p.MaintenanceProcedureName,
      icon: procedureStyleMap[p.MaintenanceProcedureName]?.icon,
      color: procedureStyleMap[p.MaintenanceProcedureName]?.color,
    }));

    // ✅ save original copy
    originalMaintenanceOptions.value = [...maintenanceOptions.value];
  } catch (error) {
    console.error("Error fetching maintenance procedures:", error);
    showNotification("error", "Failed to fetch maintenance procedures.");
  }
};
const closeScheduleModal = () => {
  isModalOpen.value = false;
  activeRow.value = null;

  // reset options
  maintenanceOptions.value = [...originalMaintenanceOptions.value];
};
const getUnits = async () => {
  try {
    const response = await axios.get(`${apiBase}/units`, getTokenConfig());
    units.value = (response?.data?.data || []).map((u) => ({
      label: u.Unit,
      value: u.UnitId,
    }));
  } catch (error) {
    console.error("Error fetching units:", error);
    showNotification("error", "Failed to fetch units.");
  }
};

const fetchFactories = async () => {
  try {
    const response = await axios.get(`${apiBase}/factories`, getTokenConfig());
    factories.value = response?.data || [];
  } catch (error) {
    console.error("Error fetching factories:", error);
    showNotification("error", "Failed to fetch factories.");
  }
};

const fetchMachines = async () => {
  selectedMachine.value = null; // reset
  if (!selectedFactory.value) return;

  try {
    const response = await axios.get(
      `${apiBase}/machines?factory_id=${selectedFactory.value}`,
      getTokenConfig()
    );
    machines.value = response?.data || [];
  } catch (error) {
    console.error("Error fetching machines:", error);
    showNotification("error", "Failed to fetch machines.");
  }
};

const getProcedureName = (id) => {
  if (id === null || id === undefined) return null;
  return maintenanceOptions.value.find((o) => Number(o.id) === Number(id))?.value || null;
};

// Fetch maintenance schedule
const getMaintenanceSchedule = async () => {
  if (!selectedFactory.value || !selectedMachine.value) {
    showNotification("warning", "Please select both factory and machine.");
    return;
  }

  try {
    isLoading.value = true;
    const response = await axios.get(
      `${apiBase}/machine_schedule?factory_id=${selectedFactory.value}&machine_id=${selectedMachine.value}`,
      getTokenConfig()
    );

    if (response?.status === 200) {
      // maintenanceScheduleList.value = (response?.data?.data || []).map((item) => ({
      //   scheduleId: item.MaintenanceScheduleID
      //     ? parseInt(item.MaintenanceScheduleID)
      //     : null,
      //   masterId: item.MaintenanceMasterID ? parseInt(item.MaintenanceMasterID) : null,
      //   unitId: item.UnitID ? parseInt(item.UnitID) : null,
      //   FactoryName: item.FactoryName,
      //   MachineName: item.MachineName,
      //   MainPartName: item.MainPartName,
      //   ComponentName: item.ComponentName,
      //   CodeNo: item.CodeNo,
      //   Unit: item.Unit,
      //   scheduleDate: item.ScheduleDate ? dayjs(item.ScheduleDate) : null,
      //   unitCost: Number(item.UnitCost) || 0,
      //   quantity: Number(item.RequiredQuantity) || 0,
      //   totalCost: Number(item.TotalCost) || 0,
      //   maintenanceProcedure: getProcedureName(item.MaintenanceProcedureID),
      //   MaintenanceTypeName: item.MaintenanceTypeName,
      // }));

      maintenanceScheduleList.value = (response?.data?.data || []).map((item) => ({
        ...item, // ✅ MUST (for Check/Clean/Change/Repair)

        scheduleId: item.MaintenanceScheduleID
          ? parseInt(item.MaintenanceScheduleID)
          : null,
        masterId: item.MaintenanceMasterID ? parseInt(item.MaintenanceMasterID) : null,
        unitId: item.UnitID ? parseInt(item.UnitID) : null,

        FactoryName: item.FactoryName,
        MachineName: item.MachineName,
        MainPartName: item.MainPartName,
        ComponentName: item.ComponentName,
        CodeNo: item.CodeNo,

        Unit: item.Unit,
        scheduleDate: item.ScheduleDate ? dayjs(item.ScheduleDate) : null,

        unitCost: Number(item.UnitCost) || 0,
        quantity: Number(item.RequiredQuantity) || 0,
        totalCost: Number(item.TotalCost) || 0,

        maintenanceProcedure: getProcedureName(item.MaintenanceProcedureID),
        MaintenanceTypeName: item.MaintenanceTypeName,
      }));
      currentPage.value = 1;
    }
  } catch (error) {
    console.error("Error fetching schedule:", error);
    maintenanceScheduleList.value = [];
    showNotification("error", error?.message || "Failed to fetch data.");
  } finally {
    isLoading.value = false;
  }
};

// Open modal
// const openScheduleModal = (row) => {
//   activeRow.value = row;
//   isModalOpen.value = true;
// };

const originalMaintenanceOptions = ref([]); // store original

const openScheduleModal = (row) => {
  activeRow.value = row;

  // all procedures (Change, Check, Clean, Repair) are always selectable
  maintenanceOptions.value = [...originalMaintenanceOptions.value];

  isModalOpen.value = true;
};

// Close modal
// const closeScheduleModal = () => {
//   isModalOpen.value = false;
//   activeRow.value = null;
// };

// Select maintenance type from card
const selectMaintenanceType = (type) => {
  if (!activeRow.value) return;
  activeRow.value.maintenanceProcedure = type;

  if (type === "Change" || type === "Repair") {
    activeRow.value.unitCost = activeRow.value.unitCost || 0;
    activeRow.value.quantity = activeRow.value.quantity || 1;
    activeRow.value.totalCost = activeRow.value.unitCost * activeRow.value.quantity;
  } else {
    // Clean / Check — no cost details required
    activeRow.value.unitCost = 0;
    activeRow.value.quantity = 0;
    activeRow.value.totalCost = 0;
  }
};

// Update total cost when unit or quantity changes
const updateTotalCost = (row) => {
  row.totalCost = (Number(row.unitCost) || 0) * (Number(row.quantity) || 0);
};

// Save schedule
const saveSchedule = async (row) => {
  if (!row.masterId) {
    showNotification("error", "Missing maintenance master ID, cannot save.");
    return;
  }

  if (!row.scheduleDate) {
    showNotification("warning", "Please select a schedule date.");
    return;
  }

  if (!row.maintenanceProcedure) {
    showNotification("warning", "Please select what you want to do.");
    return;
  }

  // Cost details required only for Repair / Change
  if (row.maintenanceProcedure === "Repair" || row.maintenanceProcedure === "Change") {
    if (!row.unitId) {
      showNotification("warning", "Please select unit for Repair/Change.");
      return;
    }
    if (!Number(row.unitCost) || Number(row.unitCost) <= 0) {
      showNotification("warning", "Please enter unit cost for Repair/Change.");
      return;
    }
    if (!Number(row.quantity) || Number(row.quantity) <= 0) {
      showNotification("warning", "Please enter quantity for Repair/Change.");
      return;
    }
  }

  const procedureId = maintenanceOptions.value.find(
    (o) => o.value === row.maintenanceProcedure
  )?.id;

  if (!procedureId) {
    showNotification("error", "Invalid maintenance procedure selected.");
    return;
  }

  const payload = {
    MaintenanceMasterID: row.masterId,
    ScheduleDate: row.scheduleDate.format("YYYY-MM-DD"),
    Period: row.scheduleDate.format("YYYYMM"),
    MaintenanceProcedureID: procedureId,
    UnitID: row.unitId || null,
    UnitCost: Number(row.unitCost) || 0,
    Quantity: Number(row.quantity) || 0,
    RequiredQuantity: Number(row.quantity) || 0,
    RequiredCost: Number(row.totalCost) || 0,
  };

  try {
    const response = await axios.post(
      `${apiBase}/maintenance_schedule_store`,
      payload,
      getTokenConfig()
    );

    if (response?.status === 200 || response?.status === 201) {
      showNotification("success", "Schedule created successfully.");
      closeScheduleModal();
      await getMaintenanceSchedule();
    } else {
      showNotification("error", "Failed to create schedule.");
    }
  } catch (error) {
    console.error("Error creating schedule:", error);
    if (error.response?.data?.errors) {
      const serverErrors = error.response.data.errors;
      Object.keys(serverErrors).forEach((key) => {
        serverErrors[key].forEach((msg) => showNotification("error", msg));
      });
    } else {
      showNotification("error", error?.message || "Failed to create schedule.");
    }
  }
};
</script>

<style scoped>
.table-auto th,
.table-auto td {
  min-width: 2rem;
}

.schedule-modal-body {
  padding: 4px 0;
}

.form-label {
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.04em;
  color: #6b7280;
  margin-bottom: 6px;
}

.calendar-wrapper {
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 4px 8px;
  background: #fff;
}

.custom-calendar :deep(.ant-picker-calendar-header) {
  padding: 8px 4px;
}

.custom-calendar :deep(.ant-picker-content) {
  font-size: 13px;
}

.type-card {
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 12px 8px;
  text-align: center;
  cursor: pointer;
  background: #fff;
  transition: all 0.15s ease;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
}

.type-card:hover {
  border-color: #9ca3af;
}

.type-card--active {
  border-color: #ef4444;
  background-color: #fef2f2;
  box-shadow: 0 0 0 1px #ef4444 inset;
}

.type-card__icon {
  font-size: 22px;
}

.type-card__label {
  font-size: 13px;
  font-weight: 500;
  color: #374151;
}

.custom-blue-btn {
  background-color: #1677ff !important;
  border-color: #1677ff !important;
  color: #fff;
}

.machine-info-btn {
  background-color: #16a34a !important;
  border-color: #16a34a !important;
  color: #fff !important;
}

.machine-info-btn:hover {
  background-color: #15803d !important;
  border-color: #15803d !important;
  color: #fff !important;
}
</style>
