<script setup lang="ts">
import { TransitionRoot, TransitionChild, Dialog, DialogPanel } from '@headlessui/vue';
import IconSetting from '~~/public/icons/setting.svg';
import IconProcess from '~~/public/icons/process.svg';
import IconX from '~~/public/icons/x-close.svg';

const lineOutput = useLineOutputStore();
const defaultProcess = useLocalStorage('default-process', -1);
const { send } = useBroadcastChannel<number>('default-process');

const open = ref(false);

const handleToggle = () => {
  open.value = !open.value;
};

const tabs = [
  { id: 1, label: 'Default Process' },
  { id: 2, label: 'Others' },
];

const activeTab = ref<number>(1);

const handleActiveTab = (id: number) => {
  activeTab.value = id;
};

/**
 * @description: Handle select default
 */
const handleSelectDefault = async (process_id: number) => {
  if (process_id == defaultProcess.value) {
    defaultProcess.value = -1;
    send(-1);
    const activeProcess = (lineOutput.processes || [])?.[0] ?? null;
    lineOutput.setActiveProcess(activeProcess);
    showToast({
      type: 'success',
      message: `Default Process Adjustment`,
      description: `You have re-adjusted ${activeProcess?.process} as default process successfully.`,
    });
  } else {
    defaultProcess.value = process_id;
    send(process_id);
    const activeProcess = (lineOutput.processes || []).find((p) => p?.id == process_id) ?? null;
    lineOutput.setActiveProcess(activeProcess);
    // --- trigger fetch output
    await lineOutput.fetchLineOutputs();

    showToast({
      type: 'success',
      message: `Process Adjustment`,
      description: `You have re-adjusted ${activeProcess?.process} as default process successfully.`,
    });
  }
};
</script>

<template>
  <button type="button" @click.stop="handleToggle" class="cursor-pointer">
    <IconSetting class="size-5! text-blue-400" filled />
  </button>

  <TransitionRoot appear :show="open" as="template">
    <Dialog as="div" class="relative z-40">
      <TransitionChild
        as="template"
        enter="duration-300 ease-out"
        enter-from="opacity-0"
        enter-to="opacity-100"
        leave="duration-200 ease-in"
        leave-from="opacity-100"
        leave-to="opacity-0"
      >
        <div class="fixed inset-0 bg-black/25" />
      </TransitionChild>

      <div class="fixed inset-0 overflow-y-auto">
        <div class="flex min-h-full items-center justify-center p-4 text-center">
          <TransitionChild
            as="template"
            enter="duration-300 ease-out"
            enter-from="opacity-0 scale-95"
            enter-to="opacity-100 scale-100"
            leave="duration-200 ease-in"
            leave-from="opacity-100 scale-100"
            leave-to="opacity-0 scale-95"
          >
            <DialogPanel
              class="relative w-full max-w-2xl transform overflow-hidden rounded-2xl bg-white text-left align-middle shadow-lg transition-all"
            >
              <div class="flex flex-col">
                <div class="flex items-center justify-between gap-1.5 px-4 py-4">
                  <h4 class="text-lg font-semibold">Dashboard Settings</h4>
                  <button
                    class="cursor-pointer rounded-lg bg-blue-50 px-1.5 py-1"
                    @click.stop="handleToggle"
                  >
                    <IconX class="size-4! text-blue-500" filled />
                  </button>
                </div>
                <div class="h-px w-full bg-gray-100" />
                <div class="px-4 py-2.5">
                  <div class="flex items-center gap-1.5 border-b border-b-gray-100">
                    <button
                      v-for="t in tabs"
                      :key="t.id"
                      class="cursor-pointer! rounded-t-lg px-4 py-1.5 text-sm"
                      :class="[
                        {
                          'bg-blue-50 font-medium text-blue-400': t.id == activeTab,
                        },
                      ]"
                      @click.stop="() => handleActiveTab(t.id)"
                    >
                      {{ t.label ?? 'Default' }}
                    </button>
                  </div>

                  <template v-if="activeTab == 1">
                    <div class="grid grid-cols-2 gap-1.5 pt-4 xl:grid-cols-4">
                      <div
                        v-for="p in lineOutput.processes || []"
                        :key="p.id"
                        class="relative flex flex-col rounded-lg border border-gray-100 bg-gray-50"
                        :class="[
                          {
                            'border-blue-100! bg-blue-50!': p.id != defaultProcess,
                          },
                        ]"
                        @click.stop="() => handleSelectDefault(p.id)"
                      >
                        <div
                          class="absolute -top-1 -right-1 flex size-4 -rotate-50 items-center justify-center rounded-full border-l border-gray-200 bg-white"
                        >
                          <div
                            class="size-2 rounded-full bg-gray-200"
                            :class="[
                              {
                                'bg-blue-500!': p.id == lineOutput.activeProcess?.id,
                              },
                            ]"
                          />
                        </div>
                        <div class="flex items-center gap-1.5 px-2 py-2">
                          <IconProcess
                            class="size-6! text-gray-400"
                            :class="[
                              {
                                'text-blue-400!': p.id != defaultProcess,
                              },
                            ]"
                            filled
                          />
                          <p class="text-sm">{{ p?.process }}</p>
                        </div>
                        <button
                          class="mx-1.5 mb-1.5 grow cursor-pointer rounded-md bg-blue-400 py-1.5 text-xs text-white"
                          :class="[{ 'bg-gray-200 text-gray-500!': p.id == defaultProcess }]"
                        >
                          {{ p.id == defaultProcess ? 'Cancel' : 'Set as default' }}
                        </button>
                      </div>
                    </div>
                  </template>
                  <template v-else>
                    <div class="flex flex-col items-center justify-center px-4 py-12">
                      <div class="flex flex-col items-center gap-1">
                        <h4 class="text-[15px] font-semibold text-gray-700">No Provided Setting</h4>
                        <p class="text-xs text-gray-400">Choose others tab setting instead.</p>
                      </div>
                    </div>
                  </template>
                </div>
              </div>
            </DialogPanel>
          </TransitionChild>
        </div>
      </div>
    </Dialog>
  </TransitionRoot>
</template>
