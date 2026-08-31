<template>
  <MainLayout>
    <div class="p-4">
      <!-- <a-form layout="vertical"> -->
      <a-form
        layout="vertical"
        :model="form"
        :rules="rules"
        ref="formRef"
        @finish="handleSubmit"
      >
        <div class="grid md:grid-cols-2 grid-cols-1 lg:gap-6 gap-2">
          <!-- Left Column -->
          <div>
            <!-- Factory Dropdown -->
            <a-form-item label="Factory" name="FactoryID" required>
              <a-select
                v-model:value="form.FactoryID"
                show-search
                :options="factoryList"
                placeholder="Select Factory"
                :filter-option="filterOption"
                class="w-full"
                allow-clear
                option-filter-prop="label"
              />
            </a-form-item>

            <!-- Existing Machine Name Dropdown -->
            <a-form-item label="Machine Name" name="MachineID" required>
              <a-select
                v-model:value="form.MachineID"
                show-search
                :options="machineList"
                placeholder="Select Machine"
                :filter-option="filterOption"
                class="w-full"
                allow-clear
                option-filter-prop="label"
              />
            </a-form-item>

            <!-- Code No. Input -->
            <a-form-item label="Code No." name="CodeNo" required>
              <a-input
                v-model:value="form.CodeNo"
                placeholder="Enter Code No."
                allow-clear
                option-filter-prop="label"
              />
            </a-form-item>
          </div>

          <!-- Right Column -->
          <div>
            <!-- Main Part -->
            <a-form-item label="Main Part" name="MainPartID" required>
              <a-select
                v-model:value="form.MainPartID"
                show-search
                :options="mainPartList"
                placeholder="Select Main Part"
                :filter-option="filterOption"
                class="w-full"
                allow-clear
                option-filter-prop="label"
              />
            </a-form-item>

            <!-- Component Name Input -->
            <a-form-item label="Component Name" name="ComponentID" required>
              <a-select
                v-model:value="form.ComponentID"
                show-search
                :options="componentList"
                placeholder="Select Component"
                :filter-option="filterOption"
                class="w-full"
                allow-clear
                option-filter-prop="label"
              />
            </a-form-item>

            <!-- Job Dropdown -->
            <a-form-item label="Maintenance Module" name="MaintenanceTypeID" required>
              <a-select
                v-model:value="form.MaintenanceTypeID"
                show-search
                :options="maintenanceTypeList"
                placeholder="Select Maintenance Module"
                :filter-option="filterOption"
                class="w-full"
                allow-clear
                option-filter-prop="label"
              >
              </a-select>
            </a-form-item>
            <!-- <a-form-item label="Maintenance Type">
              <a-select v-model:value="form.MaintenanceTypeID">
                <a-select-option value="1">Check Clean</a-select-option>
                <a-select-option value="2">Change Repair</a-select-option>
              </a-select>
            </a-form-item> -->
          </div>
        </div>

        <!-- Submit Button -->
        <div class="mt-4">
          <a-button
            html-type="submit"
            type="primary"
            class="bg-green-600 text-white px-6"
            :loading="isSubmitting"
          >
            Submit
          </a-button>
        </div>
      </a-form>
    </div>
  </MainLayout>
</template>

<script setup>
import { Icon } from "@iconify/vue";
import MainLayout from "@/components/layout/MainLayout.vue";
// import { onMounted, ref } from "vue";
import { onMounted, reactive, ref } from "vue";

import { apiBase } from "../../config";
import axios from "axios";
import { showNotification } from "../../utilities/notification";
import { getTokenConfig } from "../../utilities/tokenConfig";

const factoryList = ref([]);
const mainPartList = ref([]);
const machineList = ref([]);
const componentList = ref([]);
const maintenanceTypeList = ref([]);

const isLoading = ref(false);
const isSubmitting = ref(false);

const formRef = ref(null);

const form = reactive({
  FactoryID: "",
  MainPartID: "",
  MachineID: "",
  ComponentID: "",
  MaintenanceTypeID: "",
  CodeNo: "",
});

const rules = {
  FactoryID: [{ required: true, message: "Factory is required", trigger: [] }],
  MachineID: [{ required: true, message: "Machine Name is required", trigger: [] }],
  CodeNo: [{ required: true, message: "Code No. is required", trigger: [] }],
  MainPartID: [{ required: true, message: "Main Part is required", trigger: [] }],
  ComponentID: [{ required: true, message: "Component Name is required", trigger: [] }],
  MaintenanceTypeID: [
    { required: true, message: "Maintenance Type is required", trigger: [] },
  ],
};

const filterOption = (input, option) => {
  return option.label.toLowerCase().includes(input.toLowerCase());
};

const handleSubmit = async () => {
  const payload = {
    FactoryID: form.FactoryID,
    MachineID: form.MachineID,
    MainPartID: form.MainPartID,
    ComponentID: form.ComponentID,
    MaintenanceTypeID: form.MaintenanceTypeID,
    CodeNo: form.CodeNo,
  };

  try {
    isSubmitting.value = true;
    const response = await axios.post(
      `${apiBase}/maintenance`,
      payload,
      getTokenConfig()
    );
    if (response?.status === 200 || response?.status === 201) {
      showNotification(
        "success",
        response?.data?.message || "Record created successfully"
      );
      // reset form
      formRef.value?.resetFields();
    }
  } catch (error) {
    console.error("Error creating maintenance record:", error);
    showNotification(
      "error",
      error?.response?.data?.message ||
        error?.message ||
        "An error occurred while submitting data."
    );
  } finally {
    isSubmitting.value = false;
  }
};

// get factory

// get getDept
const getFactory = async () => {
  isLoading.value = true;
  try {
    const response = await axios.get(`${apiBase}/factories`, getTokenConfig());
    if (response?.status == 200) {
      factoryList.value = response?.data?.map((factories) => ({
        label: factories.FactoryName,
        value: factories.FactoryID,
      }));
      isLoading.value = false;
    }
  } catch (error) {
    console.error("Error fetching permissions:", error);
    factoryList.value = [];
    showNotification("error", error?.message || "An error occurred while fetching data.");
    isLoading.value = false;
  }
};

// get maintenance type
const getMaintenanceType = async () => {
  isLoading.value = true;
  try {
    const response = await axios.get(`${apiBase}/maintenance_types`, getTokenConfig());
    if (response?.status == 200) {
      maintenanceTypeList.value = response?.data?.map((type) => ({
        label: type.MaintenanceTypeName,
        value: type.MaintenanceTypeID,
      }));
      isLoading.value = false;
    }
  } catch (error) {
    console.error("Error fetching permissions:", error);
    maintenanceTypeList.value = [];
    showNotification("error", error?.message || "An error occurred while fetching data.");
    isLoading.value = false;
  }
};

// get main part
const getMainPart = async () => {
  isLoading.value = true;
  try {
    const response = await axios.get(`${apiBase}/main-parts`, getTokenConfig());
    if (response?.status == 200) {
      mainPartList.value = response?.data?.map((parts) => ({
        label: parts.MainPartName,
        value: parts.MainPartID,
      }));
      isLoading.value = false;
    }
  } catch (error) {
    console.error("Error fetching permissions:", error);
    mainPartList.value = [];
    showNotification("error", error?.message || "An error occurred while fetching data.");
    isLoading.value = false;
  }
};

// machine
const getMachine = async () => {
  isLoading.value = true;
  try {
    const response = await axios.get(`${apiBase}/machines`, getTokenConfig());
    if (response?.status == 200) {
      machineList.value = response?.data?.map((machines) => ({
        label: machines.MachineName,
        value: machines.MachineID,
      }));
      isLoading.value = false;
    }
  } catch (error) {
    console.error("Error fetching permissions:", error);
    machineList.value = [];
    showNotification("error", error?.message || "An error occurred while fetching data.");
    isLoading.value = false;
  }
};

// componet
const getComponent = async () => {
  isLoading.value = true;
  try {
    const response = await axios.get(`${apiBase}/components`, getTokenConfig());
    if (response?.status == 200) {
      componentList.value = response?.data?.map((components) => ({
        label: components.ComponentName,
        value: components.ComponentID,
      }));
      isLoading.value = false;
    }
  } catch (error) {
    console.error("Error fetching permissions:", error);
    componentList.value = [];
    showNotification("error", error?.message || "An error occurred while fetching data.");
    isLoading.value = false;
  }
};

onMounted(() => {
  getFactory();
  getMainPart();
  getMachine();
  getComponent();
  getMaintenanceType();
});
</script>
