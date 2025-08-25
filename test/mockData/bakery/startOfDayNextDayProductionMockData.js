/**
 * Mock data file for startOfDayNextDayProduction methods.
 * @author B Govinda Narendra <c_bnarendra@costco.com>
 */
const startOfDayNextDayProductionMockResponse = {
  COMMON_RESPONSE_DATA: {
    GET_UPLOAD_RESPONSE: {
      value:
        '{"BlobId":"{79499D46-84EF-4071-A40E-A5C750CD60DE}","BlobUrl":"https://iwmdev3715a4a209e3d82f5.blob.core.windows.net/dmf/UpdateOrderforNextDayNeed?sv=2018-03-28&sr=b&sig=qWRrausZxzq2jI%2BV7IGgVN5Fn5uAUnfwLyymXI4flY4%3D&st=2024-03-07T08%3A52%3A53Z&se=2024-03-07T09%3A27%3A53Z&sp=rw"}',
    },
    IMPORT_PACAKAGE_RESPONSE: {
      value: 'UpdateOrderforNextDayNeed-2024-03-07T01:05:54-4763A123CB7D4C5B8063B6D09198FE4F',
    },
  },
  STARTOFDAY_NEXTDAYPRODUCTION_PARAMS: {
    startOfDayNextDayProductionParamas: {
      uniqueId: '20240606-US-1-62-bsodndp',
      site: 'US',
      warehouseId: '1',
      departmentId: '62',
      date: '2024-06-05',
      nextDayProdItemList: [
        {
          itemNo: '12345',
          minUnits: 2,
          need: 12,
        },
      ],
    },
  },
  STARTOFDAY_NEXTDAYPRODUCTION_CONTEXT: {
    functionName: 'afnStartOfTheDayNextDayProductionBakery',
    options: {
      trigger: {
        queueName: 'testingqueue',
      },
    },
  },
};
export default startOfDayNextDayProductionMockResponse;
