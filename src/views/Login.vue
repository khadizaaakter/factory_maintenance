<template>
  <div class="flex justify-center items-center h-screen bg-gray-100">
    <div
      class="flex flex-col md:flex-row w-full h-full bg-white overflow-hidden shadow-lg items-center"
    >
      <!-- Left side (Image section) -->
      <div class="hidden md:block md:w-[40%] relative bg-white">
        <div class="px-20">
          <img
            :src="loginImage"
            alt="Login Image"
            class="w-full object-cover"
          />
        </div>
      </div>

      <!-- Right side (Login form section) -->
      <div
        class="w-full md:w-[60%] p-8 bg-blue-900 flex flex-col justify-center login relative lg:px-48 h-full"
      >
        <h2 class="text-black font-semibold text-lg">Welcome!</h2>
        <h1 class="text-3xl font-bold mb-6 text-dark">
          Maintenance chart - Factory
        </h1>
        <!--         
        class="text-3xl font-bold mb-6"
        :class="{ 'text-dark': !isLoading, 'text-white': isLoading }" -->
        <!-- loader add -->

        <div
          v-if="isLoading"
          class="absolute inset-0 bg-black bg-opacity-25 flex justify-center items-center z-10"
        >
          <div class="absolute right-64 bottom-[318px]">
            <l-line-spinner
              size="40"
              stroke="3"
              speed="1"
              color="black"
            ></l-line-spinner>
          </div>
        </div>

        <a-form
          v-if="!isLoading"
          @finish="handleLogin(data, $router)"
          :model="data"
          class="space-y-4"
        >
          <a-form-item
            name="email"
            :rules="[
              {
                required: true,
                message: 'Please input your email!',
                type: 'email',
              },
            ]"
          >
            <label for="" class="font-bold mb-2">Email</label>
            <a-input
              v-model:value="data.email"
              id="email"
              placeholder="USER EMAIL"
            />
          </a-form-item>

          <a-form-item
            name="password"
            :rules="[
              { required: true, message: 'Please input your password!' },
            ]"
          >
            <label for="" class="font-bold mb-2">Password</label>
            <a-input-password
              v-model:value="data.password"
              id="password"
              placeholder="PASSWORD"
            />
          </a-form-item>

          <a-form-item>
            <a-button
              type="primary"
              html-type="submit"
              class="w-full font-semibold mt-4"
            >
              Log In
            </a-button>
          </a-form-item>
        </a-form>

        <div class="absolute bottom-0 right-[-10rem] lg:block hidden">
          <img class="w-2/3" :src="bottomImg" alt="Signup Image" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref } from "vue";
import loginImage from "@/assets/images/login-img.png";
import bottomImg from "@/assets/images/settings.png";
import { useLoginStore } from "../stores/login.js";
import { storeToRefs } from "pinia";

import { lineSpinner } from "ldrs";

lineSpinner.register();

const loginStore = useLoginStore();
const { handleLogin } = loginStore;
const { isLoading } = storeToRefs(loginStore);
// const isLoading = ref(true);

const data = reactive({
  email: "",
  password: "",
});
</script>

<style scoped>
.login {
  background-color: #e5e6de;
}

input,
.ant-input-password,
button {
  height: 2.5rem !important;
}

input:focus {
  outline: none;
}

button {
  background-color: #8b9373;
  width: 130px;
}

button:hover {
  background-color: #828a6c;
}
</style>
