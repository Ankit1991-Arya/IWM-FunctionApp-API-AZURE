/**
 * Mock data file for dailyProductionPlan methods.
 * @author Aman Bhardwaj <c_amanbhardwaj@costco.com>
 */

const UPDATE_DAILY_PRODUCTION = {
  TRANS_DAILY_GET_UPLOAD_RESPONSE: {
    value:
      '{"BlobId":"{64F187B9-9300-4B0D-887E-854B1E56012A}","BlobUrl":"https://iwmdev8c89f9810ea8d446b.blob.core.windows.net/dmf/DailyProductionImport?sv=2018-03-28&sr=b&sig=hOu0EBWUk0lFa0yXV22o5So77qeNlkuyICVnwVft4%2Bc%3D&st=2024-02-01T12%3A33%3A51Z&se=2024-02-01T13%3A08%3A51Z&sp=rw"}',
  },
  TRANS_DAILY_IMPORT_PACAKAGE_RESPONSE: {
    value: 'DailyProductionImport-2024-02-01T12:40:30-517F06B89B6D4B8FB74D3C8A24DB65B3',
  },
  TRANS_DAILY_EXECUTION_STATUS_MOCK_RESPONSE: {
    value: 'Succeeded',
  },
  TRANS_DAILY_EXECUTION_ERROR_RESPONSE: {
    value:
      '[{"RecordId":"5001 9 9-62","Field":"","ErrorMessage":"\n Cannot edit a record in Day of Week Trans Entity (CST_DayofWeekTransEntity).\nThe record has never been selected.\r\n"}]',
  },
};

const ExpectedResponse = {
  TRANS_DAILY_RESPONSE: {
    transDailyGetUploadResponse: UPDATE_DAILY_PRODUCTION.TRANS_DAILY_GET_UPLOAD_RESPONSE,
    transDailyImportPackageResponse: UPDATE_DAILY_PRODUCTION.TRANS_DAILY_IMPORT_PACAKAGE_RESPONSE,
    transDailyStatusResponse: UPDATE_DAILY_PRODUCTION.TRANS_DAILY_EXECUTION_STATUS_MOCK_RESPONSE,
    transDailyExecutionErrorResponse: UPDATE_DAILY_PRODUCTION.TRANS_DAILY_EXECUTION_ERROR_RESPONSE,
  },
  DAILY_PRODUCTION_PLAN_PARAMS: {
    dailyProductionPlanParams: {
      site: 'US',
      warehouseId: '1080',
      departmentId: '62',
      itemNo: 'US-000606',
      itemDetails: {Pull1Status: 'Confirm', Pull1Qty: 5},
      uniqueId: '20240606-US-1080-62-cdp',
    },
  },
};

export default ExpectedResponse;
