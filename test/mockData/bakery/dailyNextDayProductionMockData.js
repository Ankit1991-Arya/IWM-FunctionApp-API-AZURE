/**
 * Mock data file for dailyNextDayProduction methods.
 * @author Ankit Kumar <c_akumarm@costco.com>
 */
const dailyNextDayProductionMockResponse = {
  COMMON_RESPONSE_DATA: {
    GET_UPLOAD_RESPONSE: {
      value:
        '{"BlobId":"{D1BDD343-198C-4231-ACA2-CA839BF165B2}","BlobUrl":"https://iwmdev3715a4a209e3d82f5.blob.core.windows.net/dmf/DailyProductionUpdate?sv=2018-03-28&sr=b&sig=zw6FoaK0429zoQB483C9uW0WF%2BZh36TUV38khB4WxTc%3D&st=2024-03-11T13%3A40%3A29Z&se=2024-03-11T14%3A15%3A29Z&sp=rw"}',
    },
    IMPORT_PACKAGE_RESPONSE: {
      value: 'DailyProductionUpdate-2024-03-11T06:46:26-FB1996E5AC3B478E8CC40BF9C1574DB3',
    },
  },
  DAILY_NEXT_DAY_PRODUCTION_PARAMS: {
    dailyNextDayProductionParams: {
      site: 'US',
      warehouseId: '1068',
      departmentId: '62',
      date: '2024-06-24',
      itemList: [
        {
          itemNo: '1394091',
          need: 20,
        },
      ],
      uniqueId: '20240710-US-1080-62-cnp',
    },
  },
};
export default dailyNextDayProductionMockResponse;
