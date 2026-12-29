<script setup lang="ts">
import IconCollapse from '~~/public/icons/chevron-collapse.svg';

import { useSystemMenu } from '~/composables/menu/useSystemMenu';

const { menu, activeMenu, activeMenuPath, handleMenuClick } = useSystemMenu();

const {
  isSubmenuCollapse,
  isHistoryCollapse,
  handleToggleCollapseHistory,
  handleToggleCollapseSubmenu,
} = useCollapseMenu();
</script>

<template>
  <div class="relative flex bg-gray-200/70">
    <div
      class="relative flex bg-white"
      :class="{
        'bg-primary! transition-colors duration-150 ease-linear': isSubmenuCollapse,
      }"
    >
      <ParentMenu :active-menu-key="activeMenuPath || ''" :menu="menu" @click="handleMenuClick" />
      <ChildMenu :menu="activeMenu" />
      <button
        class="ease absolute top-0 right-0 z-30 translate-3/5 cursor-pointer transition-transform duration-150"
        :class="[{ 'rotate-180': isSubmenuCollapse }]"
        @click.stop="handleToggleCollapseSubmenu"
      >
        <IconCollapse
          class="size-6! fill-white text-blue-400"
          :class="{
            'text-blue-300!': isSubmenuCollapse,
          }"
          filled
        />
      </button>
    </div>

    <main
      class="relative flex max-h-screen flex-1 scrollbar-none flex-col overflow-y-auto scroll-smooth"
    >
      <slot />
    </main>
    <SystemHistory :open="isHistoryCollapse" @click-toggle="handleToggleCollapseHistory" />
  </div>
</template>
