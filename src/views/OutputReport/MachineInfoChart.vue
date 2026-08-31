<template>
  <div class="p-4">
    <h1 class="text-xl font-bold text-center mb-4 text-blue-900">Maintenance Chart</h1>

    <div class="overflow-x-auto border border-gray-300 rounded">
      <table class="min-w-full border-collapse text-xs">
        <thead>
          <tr class="bg-gray-50">
            <th colspan="5" class="border border-gray-300"></th>
            <th :colspan="totalDays" class="border border-gray-300 p-2">
              <div class="flex justify-end flex-wrap gap-3 pr-2">
                <span class="flex items-center gap-1">
                  <span class="inline-block w-3 h-3 rounded bg-green-200"></span>
                  Clean (CL)
                </span>
                <span class="flex items-center gap-1">
                  <span class="inline-block w-3 h-3 rounded bg-blue-200"></span>
                  Check (CH)
                </span>
                <span class="flex items-center gap-1">
                  <span class="inline-block w-3 h-3 rounded bg-red-200"></span>
                  Repair (RP)
                </span>
                <span class="flex items-center gap-1">
                  <span class="inline-block w-3 h-3 rounded bg-yellow-200"></span>
                  Change (CG)
                </span>
              </div>
            </th>
          </tr>

          <tr class="bg-gray-100">
            <th class="border border-gray-300 px-2 py-2 text-left" rowspan="2">
              M/C NAME
            </th>
            <th class="border border-gray-300 px-2 py-2 text-left" rowspan="2">
              MAIN PARTS
            </th>
            <th class="border border-gray-300 px-2 py-2 text-left" rowspan="2">
              COMPONENT NAME
            </th>
            <th class="border border-gray-300 px-2 py-2 text-center" rowspan="2">
              CODE NO.
            </th>
            <th class="border border-gray-300 px-2 py-2 text-center" rowspan="2">
              MAIT. TYPE
            </th>
            <th
              :colspan="totalDays"
              class="border border-gray-300 px-2 py-2 text-center font-semibold"
            >
              ← {{ formattedPeriod }} →
            </th>
          </tr>
          <tr class="bg-gray-100">
            <th
              v-for="day in totalDays"
              :key="day"
              class="border border-gray-300 px-1 py-1 text-center w-7"
            >
              {{ day }}
            </th>
          </tr>
        </thead>

        <tbody>
          <tr
            v-for="(row, idx) in chart"
            :key="row.MaintenanceMasterID || idx"
            class="hover:bg-gray-50"
          >
            <td
              class="border border-gray-300 px-2 py-2 font-semibold text-gray-700 break-words w-15"
            >
              {{ row.MachineName }}
            </td>
            <td class="border border-gray-300 px-2 py-2 font-semibold text-gray-700">
              {{ row.MainPartName }}
            </td>
            <td class="border border-gray-300 px-2 py-2 text-gray-700">
              {{ row.ComponentName || "-" }}
            </td>
            <td
              class="border border-gray-300 px-2 py-2 text-center text-gray-700 break-words w-15"
            >
              {{ row.CodeNo }}
            </td>
            <td class="border border-gray-300 px-1 py-2 text-center">
              <span class="font-semibold vertical-text" :class="typeTextClass(row)">
                {{ rowTypeLabel(row) }}
              </span>
            </td>

            <td
              v-for="day in totalDays"
              :key="day"
              class="border border-gray-300 p-1 text-center"
            >
              <span
                v-if="dayEntry(row, day)"
                class="inline-block px-1.5 py-0.5 rounded text-[10px] font-bold"
                :class="badgeClass(dayEntry(row, day).ProcedureName)"
              >
                {{ badgeLabel(dayEntry(row, day).ProcedureName) }}
              </span>
            </td>
          </tr>

          <tr v-if="!chart || !chart.length">
            <td
              :colspan="5 + (totalDays || 0)"
              class="border border-gray-300 text-center py-4 text-gray-500"
            >
              No data available
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { computed } from "vue";
import dayjs from "dayjs";

const props = defineProps({
  chart: { type: Array, default: () => [] },
  totalDays: { type: Number, default: 30 },
  period: { type: [String, Object, Date], default: "" },
});

const PROCEDURE_META = {
  Clean: {
    label: "CL",
    badge: "bg-green-100 text-green-700",
    text: "text-green-600",
  },
  Check: {
    label: "CH",
    badge: "bg-blue-100 text-blue-700",
    text: "text-blue-600",
  },
  Change: {
    label: "CG",
    badge: "bg-yellow-100 text-yellow-700",
    text: "text-yellow-600",
  },
  Repair: {
    label: "RP",
    badge: "bg-red-100 text-red-700",
    text: "text-red-600",
  },
};

const dayEntry = (row, day) =>
  (row?.Days || []).find((d) => Number(d.Day) === Number(day));

const badgeLabel = (procedure) =>
  PROCEDURE_META[procedure]?.label ||
  (procedure ? procedure.slice(0, 2).toUpperCase() : "");

const badgeClass = (procedure) =>
  PROCEDURE_META[procedure]?.badge || "bg-gray-100 text-gray-700";

// Use the first scheduled procedure name as the Mait. Type colour cue if it
// matches one of the four; otherwise fall back to neutral.
const rowTypeLabel = (row) => row?.MaintenanceTypeName || "";

const typeTextClass = (row) => {
  const first = row?.Days?.[0]?.ProcedureName;
  return PROCEDURE_META[first]?.text || "text-gray-700";
};

const formattedPeriod = computed(() => {
  if (!props.period) return "";
  const raw = props.period;
  const p =
    typeof raw === "string" && /^\d{6}$/.test(raw) ? dayjs(raw, "YYYYMM") : dayjs(raw);
  return p.isValid() ? p.format("MMMM YYYY").toUpperCase() : "";
});
</script>

<style scoped>
.vertical-text {
  writing-mode: vertical-rl;
  transform: rotate(180deg);
  white-space: nowrap;
}
</style>
