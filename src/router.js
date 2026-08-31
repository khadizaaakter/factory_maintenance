import { createWebHistory, createRouter } from "vue-router";

import Login from "./views/Login.vue";
import Dashboard from "./views/Dashboard.vue";
import NewMachineEntry from "./views/MachineInput/NewMachineEntry.vue";
import ComponentModification from "./views/MachineInput/ComponentModification.vue";
import MaintenanceSchedule from "./views/MachineInput/MaintenanceSchedule.vue";
import MachineInfo from "./views/OutputReport/MachineInfo.vue";
import MaintenanceStatus from "./views/MachineInput/MaintenanceStatus.vue";
import UserManagement from "./views/OutputReport/user/UserManagement.vue";
import Permission from "./views/OutputReport/user/Permission.vue";
import Role from "./views/OutputReport/user/Role.vue";
import EditUser from "./views/OutputReport/user/EditUser.vue";
import MachineInfoChart from "./views/OutputReport/MachineInfoChart.vue";
import Cookies from "js-cookie";

import Budget from "./views/MachineInput/Budget.vue";
import ActualCost from "./views/MachineInput/ActualCost.vue";

import Factory from "./views/settings/Factory.vue";
import MachineName from "./views/settings/MachineName.vue";
import MaintenanceType from "./views/settings/MaintenanceType.vue";
import PartCategory from "./views/settings/PartCategory.vue";
import MainPart from "./views/settings/MainPart.vue";
import Status from "./views/settings/Status.vue";
import MaintenanceProcedure from "./views/settings/MaintenanceProcedure.vue";
import Component from "./views/settings/Component.vue";

const routes = [
  {
    path: "/",
    name: "login",
    component: Login,
  },
  {
    path: "/home",
    name: "home",
    component: Dashboard,
  },
  {
    path: "/new-machine-entry",
    name: "newMachineEntry",
    component: NewMachineEntry,
  },
  {
    path: "/component-modification",
    name: "componentModification",
    component: ComponentModification,
  },
  {
    path: "/maintenance-schedule",
    name: "maintenanceSchedule",
    component: MaintenanceSchedule,
  },
  {
    path: "/machine-info",
    name: "machineInfo",
    component: MachineInfo,
  },
  {
    path: "/maintenance-status",
    name: "maintenanceStatus",
    component: MaintenanceStatus,
  },
  {
    path: "/budget",
    name: "budget",
    component: Budget,
  },
  {
    path: "/actual-cost",
    name: "actualCost",
    component: ActualCost,
  },

  {
    path: "/user-management",
    name: "userManagement",
    component: UserManagement,
  },
  {
    path: "/user-permission",
    name: "userPermission",
    component: Permission,
  },
  {
    path: "/user-Role",
    name: "userRole",
    component: Role,
  },
  {
    path: "/edit-user/:id",
    name: "editUser",
    component: EditUser,
  },
  {
    path: "/machine-info-chart",
    name: "machineInfoChart",
    component: MachineInfoChart,
  },

  // settigs
  {
    path: "/settings/factory",
    name: "factory",
    component: Factory,
  },
  {
    path: "/settings/machine-name",
    name: "machineName",
    component: MachineName,
  },
  {
    path: "/settings/maintenance-type",
    name: "maintenanceType",
    component: MaintenanceType,
  },
  {
    path: "/settings/part-category",
    name: "partCategory",
    component: PartCategory,
  },
  {
    path: "/settings/main-part",
    name: "mainPart",
    component: MainPart,
  },
  {
    path: "/settings/status",
    name: "status",
    component: Status,
  },
  {
    path: "/settings/maintenance-type",
    name: "maintenanceProcedure",
    component: MaintenanceProcedure,
  },
  {
    path: "/settings/component",
    name: "component",
    component: Component,
  },

  {
    path: "/:catchAll(.*)",
    redirect: "/",
  },
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: routes,
});
router.beforeEach((to, from, next) => {
  const token = Cookies.get("mmms_session");

  if (to.path === "/" && !token) {
    next();
  } else if (to.path === "/" && token) {
    next("/newMachineEntry");
  } else if (token) {
    next();
  } else {
    next("/");
  }
});
export default router;
