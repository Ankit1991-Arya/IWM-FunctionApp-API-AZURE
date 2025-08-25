/**
 * Mock data file for startOfDayProductionPlan methods.
 * @author Aman Bhardwaj <c_amanbhardwaj@costco.com>
 */

const UPDATE_SOD = {
  TRANS_UPLOAD_RESPONSE: {
    value:
      '{"BlobId":"{A854C519-9F1B-483B-9452-33D649E1DE42}","BlobUrl":"https://wmfscmdtskrh6dh7.blob.core.windows.net/dmf/StartofDayUpdate?sv=2018-03-28&sr=b&sig=iIdJx3cVt%2F9CH8Uu9tNRat7mbfn0TejKmBHQUkAMxTA%3D&st=2024-04-18T06%3A16%3A09Z&se=2024-04-18T06%3A51%3A09Z&sp=rw"}',
  },
  TRANS_IMPORT_PACAKAGE_RESPONSE: {
    value: 'StartofDayUpdate-2024-04-18T02:07:32-7D0E1098504C4233936B16FEA5302B54',
  },

  TRANS_EXECUTION_STATUS_MOCK_RESPONSE: {
    value: 'TRANSUTC',
  },

  SOD_UPDATE_EXECUTION_ERROR_RESPONSE: {
    value:
      '[{"RecordId":"03/25/2024 00:00:00 1 1-63 6000 Step-1 Monday","Field":"","ErrorMessage":"\n Cannot edit a record in Service Deli Start of Day Entity (CST_StartOfDayServiceDeliEntity).The record has never been selected.\r\n"}]',
  },
};

const ExpectedResponse = {
  UPDATE_SOD_RESPONSE: {
    transUploadResponse: UPDATE_SOD.TRANS_UPLOAD_RESPONSE,
    transImportPackageResponse: UPDATE_SOD.TRANS_IMPORT_PACAKAGE_RESPONSE,
    transStatusResponse: UPDATE_SOD.TRANS_EXECUTION_STATUS_MOCK_RESPONSE,
    transExecutionErrorResponse: UPDATE_SOD.SOD_UPDATE_EXECUTION_ERROR_RESPONSE,
  },
  SOD_PARAMS: {
    sodParam: {
      date: '2024-03-26',
      site: 'US',
      warehouseId: '460',
      itemList: [
        {
          itemNo: '6000',
          todayProduction: 60,
        },
      ],
      type: 'Step 1',
      departmentId: '63',
      day: 'Tuesday',
      uniqueId: '20240617-US-460-63-Step 1-updateSDP',
    },
  },
  FETCH_DOCUMENT_MOCK_DATA: {
    resources: [
      {
        isFailed: true,
        isSynced: false,
        isUpdatedInMiddleware: true,
        itemList: [
          {
            ItemId: '6000',
            TodayProduction: 989,
          },
        ],
        dataAreaId: 'US',
        Warehouse: '1-63',
        Site: '1',
        TransDate: '2024-03-27',
        Step: 'Step-1',
        Day: 'Monday',
      },
    ],
  },
  FAILED_ITEMS_MOCK_DATA: {
    executionId: 'StartofDayUpdate-2024-04-18T02:07:32-7D0E1098504C4233936B16FEA5302B54',
    executionStatus: 'Failed',
    errorList: [
      {
        RecordId: '03/25/2024 00:00:00 1 1-63 6000 Step-1 Monday',
        Field: '',
        ErrorMessage:
          ' Cannot edit a record in Service Deli Start of Day Entity (CST_StartOfDayServiceDeliEntity).The record has never been selected.',
        ItemId: '6000',
        RMItemID: '00:00:00',
      },
    ],
    status: 'OK',
  },
};

export default ExpectedResponse;
