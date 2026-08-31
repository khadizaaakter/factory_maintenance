<template>
  <MainLayout>
    <div class="p-4">
      <!-- Search and Add Permissions Section -->
      <div class="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between mb-3">
        <a-input placeholder="Search Status..." class="w-full sm:w-[300px]"
          @input="searchList($event.target.value)" />

        <div class="flex flex-wrap gap-2">
          <a-button type="default" @click="goBack" class="flex items-center">
            <left-outlined /> Previous Page</a-button>
          <a-button class="flex items-center" type="primary" @click="isModalVisible = true">
            <plus-outlined /> Add Status
          </a-button>
        </div>
      </div>

      <!-- Add permission modal start -->
      <a-modal v-model:visible="isModalVisible" title="Add Status" @cancel="handleCancel" :footer="null">
        <a-form @finish="addFrequencies" :model="form" class="space-y-4">
          <!-- Name Field -->
          <a-form-item label="Part Name" :rules="[
            { required: true, message: 'Please input your status name!' },
          ]">
            <a-input v-model:value="form.name" placeholder="Enter status name..." />
          </a-form-item>


          <a-form-item label="Status" :rules="[
            { required: true, message: 'Please select a status!' },
          ]">
            <a-select v-model:value="form.status" placeholder="Select Status" class="border-gray-300 rounded-lg">
              <a-select-option :value="1">Active</a-select-option>
              <a-select-option :value="0">Inactive</a-select-option>
            </a-select>
          </a-form-item>

          <!-- Submit and Cancel Buttons -->
          <div class="flex justify-end space-x-2">
            <a-button type="default" @click="handleCancel">Cancel</a-button>
            <a-button type="primary" html-type="submit">Submit</a-button>
          </div>
        </a-form>
      </a-modal>
      <!-- Add permission modal end -->

      <!-- Permissions Table -->
      <div class="overflow-x-auto mt-4">
        <table class="min-w-full border border-gray-300">
          <thead>
            <tr class="bg-gray-100 text-gray-600 font-semibold border-b border-gray-300">

              <th class="py-4 px-4 text-left">Status Name</th>
              <th class="py-4 px-4 text-left">Status</th>
              <th class="py-4 px-4 text-center">Actions</th>
            </tr>
          </thead>
          <tbody class="bg-white text-gray-800">
            <tr v-if="frequenciesList.length === 0" class="border-b border-gray-300">
              <td colspan="4" class="py-4 text-center">
                <a-empty description="No Frequencies Found" class="my-8" />
              </td>
            </tr>
            <tr v-for="(frequency, index) in frequenciesList" :key="index" :class="{ 'bg-gray-50': index % 2 === 0 }"
              class="border-b border-gray-300">

              <td class="py-2 px-4">{{ frequency.name }}</td>
              <td class="py-2 px-4">
                {{ frequency.status === 1 ? "Active" : "Inactive" }}
              </td>
              <td class="text-center w-16 py-2">
                <button type="button"
                  class="bg-blue-200 text-blue-700 edit-btn inline-flex items-center justify-center rounded p-2 size-8 hover:bg-blue-700"
                  @click="handleEdit(user.id)">
                  <EditOutlined class="align-middle" />
                </button>
                <a-popconfirm title="Are you sure delete?" @confirm="async () => {
                  const res = await deleteUser(user.id);
                  if (res) await fetchUsers();
                }
                  ">
                  <button type="button"
                    class="bg-red-200 text-red-700 delete-btn inline-flex items-center justify-center rounded p-2 size-8 hover:bg-red-700 ml-2">
                    <DeleteOutlined class="align-middle" />
                  </button>
                </a-popconfirm>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </MainLayout>
</template>

<script setup>
import { reactive, ref } from "vue";
import { useRouter } from "vue-router";
import MainLayout from "@/components/layout/MainLayout.vue";
import { LeftOutlined, PlusOutlined, DeleteOutlined, EditOutlined } from "@ant-design/icons-vue";

const router = useRouter();

const isModalVisible = ref(false);

const form = reactive({
  name: "",
  status: 1,
});

const frequenciesList = ref([
  { name: "Part 1", status: 1 },
  { name: "Part 2", status: 1 },
  { name: "Part 3", status: 0 },
]);

const searchList = (query) => {
  frequenciesList.value = frequenciesList.value.filter((frequency) =>
    frequency.name.toLowerCase().includes(query.toLowerCase())
  );
};

const addFrequencies = () => {
  frequenciesList.value.push({ ...form });
  resetForm();
  isModalVisible.value = false;
};

const deleteObjectives = (index) => {
  frequenciesList.value.splice(index, 1);
};

const handleCancel = () => {
  resetForm();
  isModalVisible.value = false;
};

const resetForm = () => {
  form.name = "";
  form.no_of_month = "";
  form.status = 1;
};

const handleEdit = (index) => {
  const frequency = frequenciesList.value[index];
  Object.assign(form, frequency);
  isModalVisible.value = true;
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
  background-color: #f3f4f6;
  border-radius: 5px;
  border: 1px solid #d1d5db;
}

.delete-btn:hover {
  background-color: #fca5a5 !important;
}
</style>
