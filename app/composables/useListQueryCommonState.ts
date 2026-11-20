type CommonDeleteOption = 'single-delete' | 'multiple-delete' | null;

export const useListQueryCommonState = () => {
  const isLoading = ref(false);
  const isModalOpen = ref(false);
  const deleteOption = ref<CommonDeleteOption>(null);

  const recordId = ref<number | null>(null);
  const recordIds = ref<number[]>();

  const page = ref(1);
  const pageSize = ref(25);
  const searchKeyword = ref('');

  const updateLoading = (value: boolean) => {
    isLoading.value = value;
  };

  const updateModal = (value: boolean) => {
    isModalOpen.value = value;
  };

  const updateRecordId = (value: number | null) => {
    recordId.value = value;
  };

  const updateRecordIds = (values: number[]) => {
    recordIds.value = values;
  };

  const updateDeleteOption = (value: CommonDeleteOption) => {
    deleteOption.value = value;
  };

  const updatePage = (value: number) => {
    page.value = value;
  };

  const updatePageSize = (value: number) => {
    pageSize.value = value;
  };

  const updateSearchKeyword = (value: string) => {
    searchKeyword.value = value;
  };

  return {
    page,
    pageSize,
    isLoading,
    isModalOpen,
    deleteOption,
    recordId,
    recordIds,
    searchKeyword,
    updateLoading,
    updateModal,
    updateRecordId,
    updateRecordIds,
    updateDeleteOption,
    updatePage,
    updatePageSize,
    updateSearchKeyword,
  };
};
