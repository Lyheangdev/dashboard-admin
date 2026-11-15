<script setup lang="ts">
import IconChevronLeft from '~~/public/icons/chevron-left.svg';
import IconTrash from '~~/public/icons/trash.svg';
import IconPlus from '~~/public/icons/plus.svg';

useHead({
  title: 'Create User',
});

definePageMeta({
  layout: 'admin',
});
</script>

<template>
  <PageLayoutContainer page-label="Create User" container-class="pl-0 py-0">
    <div class="w-full!">
      <div class="flex items-center justify-between border-b border-b-gray-100 pt-3 pr-3 pb-2 pl-5">
        <div class="flex items-center gap-1.5">
          <button class="size-6 flex items-center justify-center bg-blue-400 rounded-full">
            <IconChevronLeft class="size-4! text-white mt-0.5" filled />
          </button>
          <button
            @click.stop="$router.back"
            class="cursor-pointer text-blue-400 duration-300 hover:text-blue-300"
          >
            Go Back
          </button>
        </div>
        <div class="flex items-center gap-2.5">
          <button class="flex cursor-pointer items-center gap-1.5 text-sm">
            <IconTrash class="size-5! text-blue-400" filled />
            <span class="text-blue-500">Clear</span>
          </button>
          <div class="h-6 w-px bg-gray-200/80" />
          <button
            class="flex w-fit cursor-pointer items-center gap-1.5 rounded-lg bg-blue-500 px-4 py-2 text-sm text-white"
          >
            <IconPlus class="size-3!" filled />
            <span>Create User</span>
          </button>
        </div>
      </div>

      <div class="grid grid-cols-2 gap-3 px-5 py-7">
        <BaseFieldSet label="First Name">
          <BaseInput placeholder="Insert first name ..." />
        </BaseFieldSet>
        <BaseFieldSet label="Last Name">
          <BaseInput placeholder="Insert last name ..." />
        </BaseFieldSet>
        <BaseFieldSet label="Email">
          <BaseInput placeholder="Insert email ..." />
        </BaseFieldSet>
        <BaseFieldSet label="Employee Code">
          <BaseInput placeholder="Insert code ..." input-class="uppercase" />
        </BaseFieldSet>
        <BaseFieldSet label="Password" class="col-span-2">
          <BaseInput placeholder="Insert password ..." />
        </BaseFieldSet>
        <BaseFieldSet label="Biography" class="col-span-2">
          <BaseTextArea placeholder="Write biography ..." :rows="5" :maxlength="500" />
        </BaseFieldSet>
      </div>
    </div>
  </PageLayoutContainer>
</template>
