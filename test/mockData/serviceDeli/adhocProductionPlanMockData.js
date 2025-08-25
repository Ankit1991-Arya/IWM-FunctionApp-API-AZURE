/**
 * Mock data file for adhocProductionPlan methods.
 * @author Ankit Kumar <c_akumarm@costco.com>
 */
const adhocProductionPlanMockResponse = {
  COMMON_RESPONSE_DATA: {
    GET_UPLOAD_RESPONSE: {
      value:
        '{"BlobId":"{A854C519-9F1B-483B-9452-33D649E1DE42}","BlobUrl":"https://wmfscmdtskrh6dh7.blob.core.windows.net/dmf/ServiceDeliAdHocProd?sv=2018-03-28&sr=b&sig=e1H5J3an6cI%2BXvGHQPezY49coaNtyMCeZE4Kn3feka8%3D&st=2024-04-25T02%3A18%3A02Z&se=2024-04-25T02%3A53%3A02Z&sp=rw"}',
    },
    IMPORT_PACKAGE_RESPONSE: {
      value: 'ServiceDeliAdHocProd-2024-04-24T19:23:02-2C01907AF3F9439C8BB13B3927F2408F',
    },
  },
  ADHOC_PRODUCTION_PLAN_PARAMS: {
    adhocProductionPlan: {
      site: 'US',
      warehouseId: '1060',
      departmentId: '62',
      approverStatus: 'Confirm',
      dndQty: 12,
      fgQty: 11,
      projectedQty: 10,
      reasonCode: 'D11',
      date: '2024-05-31',
      wipQty: 10,
      approverId: 'testing',
      itemList: [
        {
          itemNo: '10067',
          producedQty: 60,
        },
      ],
      uniqueId: '20240717-US-1080-63-sdahpp',
    },
  },
};
export default adhocProductionPlanMockResponse;
