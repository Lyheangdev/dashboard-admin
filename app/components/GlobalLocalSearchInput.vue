[7/10/26 11:42 AM] Lyheang:
<script setup lang="ts">
import IconSearch from '~~/public/icons/search.svg';
import IconLoader from '~~/public/icons/loader.svg';

interface Props {
  isLoading?: boolean;
  placeholder?: string;
  btnLable?: string;
  inputClass?: string;
}
withDefaults(defineProps<Props>(), {
  placeholder: 'Search by keywords',
  btnLable: 'Search',
});

const searchModel = defineModel<string>();
</script>

<template>
  <div class="relative z-10">
    <div class="absolute top-1/2 left-1.5 -translate-y-1/2 rounded-md bg-blue-400 p-1.5">
      <IconSearch v-if="!isLoading" class="h-4! w-5! text-white" filled />
      <IconLoader v-else class="size-4! animate-spin text-white" filled />
    </div>

    <input
      v-model="searchModel"
      type="text"
      ref="global-search-input-ref"
      class="bg-primary h-10 min-w-70 rounded-lg border border-gray-400/15 pl-12 text-sm font-normal text-gray-700 ring-0 outline-0 placeholder:text-[13px] placeholder:text-gray-500 focus:border-2 focus:border-blue-400"
      :placeholder="placeholder"
      :class="[inputClass]"
    />
  </div>
</template>
