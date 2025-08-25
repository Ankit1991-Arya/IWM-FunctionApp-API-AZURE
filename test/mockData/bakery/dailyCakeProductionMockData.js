/**
 * Mock data file for dailyCakeProduction methods.
 * @author Aman Bhardwaj <c_amanbhardwaj@costco.com>
 */
const CAKE_ORDER_DAILY_PRODCUTION_UPDATE = {
  GET_UPLOAD_RESPONSE: {
    value:
      '{"BlobId":"{669E3D15-2912-42B1-B931-8340905D9DDF}","BlobUrl":"https://wmfscmdtskrh6dh7.blob.core.windows.net/dmf/CakeOrderUpdate?sv=2018-03-28&sr=b&sig=R6buD5B1TN5CTaH04K54hcrBmkyZp6PCBlGGTWsVMhM%3D&st=2024-04-18T09%3A56%3A28Z&se=2024-04-18T10%3A31%3A28Z&sp=rw"}',
  },
  IMPORT_PACAKAGE_RESPONSE: {
    value: 'CakeOrderUpdate-2024-03-19T13:49:53-75F71228B1FE453FB1CA3353272C402C',
  },
  EXECUTION_STATUS_MOCK_RESPONSE: {
    value: 'OKUTC',
  },
  EXECUTION_ERROR_RESPONSE: {
    value: '[{"RecordId":"COUS-000732","Field":"","ErrorMessage":"\n Prod Id not found\r\n"}]',
  },
};
const date = '2024-03-23';
const ExpectedResponse = {
  CAKEORDERDAILYPRODUCTION_RESPONSE: {
    getUploadResponse: CAKE_ORDER_DAILY_PRODCUTION_UPDATE.GET_UPLOAD_RESPONSE,
    importPackageResponse: CAKE_ORDER_DAILY_PRODCUTION_UPDATE.IMPORT_PACAKAGE_RESPONSE,
    statusResponse: CAKE_ORDER_DAILY_PRODCUTION_UPDATE.EXECUTION_STATUS_MOCK_RESPONSE,
    executionErrorResponse: CAKE_ORDER_DAILY_PRODCUTION_UPDATE.EXECUTION_ERROR_RESPONSE,
  },
  CAKE_ORDER_DAILY_PRODUCTION_PARAM: {
    dailyCakeProductionParam: {
      site: 'US',
      warehouseId: '1',
      departmentId: '460',
      date: '2024-06-12',
      backUpItemList: [
        {
          action: 'Confirm',
          itemNo: '4604',
          type: 'totalProdWhite',
          prodId: 'COUS-000731',
          produce: '1',
        },
      ],
      uniqueId: '20240612-US-1-460-bcodpu',
      itemListFlags: {
        isBackupItemList: true,
        isFreezerItemList: false,
        isCommunicationNeed: false,
      },
    },
  },
  FREEZER_ITEMLIST_INVALID_PARAMS: {
    site: 'US',
    warehouseId: '1',
    departmentId: '460',
    date: date,
    freezerItemList: [
      {
        prodId: undefined,
      },
    ],
    itemListFlags: {
      isFreezerItemList: true,
    },
    uniqueId: 'freezerItemList Unit Testing',
  },
  COMMUNICATION_NEED_ITEMLIST_PARAMS: {
    site: 'US',
    warehouseId: '1',
    departmentId: '460',
    date: date,
    communicationNeeds: [
      {
        produce: undefined,
      },
    ],
    itemListFlags: {
      isCommunicationNeed: true,
    },
    uniqueId: 'freezerItemList Unit Testing',
  },
  COSMOS_RESPONSE: {
    COMMUNICATION_NEED: {
      resources: [
        {
          dataAreaId: 'US',
          Site: '1',
          Warehouse: '460',
          TransDate: date,
          communicationNeeds: [
            {
              PullStatus: 'Confirm',
              ItemNo: '3',
              ItemScreenName: 'fillings',
              ItemDescription: 'fillings-BabyShower',
              Produce: 56,
            },
          ],
        },
      ],
    },
  },
};

export default ExpectedResponse;
