import { defineStore } from "pinia";
import axios from "axios";
import Cookies from "js-cookie";
import { apiBase } from "../config";
import { showNotification } from "../utilities/notification";

export const useLoginStore = defineStore("loginStore", {
  state: () => ({
    isLoading: false,
    userInfo: null,
  }),
  actions: {
    async handleLogin(data, router) {
      this.isLoading = true;
      try {
        console.log("Logging in with:", data); 
        const response = await axios.post(`${apiBase}/login`, data);
        console.log("username", this.userInfo);
        if (response?.data?.status === "success") {
          const res = response?.data;
          console.log("Login response:", res); 
          this.userInfo = res;
          Cookies.set("mmms_session", res?.token, { expires: null });
          console.log(res?.token);
          showNotification("success", res?.message || "Welcome back!");
          router.push({ name: "newMachineEntry" });
        }
      } catch (error) {
        this.userInfo = null;
        Cookies.remove("mmms_session");
        const errorMessage =
          error?.response?.data?.message || "An unexpected error occurred.";
        console.error("Login error:", errorMessage);
        showNotification("error", errorMessage);
      } finally {
        this.isLoading = false;
      }
    },

    logout(router) {
      Cookies.remove("mmms_session", { path: "/" });
      localStorage.removeItem("mmms_session");
      localStorage.clear();
      // Remove the Authorization header
      delete axios.defaults.headers.common["Authorization"];
      // Redirect to the signin page
      router.push({ name: "login" });
    },
  },
  persist: true,
});
