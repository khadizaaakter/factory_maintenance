<template>
  <MainLayout>
    <div class="p-4">
      <!-- Form -->
      <a-form @finish="getMaintenanceSchedule" :model="form">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 mb-4 items-center">
          <!-- Factory Name -->
          <div class="col-span-12 lg:col-span-3">
            <label class="text-gray-700 font-medium mb-1">Factory Name</label>
            <a-select
              v-model:value="form.factory"
              :options="factoriesList"
              placeholder="Select Factory"
              show-search
              option-filter-prop="label"
              class="w-full"
              :loading="isLoading"
              @change="onFactoryChange"
            />
          </div>

          <!-- Machine Name -->
          <div class="col-span-12 lg:col-span-3">
            <label class="text-gray-700 font-medium mb-1">Machine Name</label>
            <a-select
              v-model:value="form.machine"
              :options="machinesList"
              placeholder="Select M/C"
              show-search
              option-filter-prop="label"
              class="w-full"
              :disabled="!form.factory || isLoading"
            />
          </div>

          <!-- Date Range -->
          <div class="col-span-12 lg:col-span-3">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div class="flex flex-col">
                <label class="text-gray-700 font-medium">Date From</label>
                <a-date-picker v-model:value="form.startDate" class="mt-1 w-full" />
              </div>
              <div class="flex flex-col">
                <label class="text-gray-700 font-medium">Date To</label>
                <a-date-picker v-model:value="form.endDate" class="mt-1 w-full" />
              </div>
            </div>
          </div>

          <!-- Filter + Export Buttons -->
          <div
            class="col-span-12 lg:col-span-3 flex justify-center lg:justify-start lg:mt-6 gap-2"
          >
            <a-button
              html-type="submit"
              type="primary"
              class="w-full lg:w-24"
              :loading="isLoading"
            >
              Filter
            </a-button>
            <a-button
              :style="{
                backgroundColor: '#16a34a',
                color: '#fff',
                borderColor: '#16a34a',
                fontWeight: 'bold',
              }"
              class="w-full lg:w-auto"
              :disabled="!maintenanceScheduleList.length"
              :loading="isExporting"
              @click="exportToCSV"
            >
              <template #icon><DownloadOutlined /></template>
              Export
            </a-button>
          </div>
        </div>
      </a-form>

      <!-- Loader + Table -->
      <div class="table-scroll overflow-x-auto relative">
        <a-spin :spinning="isLoading" tip="Loading data..." class="w-full">
          <table class="min-w-full border-collapse">
            <thead>
              <tr class="bg-blue-100">
                <th class="border border-gray-300 px-2 py-2 text-center">
                  <a-checkbox
                    :checked="isAllSelected"
                    :indeterminate="isIndeterminate"
                    @change="toggleSelectAll"
                  />
                </th>
                <th class="border border-gray-300 px-4 py-2 text-left">Scheduled Date</th>
                <th class="border border-gray-300 px-4 py-2 text-left">Machine Name</th>
                <th class="border border-gray-300 px-4 py-2 text-left">Main Part</th>
                <th class="border border-gray-300 px-4 py-2 text-left">Component name</th>
                <th class="border border-gray-300 px-4 py-2 text-right">Code No.</th>
                <th class="border border-gray-300 px-4 py-2 text-right">Unit</th>

                <th class="border border-gray-300 px-4 py-2 text-right">Required QTY</th>
                <th class="border border-gray-300 px-4 py-2 text-right">Required Cost</th>
                <th class="border border-gray-300 px-4 py-2 text-right">Total Cost</th>
                <th class="border border-gray-300 px-4 py-2 text-right">
                  Budget Remarks
                </th>
                <th class="border border-gray-300 px-4 py-2 text-right">Actual Qty</th>
                <th class="border border-gray-300 px-4 py-2 text-right">
                  Actual Unit Cost
                </th>
                <th class="border border-gray-300 px-4 py-2 text-right">
                  Actual Total Cost
                </th>
                <th class="border border-gray-300 px-4 py-2 text-right">Remarks</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="(part, index) in paginatedList"
                :key="part.MaintenanceScheduleID || index"
                :class="index % 2 === 0 ? 'bg-white' : 'bg-gray-50'"
              >
                <td class="border border-gray-300 px-2 py-2 text-center">
                  <a-checkbox
                    v-model:checked="part.selected"
                    @change="onRowSelectChange"
                  />
                </td>
                <td class="border border-gray-300 px-4 py-2 text-left">
                  {{ part.ScheduleDate }}
                </td>
                <td class="border border-gray-300 px-4 py-2 text-left">
                  {{ part.MachineName }}
                </td>
                <td class="border border-gray-300 px-4 py-2 text-left">
                  {{ part.MainPartName }}
                </td>
                <td class="border border-gray-300 px-4 py-2 text-left">
                  {{ part.ComponentName }}
                </td>
                <td class="border border-gray-300 px-4 py-2 text-right">
                  {{ part.CodeNo }}
                </td>
                <td class="border border-gray-300 px-4 py-2 text-right">
                  {{ part.Unit }}
                </td>

                <td class="border border-gray-300 px-4 py-2 text-right">
                  <!-- {{ part.Quantity }} -->
                  {{ part.RequiredQuantity }}
                </td>
                <td class="border border-gray-300 px-4 py-2 text-right">
                  <!-- {{ part.UnitCost }} -->
                  {{ part.RequiredCost }}
                </td>
                <td class="border border-gray-300 px-4 py-2 text-right">
                  <!-- {{ part.TotalCost }} -->
                  {{ part.TotalRequiredCost }}
                </td>
                <td class="border border-gray-300 px-4 py-2 text-center">
                  <a-button type="text" size="small" @click="openBudgetRemarkModal(part)">
                    <template #icon><EyeOutlined /></template>
                  </a-button>
                </td>
                <td class="border border-gray-300 px-4 py-2 text-right">
                  <a-input-number
                    v-model:value="part.ActualQuantity"
                    :min="0"
                    class="w-full"
                  />
                </td>
                <td class="border border-gray-300 px-4 py-2 text-right">
                  <a-input-number
                    v-model:value="part.ActualUnitCost"
                    :min="0"
                    class="w-full"
                  />
                </td>
                <td class="border border-gray-300 px-4 py-2 text-right">
                  {{ getActualTotalCost(part) }}
                </td>
                <td class="border border-gray-300 px-4 py-2 text-center">
                  <div class="flex gap-1 justify-center">
                    <a-button
                      type="text"
                      size="small"
                      @click="openActualRemarkModal(part)"
                    >
                      <template #icon><EditOutlined /></template>
                    </a-button>
                    <a-button
                      type="text"
                      size="small"
                      @click="viewActualRemarkModal(part)"
                    >
                      <template #icon><EyeOutlined /></template>
                    </a-button>
                  </div>
                </td>
              </tr>
              <tr v-if="!maintenanceScheduleList.length">
                <td
                  colspan="15"
                  class="text-center text-gray-500 border border-gray-300 py-3"
                >
                  No data available
                </td>
              </tr>
            </tbody>

            <tfoot v-if="!isLoading && maintenanceScheduleList.length">
              <tr class="bg-gray-200 font-semibold">
                <!-- Label -->
                <td colspan="9" class="border border-gray-300 px-4 py-2 text-right">
                  Grand Total
                </td>

                <!-- Total Cost Grand -->
                <td class="border border-gray-300 px-4 py-2 text-right">
                  {{ getTotalCostGrand() }}
                </td>

                <!-- Actual Qty -->
                <td class="border border-gray-300"></td>

                <!-- Actual Unit Cost -->
                <td class="border border-gray-300"></td>
                <td class="border border-gray-300"></td>

                <!-- Actual Total Cost Grand -->
                <td class="border border-gray-300 px-4 py-2 text-right">
                  {{ getActualTotalCostGrand() }}
                </td>

                <!-- Remarks -->
                <td class="border border-gray-300"></td>
              </tr>
            </tfoot>
          </table>
        </a-spin>
      </div>

      <!-- Pagination -->
      <div
        class="flex flex-wrap justify-center sm:justify-end mt-4"
        v-if="maintenanceScheduleList.length > 0"
      >
        <a-pagination
          v-model:current="currentPage"
          v-model:page-size="pageSize"
          :total="maintenanceScheduleList.length"
          :show-size-changer="true"
          :page-size-options="['10', '20', '50', '100']"
          :show-total="(total, range) => `${range[0]}-${range[1]} of ${total} items`"
          class="max-w-full"
        />
      </div>

      <!-- Bulk Update Button -->
      <div class="flex justify-center sm:justify-end mt-4">
        <a-button
          :style="{
            backgroundColor: '#1677ff',
            color: '#fff',
            borderColor: '#1677ff',
          }"
          :disabled="!selectedRows.length"
          :loading="isSaving"
          class="w-full sm:w-auto"
          @click="saveBulkActual"
        >
          Update Selected ({{ selectedRows.length }})
        </a-button>
      </div>

      <!-- Remark Modal (Edit Actual / View Budget) -->
      <a-modal
        v-model:open="remarkModalVisible"
        :title="remarkModalTitle"
        :footer="null"
        @cancel="closeRemarkModal"
      >
        <div v-if="remarkModalMode === 'edit'">
          <a-textarea
            v-model:value="remarkModalText"
            placeholder="Enter remark"
            :rows="4"
          />
          <div class="flex justify-end gap-2 mt-4">
            <a-button @click="closeRemarkModal" :disabled="isSavingRemark">
              Cancel
            </a-button>
            <a-button
              type="primary"
              :loading="isSavingRemark"
              @click="saveRemarkFromModal"
            >
              Save
            </a-button>
          </div>
        </div>
        <div v-else>
          <p class="whitespace-pre-wrap p-2 bg-gray-50 rounded border">
            {{ remarkModalText || "—" }}
          </p>
          <div class="flex justify-end mt-4">
            <a-button @click="closeRemarkModal">Close</a-button>
          </div>
        </div>
      </a-modal>
    </div>
  </MainLayout>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from "vue";
import MainLayout from "@/components/layout/MainLayout.vue";
import { showNotification } from "../../utilities/notification";
import { getTokenConfig } from "../../utilities/tokenConfig";
import { apiBase } from "../../config";
import axios from "axios";
import dayjs from "dayjs";
import { DownloadOutlined, EditOutlined, EyeOutlined } from "@ant-design/icons-vue";

const maintenanceScheduleList = ref([]);
const factoriesList = ref([]);
const machinesList = ref([]);
const isLoading = ref(false);
const isSaving = ref(false);
const isExporting = ref(false);

const currentPage = ref(1);
const pageSize = ref(10);

const paginatedList = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value;
  return maintenanceScheduleList.value.slice(start, start + pageSize.value);
});

// Remark modal state
const remarkModalVisible = ref(false);
const remarkModalMode = ref("edit"); // 'edit' (actual) or 'view' (budget)
const remarkModalTitle = ref("");
const remarkModalText = ref("");
const remarkModalRow = ref(null);

const openActualRemarkModal = (row) => {
  remarkModalRow.value = row;
  remarkModalMode.value = "edit";
  remarkModalTitle.value = "Actual Remark";
  remarkModalText.value = row.ActualAndBoqRemark || "";
  remarkModalVisible.value = true;
};

const openBudgetRemarkModal = (row) => {
  remarkModalRow.value = row;
  remarkModalMode.value = "view";
  remarkModalTitle.value = "Budget Remark";
  remarkModalText.value = row.BudgetRemarks || row.BudgetAndBoqRemark || "—";
  remarkModalVisible.value = true;
};

const viewActualRemarkModal = (row) => {
  remarkModalRow.value = row;
  remarkModalMode.value = "view";
  remarkModalTitle.value = "Actual Remark";
  remarkModalText.value = row.ActualAndBoqRemark || row.Remarks || "—";
  remarkModalVisible.value = true;
};

const closeRemarkModal = () => {
  remarkModalVisible.value = false;
  remarkModalRow.value = null;
  remarkModalText.value = "";
};

const isSavingRemark = ref(false);
const saveRemarkFromModal = async () => {
  if (!remarkModalRow.value) {
    closeRemarkModal();
    return;
  }

  // Total Cost Grand
  const getTotalCostGrand = () => {
    let total = 0;
    maintenanceScheduleList.value.forEach((item) => {
      total += Number(item.TotalRequiredCost) || 0;
    });
    return total.toFixed(2);
  };

  // Update local row first
  remarkModalRow.value.ActualAndBoqRemark = remarkModalText.value;

  // Save this row to backend immediately
  try {
    isSavingRemark.value = true;
    const res = await axios.post(
      `${apiBase}/actual_cost_boq_update`,
      { items: [buildActualItem(remarkModalRow.value)] },
      getTokenConfig()
    );
    if (res?.status === 200 || res?.status === 201) {
      showNotification("success", "Remark saved.");
      closeRemarkModal();
      await getMaintenanceSchedule();
    } else {
      showNotification("error", "Failed to save remark.");
    }
  } catch (error) {
    showNotification("error", error?.response?.data?.message || "Failed to save remark.");
  } finally {
    isSavingRemark.value = false;
  }
};

// Selection state (no computed)
const selectedRows = ref([]);
const isAllSelected = ref(false);
const isIndeterminate = ref(false);

const refreshSelectionState = () => {
  selectedRows.value = maintenanceScheduleList.value.filter((r) => r.selected);
  const total = maintenanceScheduleList.value.length;
  const count = selectedRows.value.length;
  isAllSelected.value = total > 0 && count === total;
  isIndeterminate.value = count > 0 && count < total;
};

const toggleSelectAll = (e) => {
  const checked = e.target.checked;
  maintenanceScheduleList.value.forEach((row) => (row.selected = checked));
  refreshSelectionState();
};

const onRowSelectChange = () => {
  refreshSelectionState();
};

// Actual Total Cost = ActualQuantity × ActualUnitCost
const getActualTotalCost = (row) => {
  const qty = Number(row.ActualQuantity) || 0;
  const unit = Number(row.ActualUnitCost) || 0;
  return qty * unit;
};

const form = reactive({
  factory: "",
  machine: "",
  startDate: "",
  endDate: "",
});

// get grand cost khadiza
// const getGrandCost = () => {
//   let total = 0;
//   maintenanceScheduleList.value.forEach((item) => {
//     const qty = Number(item.ActualQuantity) || 0;
//     const unitCost = Number(item.ActualUnitCost) || 0;
//     total += qty * unitCost;
//   });
//   return total.toFixed(2);
// };

const getTotalCostGrand = () => {
  let total = 0;

  maintenanceScheduleList.value.forEach((item) => {
    total += Number(item.TotalRequiredCost) || 0;
  });

  return total.toFixed(2);
};
const getActualTotalCostGrand = () => {
  let total = 0;

  maintenanceScheduleList.value.forEach((item) => {
    const qty = Number(item.ActualQuantity) || 0;
    const unit = Number(item.ActualUnitCost) || 0;
    total += qty * unit;
  });

  return total.toFixed(2);
};

const getGrandCost = () => {
  let total = 0;

  maintenanceScheduleList.value.forEach((item) => {
    const qty = Number(item.ActualQuantity) || 0;
    const unitCost = Number(item.ActualUnitCost) || 0;
    total += qty * unitCost;
  });

  return total.toFixed(2);
};

// Fetch factories
const getFactory = async () => {
  try {
    isLoading.value = true;
    const response = await axios.get(`${apiBase}/factories`, getTokenConfig());
    if (response?.status == 200) {
      factoriesList.value = response.data.map((factory) => ({
        label: factory.FactoryName,
        value: factory.FactoryID,
      }));
    }
    isLoading.value = false;
  } catch (error) {
    factoriesList.value = [];
    isLoading.value = false;
    showNotification("error", error?.message || "Error fetching factories.");
  }
};

// Fetch machines based on selected factory
const getMachines = async (factoryId) => {
  if (!factoryId) {
    machinesList.value = [];
    form.machine = "";
    return;
  }
  try {
    isLoading.value = true;
    const response = await axios.get(
      `${apiBase}/machines?factory=${factoryId}`,
      getTokenConfig()
    );
    if (response?.status == 200) {
      machinesList.value = response.data.map((machine) => ({
        label: machine.MachineName,
        value: machine.MachineID,
      }));
    }
    isLoading.value = false;
  } catch (error) {
    machinesList.value = [];
    isLoading.value = false;
    showNotification("error", error?.message || "Error fetching machines.");
  }
};

// When factory changes
const onFactoryChange = (value) => {
  form.machine = "";
  getMachines(value);
};

const getMaintenanceSchedule = async () => {
  const params = {};
  if (form.factory) params.factory = form.factory;
  if (form.machine) params.machine = form.machine;
  if (form.startDate) params.start_date = dayjs(form.startDate).format("YYYY-MM-DD");
  if (form.endDate) params.end_date = dayjs(form.endDate).format("YYYY-MM-DD");

  try {
    isLoading.value = true;
    const response = await axios.get(`${apiBase}/actual_cost_boq`, {
      ...getTokenConfig(),
      params: params,
    });

    if (response?.status === 200) {
      maintenanceScheduleList.value = (response.data.data || []).map((row) => {
        const actualQty = Number(row.ActualQuantity) || 0;
        const actualTotal = Number(row.ActualTotalCost) || Number(row.ActualCost) || 0;
        const derivedUnit = actualQty > 0 ? actualTotal / actualQty : 0;
        return {
          ...row,
          selected: false,
          ActualQuantity: actualQty,
          ActualUnitCost:
            derivedUnit || Number(row.ActualUnitCost) || Number(row.UnitCost) || 0,
          ActualAndBoqRemark: row.ActualAndBoqRemark || row.Remarks || "",
        };
      });
      currentPage.value = 1;
      refreshSelectionState();
    }
    isLoading.value = false;
  } catch (error) {
    maintenanceScheduleList.value = [];
    isLoading.value = false;
    showNotification("error", error?.message || "Error fetching schedule.");
  }
};

// Build API payload for one row
const buildActualItem = (row) => {
  const qty = Number(row.ActualQuantity) || 0;
  const unit = Number(row.ActualUnitCost) || 0;
  return {
    MaintenanceScheduleID: Number(row.MaintenanceScheduleID),
    ActualQuantity: qty,
    ActualCost: qty * unit,
    ActualAndBoqRemark: row.ActualAndBoqRemark || "",
  };
};

// Bulk save selected rows (works for single or multiple)
const saveBulkActual = async () => {
  if (!selectedRows.value.length) {
    showNotification("warning", "Please select at least one row.");
    return;
  }
  try {
    isSaving.value = true;
    const res = await axios.post(
      `${apiBase}/actual_cost_boq_update`,
      { items: selectedRows.value.map(buildActualItem) },
      getTokenConfig()
    );
    if (res?.status === 200 || res?.status === 201) {
      showNotification("success", `${selectedRows.value.length} item(s) updated.`);
      await getMaintenanceSchedule();
    }
  } catch (error) {
    showNotification("error", error?.response?.data?.message || "Failed to update.");
  } finally {
    isSaving.value = false;
  }
};

// Export the currently filtered data to CSV
const exportToCSV = () => {
  if (!maintenanceScheduleList.value.length) {
    showNotification("warning", "No data to export.");
    return;
  }

  isExporting.value = true;

  // Deferred so the button's loading spinner has a chance to render first
  setTimeout(() => {
    try {
      const headers = [
        "Scheduled Date",
        "Machine Name",
        "Main Part",
        "Component Name",
        "Code No.",
        "Unit",
        "Required QTY",
        "Required Cost",
        "Total Cost",
        "Actual Qty",
        "Actual Unit Cost",
        "Actual Total Cost",
      ];

      const rows = maintenanceScheduleList.value.map((part) => [
        part.ScheduleDate,
        part.MachineName,
        part.MainPartName,
        part.ComponentName,
        part.CodeNo,
        part.Unit,
        part.RequiredQuantity,
        part.RequiredCost,
        part.TotalRequiredCost,
        part.ActualQuantity,
        part.ActualUnitCost,
        getActualTotalCost(part),
        part.ActualAndBoqRemark,
      ]);

      const escapeCSV = (val) => {
        const str = val === null || val === undefined ? "" : String(val);
        return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
      };

      const csvContent = [headers, ...rows]
        .map((row) => row.map(escapeCSV).join(","))
        .join("\n");

      const bom = String.fromCharCode(0xfeff);
      const blob = new Blob([bom + csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      const factoryLabel =
        factoriesList.value.find((f) => f.value === form.factory)?.label || "All";
      const machineLabel =
        machinesList.value.find((m) => m.value === form.machine)?.label || "All";
      link.href = url;
      link.download = `ActualCost_${factoryLabel}_${machineLabel}_${dayjs().format(
        "YYYYMMDD_HHmmss"
      )}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } finally {
      isExporting.value = false;
    }
  }, 0);
};

onMounted(() => {
  getFactory();
});
</script>

<style scoped>
.text-right :deep(input),
.text-right :deep(.ant-input-number-input),
.text-right :deep(.ant-input) {
  text-align: right !important;
  padding-right: 28px !important;
}

table {
  min-width: 900px;
}

/* Always-visible horizontal scrollbar for the table */
.table-scroll {
  overflow-x: scroll;
  scrollbar-width: thin;
  scrollbar-color: #94a3b8 #e5e7eb;
}

.table-scroll::-webkit-scrollbar {
  height: 10px;
}

.table-scroll::-webkit-scrollbar-track {
  background: #e5e7eb;
  border-radius: 9999px;
}

.table-scroll::-webkit-scrollbar-thumb {
  background-color: #94a3b8;
  border-radius: 9999px;
}

.table-scroll::-webkit-scrollbar-thumb:hover {
  background-color: #64748b;
}

table th,
table td {
  white-space: nowrap;
}

@media (max-width: 640px) {
  table th,
  table td {
    padding-left: 0.5rem !important;
    padding-right: 0.5rem !important;
  }
}
</style>
