[7/10/26 11:42 AM] Lyheang:
<script setup lang="ts">
import IconSearch from '~~/public/icons/search.svg';
import IconLoader from '~~/public/icons/loader.svg';

const open = ref(false);

const searchTerm = ref('');

interface Props {
  isLoading?: boolean;
  placeholder?: string;
  btnLable?: string;
}
withDefaults(defineProps<Props>(), {
  placeholder: 'Search by keywords',
  btnLable: 'Search',
});

const emit = defineEmits<{
  (e: 'search', value: string): void;
}>();

const handleClose = () => {
  open.value = false;
};

const handleOpen = () => {
  open.value = true;
};

const handleSearch = () => {
  emit('search', searchTerm.value);
};

const handleEnter = () => {
  emit('search', searchTerm.value);
};

const handleKeyBindFocus = () => {
  handleOpen();
};

//-- enable this back if you want empty keyword to fire the event
// watch(
//   searchTerm,
//   (term) => {
//     if (!term) handleSearch();
//   },
//   { immediate: false },
// );
</script>

<template>
  <div class="relative z-10">
    <div class="absolute top-1/2 left-1.5 -translate-y-1/2 rounded-md bg-blue-400 p-1.5">
      <IconSearch v-if="!isLoading" class="h-4! w-5! text-white" filled />
      <IconLoader v-else class="size-4! animate-spin text-white" filled />
    </div>

    <input
      v-model="searchTerm"
      type="text"
      ref="global-search-input-ref"
      class="bg-primary h-10 w-80 rounded-lg border border-gray-400/15 pr-18 pl-12 text-sm font-normal text-gray-700 ring-0 outline-0 placeholder:text-[13px] placeholder:text-gray-500 focus:border-2 focus:border-blue-400"
      :placeholder="placeholder"
      @keyup.ctrl.enter.prevent="handleKeyBindFocus"
      @keyup.enter="handleEnter"
      @focus="handleOpen"
      @blur="handleClose"
    />

    <button
      @click.stop="handleSearch"
      class="absolute top-1/2 right-1.5 -translate-y-1/2 cursor-pointer rounded-md bg-blue-400 px-2 py-1.5 text-[11px] text-white"
    >
      {{ btnLable }}
    </button>
  </div>
</template>

<style scoped>
.fade-out-enter-active,
.fade-out-leave-active {
  transition: opacity 0.3s ease;
}

.fade-out-enter-from,
.fade-out-leave-to {
  opacity: 0;
}
</style>
