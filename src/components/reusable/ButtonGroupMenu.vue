<template>
  <div class="mb-4 flex justify-between">
    <a-button-group>
      <a-button :type="isActiveRoute(monthlyLink) ? 'primary' : 'default'">
        <router-link :to="monthlyLink" class="full-button-link">{{ monthlyLabel }}</router-link>
      </a-button>
      <a-button :type="isActiveRoute(quarterlyLink) ? 'primary' : 'default'">
        <router-link :to="quarterlyLink" class="full-button-link">{{ quarterlyLabel }}</router-link>
      </a-button>
      <a-button :type="isActiveRoute(yearlyLink) ? 'primary' : 'default'">
        <router-link :to="yearlyLink" class="full-button-link">{{ yearlyLabel }}</router-link>
      </a-button>

      <a-button v-for="icon in icons" :key="icon.id">
        <Icon :icon="icon.name" />
      </a-button>
    </a-button-group>

    <div class="flex items-center space-x-3">
      <Icon v-for="fileIcon in fileIcons" :key="fileIcon.id" :class="fileIcon.size" :icon="fileIcon.icon" inline />
    </div>
  </div>
</template>


<script setup>
import { Icon } from '@iconify/vue';
import { defineProps } from 'vue';
import { useRoute } from 'vue-router';

const route = useRoute();

const props = defineProps({
  monthlyLink: {
    type: String,
    default: '/monthly',
  },
  quarterlyLink: {
    type: String,
    default: '/quarterly',
  },
  yearlyLink: {
    type: String,
    default: '/yearly',
  },
  monthlyLabel: {
    type: String,
    default: 'Monthly',
  },
  quarterlyLabel: {
    type: String,
    default: 'Quarterly',
  },
  yearlyLabel: {
    type: String,
    default: 'Yearly',
  },
  icons: {
    type: Array,
    default: () => [
      { id: 1, name: 'charm:menu-kebab' },
      { id: 2, name: 'icon-park-outline:application-menu' },
    ],
  },
  fileIcons: {
    type: Array,
    default: () => [
      { id: 1, size: 'size-10', icon: 'vscode-icons:file-type-excel' },
      { id: 2, size: 'size-9', icon: 'bi:file-earmark-pdf' },
    ],
  },
});

const isActiveRoute = (link) => route.path === link;
</script>

<style scoped>
.full-button-link {
  display: block;
  width: 100%;
  height: 100%;
  text-align: center;
  line-height: inherit;
  /* Ensure the text aligns properly */
}
</style>
