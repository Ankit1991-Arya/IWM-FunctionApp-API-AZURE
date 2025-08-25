/**
 * Mock data file for approveSupplyPickList methods.
 * @author B Govinda Narendra <c_bnarendra@costco.com>
 */
const approveSupplyPickListMockResponse = {
  COMMON_RESPONSE_DATA: {
    GET_UPLOAD_RESPONSE: {
      value:
        '{"BlobId":"{FB7C76D5-3503-4A1E-9895-1265B3320077}","BlobUrl":"https://wmfscmdtskrh6dh7.blob.core.windows.net/dmf/AdhocproductionImport?sv=2018-03-28&sr=b&sig=M7d3V9rJ2pTyx%2BVq82V%2FwuPFd2wdjeCPUDKrcFNOcJY%3D&st=2024-02-27T09%3A29%3A06Z&se=2024-02-27T10%3A04%3A06Z&sp=rw"}',
    },
    IMPORT_PACKAGE_RESPONSE: {
      value: 'AdhocproductionImport-2024-02-27T01:34:58-3917BE5549914CFCB46CAD387AFBCFDD',
    },
  },
  APPROVE_SUPPLYPICKLIST_PARAMS: {
    requestParams: {
      uniqueId: '20240627-US-1-62-sdasp',
      site: 'US',
      warehouseId: '1',
      departmentId: '62',
      approverId: 'akkumalavenkataanilr',
      approverName: 'Anil',
      approvedDate: '2024-03-11',
      itemList: [
        {
          pluNo: 123,
          itemNo: '1234',
          pickedQty: 10,
        },
      ],
    },
  },
  APPROVE_SUPPLYPICKLIST_CONTEXT: {
    functionName: 'afnApprovePickListServiceDeli',
    options: {
      trigger: {
        queueName: 'testingqueue',
      },
    },
  },
};
export default approveSupplyPickListMockResponse;
