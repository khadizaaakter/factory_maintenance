<template>
  <MainLayout>
    <div class="p-4">
      <!-- Form -->
      <a-form @finish="getBudget" :model="form">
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
          <div class="col-span-12 lg:col-span-4">
            <div class="grid grid-cols-2 gap-2">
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
            class="col-span-12 lg:col-span-2 flex justify-center lg:justify-start lg:mt-6 gap-2"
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
              :disabled="!fetchbudgetList.length"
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
      <div class="overflow-x-auto relative">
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
                <th class="border border-gray-300 px-4 py-2 text-right">
                  Maintenance Type
                </th>
                <th class="border border-gray-300 px-4 py-2 text-right">QTY</th>
                <th class="border border-gray-300 px-4 py-2 text-right">Unit Cost</th>
                <th class="border border-gray-300 px-4 py-2 text-right">Total Cost</th>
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
                  {{ part.MaintenanceProcedureName }}
                </td>
                <td class="border border-gray-300 px-4 py-2 text-right">
                  <a-input-number v-model:value="part.Quantity" :min="0" class="w-full" />
                </td>
                <td class="border border-gray-300 px-4 py-2 text-right">
                  <a-input-number v-model:value="part.UnitCost" :min="0" class="w-full" />
                </td>
                <td class="border border-gray-300 px-4 py-2 text-right">
                  {{ getTotalCost(part) }}
                </td>
                <td class="border border-gray-300 px-4 py-2 text-center">
                  <div class="flex gap-1 justify-center">
                    <a-button type="text" size="small" @click="openEditRemarkModal(part)">
                      <template #icon><EditOutlined /></template>
                    </a-button>
                    <a-button type="text" size="small" @click="openViewRemarkModal(part)">
                      <template #icon><EyeOutlined /></template>
                    </a-button>
                  </div>
                </td>
              </tr>
            </tbody>
            <tfoot v-if="!isLoading && fetchbudgetList.length">
              <tr class="bg-gray-200 font-semibold">
                <td colspan="10" class="border border-gray-300 px-4 py-2 text-right">
                  Grand Total
                </td>
                <td class="border border-gray-300 px-4 py-2 text-right">
                  {{ getGrandCost() }}
                </td>
                <td class="border border-gray-300"></td>
              </tr>
            </tfoot>
          </table>

          <!-- Pagination -->
          <div class="flex justify-end mt-4" v-if="fetchbudgetList.length > 0">
            <a-pagination
              v-model:current="currentPage"
              v-model:page-size="pageSize"
              :total="fetchbudgetList.length"
              :show-size-changer="true"
              :page-size-options="['10', '20', '50', '100']"
              :show-total="(total, range) => `${range[0]}-${range[1]} of ${total} items`"
            />
          </div>

          <!-- save button -->
          <div class="flex justify-end mt-4">
            <a-button
              :style="{
                backgroundColor: '#1677ff',
                color: '#fff',
                borderColor: '#1677ff',
              }"
              :disabled="!selectedRows.length"
              :loading="isSaving"
              @click="saveBulkBudget"
            >
              Update Selected ({{ selectedRows.length }})
            </a-button>
          </div>
        </a-spin>
      </div>

      <!-- Remark Modal (Edit / View) -->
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

const factoriesList = ref([]);
const machinesList = ref([]);
const isLoading = ref(false);
const isSaving = ref(false);
const isExporting = ref(false);

// Remark modal state
const remarkModalVisible = ref(false);
const remarkModalMode = ref("edit");
const remarkModalTitle = ref("");
const remarkModalText = ref("");
const remarkModalRow = ref(null);
const isSavingRemark = ref(false);

const openEditRemarkModal = (row) => {
  remarkModalRow.value = row;
  remarkModalMode.value = "edit";
  remarkModalTitle.value = "Edit Budget Remark";
  remarkModalText.value = row.BudgetAndBoqRemark || "";
  remarkModalVisible.value = true;
};

const openViewRemarkModal = (row) => {
  remarkModalRow.value = row;
  remarkModalMode.value = "view";
  remarkModalTitle.value = "Budget Remark";
  remarkModalText.value = row.BudgetAndBoqRemark || "—";
  remarkModalVisible.value = true;
};

const closeRemarkModal = () => {
  remarkModalVisible.value = false;
  remarkModalRow.value = null;
  remarkModalText.value = "";
};

const saveRemarkFromModal = async () => {
  if (!remarkModalRow.value) {
    closeRemarkModal();
    return;
  }

  remarkModalRow.value.BudgetAndBoqRemark = remarkModalText.value;

  try {
    isSavingRemark.value = true;
    const res = await axios.post(
      `${apiBase}/maintenance_budget_boq_update`,
      { items: [buildItem(remarkModalRow.value)] },
      getTokenConfig()
    );
    if (res?.status === 200 || res?.status === 201) {
      showNotification("success", "Remark saved.");
      closeRemarkModal();
      // Do NOT refresh the whole list — that wipes out user's selections
      // and unsaved edits on other rows. Local row is already updated.
    } else {
      showNotification("error", "Failed to save remark.");
    }
  } catch (error) {
    showNotification("error", error?.response?.data?.message || "Failed to save remark.");
  } finally {
    isSavingRemark.value = false;
  }
};

const form = reactive({
  factory: "",
  machine: "",
  startDate: "",
  endDate: "",
});

// total cost er full calculation khadiza
const getGrandCost = () => {
  let total = 0;
  fetchbudgetList.value.forEach((item) => {
    const qty = Number(item.Quantity) || 0;
    const unitCost = Number(item.UnitCost) || 0;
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

// budget list khadiza
const fetchbudgetList = ref([]);

const currentPage = ref(1);
const pageSize = ref(10);

const paginatedList = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value;
  return fetchbudgetList.value.slice(start, start + pageSize.value);
});
const getBudget = async () => {
  if (!form.factory || !form.machine) {
    showNotification("warning", "Please select both factory and machine.");
    return;
  }
  const params = {
    startDate: form.startDate ? dayjs(form.startDate).format("YYYY-MM-DD") : null,
    endDate: form.endDate ? dayjs(form.endDate).format("YYYY-MM-DD") : null,
    factory: form.factory || null,
    machine: form.machine || null,
  };

  try {
    isLoading.value = true;
    const res = await axios.get(`${apiBase}/maintenance_budget_boq`, {
      ...getTokenConfig(),
      params: params,
    });
    if (res?.status === 200) {
      fetchbudgetList.value = (res.data.data || []).map((row) => ({
        ...row,
        selected: false,
        Quantity: Number(row.Quantity) || 0,
        UnitCost: Number(row.UnitCost) || 0,
        BudgetAndBoqRemark: row.BudgetAndBoqRemark || "",
      }));
      currentPage.value = 1;
      refreshSelectionState();
    }
  } catch (error) {
    fetchbudgetList.value = [];
    showNotification("error", error?.message || "Error fetching budget.");
  } finally {
    isLoading.value = false;
  }
};

// Selection data updated (bulk update )
const selectedRows = ref([]);
const isAllSelected = ref(false);
const isIndeterminate = ref(false);

const refreshSelectionState = () => {
  selectedRows.value = fetchbudgetList.value.filter((r) => r.selected);
  const total = fetchbudgetList.value.length;
  const count = selectedRows.value.length;
  isAllSelected.value = total > 0 && count === total;
  isIndeterminate.value = count > 0 && count < total;
};

const toggleSelectAll = (e) => {
  const checked = e.target.checked;
  fetchbudgetList.value.forEach((row) => (row.selected = checked));
  refreshSelectionState();
};

const onRowSelectChange = () => {
  refreshSelectionState();
};

// Total Cost = Quantity × UnitCost (live)
const getTotalCost = (row) => {
  const qty = Number(row.Quantity) || 0;
  const unitCost = Number(row.UnitCost) || 0;
  return (qty * unitCost).toFixed(2);
};

// Build API payload for one row (RequiredCost = per-unit)
const buildItem = (row) => ({
  MaintenanceScheduleID: Number(row.MaintenanceScheduleID),
  RequiredQuantity: Number(row.Quantity) || 0,
  RequiredCost: Number(row.UnitCost) || 0,
  BudgetAndBoqRemark: row.BudgetAndBoqRemark || "",
});

// Bulk save selected rows (works for single or multiple)
const saveBulkBudget = async () => {
  if (!selectedRows.value.length) {
    showNotification("warning", "Please select at least one row.");
    return;
  }
  try {
    isSaving.value = true;
    const res = await axios.post(
      `${apiBase}/maintenance_budget_boq_update`,
      { items: selectedRows.value.map(buildItem) },
      getTokenConfig()
    );
    if (res?.status === 200 || res?.status === 201) {
      showNotification("success", `${selectedRows.value.length} item(s) updated.`);
      await getBudget();
    }
  } catch (error) {
    showNotification("error", error?.message || "Failed to update budget.");
  } finally {
    isSaving.value = false;
  }
};

// Export the currently filtered data to CSV
const exportToCSV = () => {
  if (!fetchbudgetList.value.length) {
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
        "Maintenance Type",
        "QTY",
        "Unit Cost",
        "Total Cost",
      ];

      const rows = fetchbudgetList.value.map((part) => [
        part.ScheduleDate,
        part.MachineName,
        part.MainPartName,
        part.ComponentName,
        part.CodeNo,
        part.Unit,
        part.MaintenanceProcedureName,
        part.Quantity,
        part.UnitCost,
        getTotalCost(part),
        part.BudgetAndBoqRemark,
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
      link.download = `Budget_${factoryLabel}_${machineLabel}_${dayjs().format(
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
</style>
