/**
 * Mock data file for weeklyForecast methods.
 * @author Ankit Kumar <c_akumarm@costco.com>
 */

const WEEKLY_FORECASTING = {
  PERCENTAGE_WEEKLY_GET_UPLOAD_RESPONSE: {
    value:
      '{"BlobId":"{7884603E-42C2-4677-BABC-6567E4AF33F9}","BlobUrl":"https://wmfscmdtskrh6dh7.blob.core.windows.net/dmf/RollingAvgUpdatePer?sv=2018-03-28&sr=b&sig=Y%2B52i6JpRUhnDoRX20oNrL002Ql8Nz6IFBkfrWbyOJE%3D&st=2024-03-29T15%3A03%3A32Z&se=2024-03-29T15%3A38%3A32Z&sp=rw"}',
  },
  PERCENTAGE_WEEKLY_IMPORT_PACKAGE_RESPONSE: {
    value: 'RollingAvgUpdatePer-2024-03-29T09:47:55-F6DF6AA776CE4B8FAD3B2B22B8328790',
  },
};

const ExpectedWeeklyResponse = {
  PERCENTAGE_WEEKLY_RESPONSE: {
    percentageWeeklyGetUploadResponse: WEEKLY_FORECASTING.PERCENTAGE_WEEKLY_GET_UPLOAD_RESPONSE,
    percentageWeeklyImportPackageResponse:
      WEEKLY_FORECASTING.PERCENTAGE_WEEKLY_IMPORT_PACKAGE_RESPONSE,
  },
  WEEKLY_FORECASTING_PARAMS: {
    itemAdjustParam: {
      uniqueId: '20240710-20240714-US-1375-62-cwf',
      site: 'US',
      warehouseId: '1029',
      departmentId: '62',
      selectedItems: [
        {
          itemNo: '18610-D',
          itemDescription: 'TORTA SANDWICH ROLL 12/CT',
          sellingPrice: 10,
          averageUnits: 102,
          firstWeekUnit: 175,
          secondWeekUnit: 126,
          thirdWeekUnit: 77,
          fourthWeekUnit: 28,
          adjustmentPercentage: 75,
          finalPlanUnits: 102,
          finalPlanPrice: 1020,
        },
      ],
      totalAveragePrice: 3,
      totalAverageUnits: 3,
      totalFinalPlanPrice: 3,
      totalFinalPlanUnits: 3,
      totalFirstWeekPrice: 3,
      totalFirstWeekUnit: 3,
      totalFourthWeekPrice: 3,
      totalFourthWeekUnit: 3,
      totalSecondWeekPrice: 3,
      totalSecondWeekUnit: 3,
      totalThirdWeekPrice: 3,
      totalThirdWeekUnit: 3,
    },
  },
};

export default ExpectedWeeklyResponse;
