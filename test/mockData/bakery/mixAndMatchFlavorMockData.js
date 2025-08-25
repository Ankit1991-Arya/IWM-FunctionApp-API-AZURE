/**
 * Mock data file for MixAndMatchFlavor methods.
 * @author Fathima S <c_fs@costco.com>
 */

const mixAndMatchMockResponse = {
  COMMON_RESPONSE_DATA: {
    GET_UPLOAD_RESPONSE: {
      value:
        '{"BlobId":"{529EDF38-DF8D-4200-BD1B-6C11CBCB988A}","BlobUrl":"https://wmfscmdtskrh6dh7.blob.core.windows.net/dmf/MixandMatch1?sv=2018-03-28&sr=b&sig=JmN6HfDupBmt9qdBYJd3JVUAn%2F%2FxPAQSJapLvZ2SZWQ%3D&st=2024-03-29T06%3A54%3A06Z&se=2024-03-29T07%3A29%3A06Z&sp=rw"}',
    },
    IMPORT_PACKAGE_RESPONSE: {
      value: 'MixandMatchFlavor-2024-03-29T00:36:44-723815931FF7414A831917A28BCE74DE',
    },
  },
  MIX_AND_MATCH_PARAMS: {
    mixAndMatchParams: {
      uniqueId: '20240520-US-1080-62-mmf',
      site: 'US',
      warehouseId: '1080',
      departmentId: '62',
      date: '2024-05-19',
      itemList: [
        {
          itemId: '8005',
          flavorList: [
            {
              flavorItemID: '108',
              lineItemId: '1',
              flavorPer: 40,
            },
            {
              flavorItemID: '811',
              lineItemId: '2',
              flavorPer: 30,
            },
            {
              flavorItemID: '812',
              lineItemId: '3',
              flavorPer: 20,
            },
            {
              flavorItemID: '814',
              lineItemId: '4',
              flavorPer: 10,
            },
          ],
        },
      ],
    },
  },
};

export default mixAndMatchMockResponse;
