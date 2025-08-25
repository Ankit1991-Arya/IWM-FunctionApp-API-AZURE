/**
 * Mock data file for dailyForecast methods.
 * @author Aman Jain <c_amanjain@costco.com>
 */
const dailyForecastMockResponse = {
  COMMON_RESPONSE_DATA: {
    GET_UPLOAD_RESPONSE: {
      value:
        '{"BlobId":"{A854C519-9F1B-483B-9452-33D649E1DE42}","BlobUrl":"https://wmfscmdtskrh6dh7.blob.core.windows.net/dmf/CST_R62_DailyForecast?sv=2018-03-28&sr=b&sig=NdBdi1iNS6STmqUNCsKGN%2BTs1pOfsTeubeT809HG698%3D&st=2024-06-21T05%3A11%3A55Z&se=2024-06-21T05%3A46%3A55Z&sp=rw"}',
    },
    IMPORT_PACAKAGE_RESPONSE: {
      value: 'CST_R62_DailyForecast-2024-06-17T15:55:37-F726490A7DD64DE6872DDD203BDE3A72',
    },
  },
  DAILY_FORECAST_PARAMS: {
    adjustDailyParams: {
      uniqueId: '20240512-US-1080-62-cdf',
      site: 'US',
      warehouseId: '1080',
      departmentId: '62',
      totalUnitMonday: 396,
      totalPriceMonday: 3960,
      totalUnitTuesday: 396,
      totalPriceTuesday: 3960,
      totalUnitWednesday: 414,
      totalPriceWednesday: 4140,
      totalUnitThursday: 486,
      totalPriceThursday: 4860,
      totalUnitsFriday: 504,
      totalPriceFriday: 5040,
      totalUnitsSaturday: 468,
      totalPriceSaturday: 4680,
      totalUnitsSunday: 486,
      totalPriceSunday: 4860,
      totalUnits: 3402,
      totalPrice: 34020,
      isMonAdjusted: 'True',
      mondayPercentage: 10,
      isTueAdjusted: 'True',
      tuesdayPercentage: 30,
      isWedAdjusted: 'False',
      wednesdayPercentage: 0,
      isThuAdjusted: 'False',
      thursdayPercentage: 5,
      isFriAdjusted: 'False',
      fridayPercentage: 20,
      isSatAdjusted: 'False',
      saturdayPercentage: 50,
      isSunAdjusted: 'False',
      sundayPercentage: 0,
      itemList: [
        {
          itemNo: '1001',
          itemDescription: 'Testing',
          minimumUnits: '-5',
          sellingPrice: '10',
          monday: '24',
          tuesday: '22',
          wednesday: '23',
          thursday: '33',
          friday: '34',
          saturday: '26',
          sunday: '27',
          totalUnits: '189',
          totalPrice: '1890',
          isMonAdjusted: 'False',
          isTueAdjusted: 'False',
          isWedAdjusted: 'False',
          isThuAdjusted: 'False',
          isFriAdjusted: 'False',
          isSatAdjusted: 'False',
          isSunAdjusted: 'False',
        },
      ],
    },
  },
  DAILY_FORECAST_CONTEXT: {
    functionName: 'dailyForecastBakery',
    options: {
      trigger: {
        queueName: 'testingqueue',
      },
    },
  },
};
export default dailyForecastMockResponse;
