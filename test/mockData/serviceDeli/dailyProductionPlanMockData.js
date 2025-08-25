/**
 * Mock data file for dailyProductionPlan methods.
 * @author B Govinda Narendra <c_bnarendra@costco.com>
 */
const dailyProductionPlanMockResponse = {
  COMMON_RESPONSE_DATA: {
    GET_UPLOAD_RESPONSE: {
      value:
        '{"BlobId":"{FB7C76D5-3503-4A1E-9895-1265B3320077}","BlobUrl":"https://wmfscmdtskrh6dh7.blob.core.windows.net/dmf/AdhocproductionImport?sv=2018-03-28&sr=b&sig=M7d3V9rJ2pTyx%2BVq82V%2FwuPFd2wdjeCPUDKrcFNOcJY%3D&st=2024-02-27T09%3A29%3A06Z&se=2024-02-27T10%3A04%3A06Z&sp=rw"}',
    },
    IMPORT_PACKAGE_RESPONSE: {
      value: 'AdhocproductionImport-2024-02-27T01:34:58-3917BE5549914CFCB46CAD387AFBCFDD',
    },
  },
  DAILY_PRODUCTION_PLAN_PARAMS: {
    data: {
      uniqueId: '20240708-US-460-63-udp',
      site: 'US',
      warehouseId: '460',
      departmentId: '63',
      date: '2024-07-08',
      type: 'Step-1',
      itemList: [
        {
          itemNo: '7000',
          prodId: 'US-040804',
          actualQty: '45',
          status: 'Confirm',
        },
      ],
    },
  },
  DAILY_PRODUCTION_PLAN_CONTEXT: {
    functionName: 'afnDailyProductionPlanServiceDeli',
    options: {
      trigger: {
        queueName: 'testingqueue',
      },
    },
  },
};
export default dailyProductionPlanMockResponse;
