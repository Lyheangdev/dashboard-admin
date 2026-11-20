export const useUnsavedChanges = (isDirty: Ref<boolean>, callOpenModal: () => void) => {
  onBeforeRouteLeave(() => {
    if (isDirty.value) {
      callOpenModal();
      return false;
    }
    return true;
  });

  const handleBeforeUnload = (event: BeforeUnloadEvent) => {
    if (!isDirty.value) return;
    event.preventDefault();
    event.returnValue = '';
  };

  onMounted(() => {
    window.addEventListener('beforeunload', handleBeforeUnload);
  });

  onBeforeUnmount(() => {
    window.removeEventListener('beforeunload', handleBeforeUnload);
  });
};
