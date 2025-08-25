/**
 * Mock data file for StartOfDayCakeProduction methods.
 * @author Fathima S <c_fs@costco.com>
 */

const startOfDayCakeProductionMockResponse = {
  COMMON_RESPONSE_DATA: {
    GET_UPLOAD_RESPONSE: {
      value:
        '{"BlobId":"{529SDF38-DF8D-4200-BD1B-6C11CBCB988A}","BlobUrl":"https://wmfscmdtskrh6dh7.blob.core.windows.net/dmf/CakeOrdeImport?sv=2018-03-28&sr=b&sig=kf5nelhRiqH5UlqDpLfLfs3CXo3EvUJ%2F25zjTucWx4E%3D&st=2024-05-27T09%3A33%3A14Z&se=2024-05-27T10%3A08%3A14Z&sp=rw"}',
    },
    IMPORT_PACKAGE_RESPONSE: {
      value: 'CST_R62_SOD_CAKEORDER-2024-06-28T12:58:08-CB5C3C42573C49838AAE66DBE890058C',
    },
  },
  SOD_CAKE_PRODUCTION_PARAMS: {
    sodCakeProductionParam: {
      site: 'US',
      warehouseId: '460',
      departmentId: '62',
      date: '2024-06-28',
      freezerItemList: [
        {
          itemNo: '40706',
          minUnits: 5,
          produce: 10,
        },
      ],
      backUpItemList: [
        {
          totalProductionWhite: {
            itemNo: '1448382',
            total: 256,
          },
          totalProductionChoc: {
            itemNo: '1343114',
            total: 256,
          },
          ordersWhite: {
            itemNo: '39591',
            total: 256,
          },
          ordersChoc: {
            itemNo: '39595',
            total: 256,
          },
        },
      ],
      uniqueId: '20240628-US-460-62-cscp',
    },
  },
};

export default startOfDayCakeProductionMockResponse;
