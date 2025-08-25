/**
 * Mock data file for approvePickList methods.
 * @author Fathima S <c_fs@costco.com>
 */
const approvePickListFoodCourtMockResponse = {
  COMMON_RESPONSE_DATA: {
    GET_UPLOAD_RESPONSE: {
      value:
        '{"BlobId":"{529EDF38-DF8D-4200-BD1B-6C11CBCB988A}","BlobUrl":"https://wmfscmdtskrh6dh7.blob.core.windows.net/dmf/FCAdhocSupplyPicklist?sv=2018-03-28&sr=b&sig=INa%2FElPAI77TZ4I3U63opoStz54zPPjsp4EqeKoGp%2Bk%3D&st=2024-03-22T15%3A52%3A50Z&se=2024-03-22T16%3A27%3A50Z&sp=rw"}',
    },
    IMPORT_PACKAGE_RESPONSE: {
      value: 'FCAdhocSupplyPicklist-2024-06-10T02:50:05-96DDE217C804420AB7844204D44A913F',
    },
  },
  APPROVE_PICKLIST_PARAMS: {
    approvePickListParam: {
      site: 'US',
      warehouseId: '460',
      departmentId: '88',
      approverName: 'Nibedita',
      approverId: 'nibedite@1111',
      approvedDate: '2024-06-10',
      itemList: [
        {
          itemNo: '29414',
          fcst: 20,
          buy: 100,
        },
        {
          itemNo: '29415',
          fcst: 31,
          buy: 101,
        },
      ],
      uniqueId: '20240610-US-460-88-fcpli',
    },
  },
  APPROVE_PICKLIST_CONTEXT: {
    functionName: 'approvePickListFoodCourt',
    options: {
      trigger: {
        queueName: 'approvepicklistqueue',
      },
    },
  },
};

export default approvePickListFoodCourtMockResponse;
