/**
 * Mock data file for dailyForecast methods.
 * @author B Govinda Narendra <c_bnarendra@costco.com>
 */
const adhocProductionPlanMockResponse = {
  COMMON_RESPONSE_DATA: {
    GET_UPLOAD_RESPONSE: {
      value:
        '{"BlobId":"{FB7C76D5-3503-4A1E-9895-1265B3320077}","BlobUrl":"https://wmfscmdtskrh6dh7.blob.core.windows.net/dmf/AdhocproductionImport?sv=2018-03-28&sr=b&sig=M7d3V9rJ2pTyx%2BVq82V%2FwuPFd2wdjeCPUDKrcFNOcJY%3D&st=2024-02-27T09%3A29%3A06Z&se=2024-02-27T10%3A04%3A06Z&sp=rw"}',
    },
    IMPORT_PACKAGE_RESPONSE: {
      value: 'AdhocproductionImport-2024-02-27T01:34:58-3917BE5549914CFCB46CAD387AFBCFDD',
    },
  },
  ADHOC_PRODUCTIONPLAN_PARAMS: {
    inputParams: {
      site: 'US',
      warehouseId: '1',
      departmentId: '62',
      itemList: [
        {
          itemNo: '3163',
          produce: '21',
          approverId: 'skatiyar',
          approverStatus: 'Confirm',
        },
      ],
      uniqueId: 'US-1-62-ahpp',
    },
    data: {
      DataAreaId: 'US',
      Site: '1',
      Warehouse: '1-62',
      ItemId: '3163',
      ItemDescription: 'PEANUT BUTTER COOKIES-12 COUNT',
      ReasonCode: 'D10 - IWM Destroy - Donation of Finished Items',
      FGQty: '0',
      DnDQty: '0',
      WIPQty: '0',
      ProducedQty: '21',
      TransDate: '2024-06-26',
      ProjectedQty: '0',
      Status: 'Confirm',
      d365Status: '',
      failureReason: '',
    },
  },
  ADHOC_PRODUCTIONPLAN_COMPLETE_PARAMS: {
    inputParams: {
      site: 'US',
      warehouseId: '1',
      departmentId: '62',
      itemList: [
        {
          itemNo: '3146',
          produce: '35',
          approverId: 'skatiyar',
          approverStatus: 'Complete',
        },
      ],
      uniqueId: 'US-1-62-ahpp',
    },
    data: {
      DataAreaId: 'US',
      Site: '1',
      Warehouse: '1-62',
      TransDate: '2024-07-02',
      ItemId: '3146',
      Status: 'Complete',
    },
  },
  ADHOC_PRODUCTIONPLAN_CONTEXT: {
    functionName: 'afnUpdateAdhocProductionPlanBakery',
    options: {
      trigger: {
        queueName: 'testingqueue',
      },
    },
  },
};
export default adhocProductionPlanMockResponse;
