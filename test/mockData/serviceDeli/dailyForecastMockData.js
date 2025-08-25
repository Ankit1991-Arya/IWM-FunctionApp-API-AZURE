/**
 * Mock data file for dailyForecast methods.
 * @author Ankit Kumar <c_akumarm@costco.com>
 */
const dailyForecastMockResponse = {
  COMMON_RESPONSE_DATA: {
    GET_UPLOAD_RESPONSE: {
      value:
        '{"BlobId":"{6FF50CEF-9A7C-49DC-BC7E-845279196922}","BlobUrl":"https://wmfscmdtskrh6dh7.blob.core.windows.net/dmf/DailyForcastData?sv=2018-03-28&sr=b&sig=lH2p59Aij1CT8JVf1a9%2F3V%2Bmm2RzVZYz8CtFew18k5U%3D&st=2024-04-23T07%3A19%3A00Z&se=2024-04-23T07%3A54%3A00Z&sp=rw"}',
    },
    IMPORT_PACAKAGE_RESPONSE: {
      value: 'CST_R63_DailyForecast-2024-07-08T10:34:46-8429BF56D6B547339FF0EEAC96F2662B',
    },
  },

  DAILY_FORECAST_PARAMS: {
    dailyForecastSDParams: {
      site: 'US',

      warehouseId: '1375',

      departmentId: '63',

      masterPercentage: 3,

      mondayPercentage: 20,

      tuesdayPercentage: 360,

      wednesdayPercentage: 200,

      thursdayPercentage: 200,

      fridayPercentage: 200,

      saturdayPercentage: 160,

      sundayPercentage: 200,

      mondayAdjustment: 'True',

      tuesdayAdjustment: 'False',

      wednesdayAdjustment: 'False',

      thursdayAdjustment: 'False',

      fridayAdjustment: 'False',

      saturdayAdjustment: 'False',

      sundayAdjustment: 'False',

      isMondayAdjusted: 'False',

      isTuesdayAdjusted: 'False',

      isWednesdayAdjusted: 'False',

      isThursdayAdjusted: 'False',

      isFridayAdjusted: 'False',

      isSaturdayAdjusted: 'False',

      isSundayAdjusted: 'False',

      itemList: [
        {
          itemNo: '7010',

          itemDescription: '7010',

          pluNo: '710',

          shelfLife: '0',

          unitsPerHour: '10',

          qty: '582.608696',

          type: 'Food court',

          sellPrice: '100',

          incPercentage: 100,

          mondayAdjustment: 'True',

          mondayLbsPlan: '32',

          tuesdayAdjustment: 'False',

          tuesdayLbsPlan: '123',

          wednesdayAdjustment: 'False',

          wednesdayLbsPlan: '43',

          thursdayAdjustment: 'False',

          thursdayLbsPlan: '12',

          fridayAdjustment: 'False',

          fridayLbsPlan: '13',

          saturdayAdjustment: 'False',

          saturdayLbsPlan: '32',

          sundayAdjustment: 'False',

          sundayLbsPlan: '23',
        },
      ],
      uniqueId: '20240530-US-1375-63-sdcdf',
    },
  },
};
export default dailyForecastMockResponse;
