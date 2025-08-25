/**
 * Mock data file for daily production methods.
 * @author Fathima S <c_fs@costco.com>
 */
const dailyProductionFoodCourtMockResponse = {
  COMMON_RESPONSE_DATA: {
    GET_UPLOAD_RESPONSE: {
      value:
        '{"BlobId":"{529EDF38-DF8D-4200-BD1B-6C11CBFB988A}","BlobUrl":"https://wmfscmdtskrh6dh7.blob.core.windows.net/dmf/CST_PrepScreenUpdate?sv=2018-03-28&sr=b&sig=7SHF%2BQlP4NSjzu9bWngSQQDfmgJlBBluSy2PfZ2j7zk%3D&st=2024-05-30T04%3A24%3A06Z&se=2024-05-30T04%3A59%3A06Z&sp=rw"}',
    },
    IMPORT_PACKAGE_RESPONSE: {
      value: 'CST_PrepScreenUpdate-2024-05-29T21:32:21-A84537CC1DE0467A9B5D3AE0103CA3CE',
    },
  },
  DAILY_PRODUCTION_PARAMS: {
    updateDailyProductionFCParams: {
      site: 'US',
      warehouseId: '9',
      departmentId: '62',
      date: '2024-04-30',
      day: 'Monday',
      action: 'Confirm',
      itemList: [
        {
          itemNo: '100100',
          itemDescription: 'Pizza Dough pulls from Cooler',
          npPull: 90,
        },
      ],
      typeOfOperation: 'npPull',
      uniqueId: '20240529-US-9-62-udpfc',
    },
  },
};

export default dailyProductionFoodCourtMockResponse;
