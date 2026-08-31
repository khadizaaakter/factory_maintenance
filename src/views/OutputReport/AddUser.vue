<template>
  <MainLayout>
    <div class="flex justify-center items-center min-h-screen user-management px-4">
      <a-card class="app-user-add-card w-full max-w-[400px]" :body-style="{ padding: '40px' }"
        :headStyle="{ backgroundColor: '#8b8e7e', color: '#fff', borderRadius: '10px 10px 0 0' }" title="App User Add">
        <div class="form-container">
          <h3 class="form-label">Employee Code</h3>
          <a-input class="input-field" placeholder="Type Code" />
          <a-input class="input-field" type="password" placeholder="Set new password" />
          <a-button class="save-button" type="primary" block>Save</a-button>
        </div>
      </a-card>
    </div>
  </MainLayout>
</template>

<script setup>
import MainLayout from "@/components/layout/MainLayout.vue"
</script>
<style scoped>
.min-h-screen {
  min-height: 100vh;
}

.app-user-add-card {
  width: 100%;
  max-width: 400px;
  margin: auto;
  border: 1px solid #d9d9d9;
  border-radius: 10px;
  overflow: hidden;
}

.form-container {
  display: flex;
  flex-direction: column;
  gap: 15px;
  text-align: center;
}

.form-label {
  color: #595959;
  font-weight: 500;
}

.input-field {
  background-color: #e0e1dc;
}

.save-button {
  background-color: #8b8e7e;
  border-color: #8b8e7e;
}

</style>


<style>
.user-management input{
height: 40px !important;
}
.user-management button{
  height: 40px !important;
}
.user-management .app-user-add-card{
  width: 100% !important;
  max-width: 400px !important;
}
</style>