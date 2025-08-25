/** ********************************************************************************************************
 * File Name               :    updateDNDMockData.js
 * Description              :   This is mock data file for update DND methods
 * Modification Log         :   -
 * ----------------------------------------------------------------------------
 * Date (mm/dd/yyyy)        Author         Request No               Description
 * ----------------------------------------------------------------------------
 *  06/26/2024              Shishir Katiyar                        Created the Inital version
 *
 *******************************************************************************/

const UPDATE_DND = {
  GET_UPLOAD_RESPONSE: {
    value:
      '{"BlobId":"{A854C519-9F1B-483B-9452-33D649E1DE42}","BlobUrl":"https://wmfscmdtskrh6dh7.blob.core.windows.net/dmf/XmlImportDayofTheWeekTrans?sv=2018-04-28&sr=b&sig=h0vqkAaEABXUHiZOP%2Fne7yGtHs6EGo6HuaKCCl1b2GE%3D&st=2024-04-29T06%3A03%3A40Z&se=2024-03-15T06%3A38%3A40Z&sp=rw"}',
  },
  IMPORT_PACKAGE_RESPONSE: {
    value: 'DNDInventoryAdjustment-2024-06-25T19:32:21-6D1FC46A40044CCFA5FE9F8410B96D1F',
  },
};

const ExpectedResponse = {
  getUploadResponse: UPDATE_DND.GET_UPLOAD_RESPONSE,
  importPackageResponse: UPDATE_DND.IMPORT_PACKAGE_RESPONSE,
  UPDATE_DND_TASK: {
    queueName: 'bugfixqueue',
    data: {
      site: 'US',
      warehouseId: '460',
      departmentId: '62',
      itemList: [
        {
          journalId: 'DND',
          lineItemId: '10953',
          quantity: '99',
          uom: 'PCS',
          reasonCode: 'DND',
          inventoryStatus: 'Available',
          reason: 'Damaged Finished item',
          submittedBy: 'Jane Smith',
          submittedOn: '2024-06-11',
          approverId: 'vsubramanyam',
          approverStatus: 'APPROVE',
        },
      ],
      uniqueId: '20240605-US-460-62-DND',
    },
    accessToken:
      'eyJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiIsIng1dCI6Ik1HTHFqOThWTkxvWGFGZnBKQ0JwZ0I0SmFLcyIsImtpZCI6Ik1HTHFqOThWTkxvWGFGZnBKQ0JwZ0I0SmFLcyJ9.eyJhdWQiOiJodHRwczovL2l3bS1mc2NtLWFkdC5zYW5kYm94Lm9wZXJhdGlvbnMuZHluYW1pY3MuY29tLyIsImlzcyI6Imh0dHBzOi8vc3RzLndpbmRvd3MubmV0LzY4NTVhMWI0LTM4MTYtNDNkMi1iZjM1LTE3ODMxN2U3MmZiMC8iLCJpYXQiOjE3MTkzNDIwNzYsIm5iZiI6MTcxOTM0MjA3NiwiZXhwIjoxNzE5MzQ1OTc2LCJhaW8iOiJFMmRnWU1oTWZMbUR1OTc5K25jMVZibEZ6MnBDQVE9PSIsImFwcGlkIjoiNjI3M2YxNmYtY2FmMi00NGNmLWIzNjgtZGZlZjE4NjI4NjliIiwiYXBwaWRhY3IiOiIxIiwiaWRwIjoiaHR0cHM6Ly9zdHMud2luZG93cy5uZXQvNjg1NWExYjQtMzgxNi00M2QyLWJmMzUtMTc4MzE3ZTcyZmIwLyIsImlkdHlwIjoiYXBwIiwib2lkIjoiOGNkNmZkOTItODg2MC00ZjRmLWEwNzktMWVmNzc5ZGE3YzMwIiwicmgiOiIwLkFUZ0F0S0ZWYUJZNDBrT19OUmVERi1jdnNCVUFBQUFBQUFBQXdBQUFBQUFBQUFBNEFBQS4iLCJyb2xlcyI6WyJDb25uZWN0b3IuRnVsbEFjY2VzcyJdLCJzdWIiOiI4Y2Q2ZmQ5Mi04ODYwLTRmNGYtYTA3OS0xZWY3NzlkYTdjMzAiLCJ0aWQiOiI2ODU1YTFiNC0zODE2LTQzZDItYmYzNS0xNzgzMTdlNzJmYjAiLCJ1dGkiOiJvN1pIbEQzay1VaUhRTGl0ZjBpU0FBIiwidmVyIjoiMS4wIiwieG1zX2lkcmVsIjoiNyAyOCJ9.lFHCT866S9X6sH-TmdbpOE6f_M8Y9Sybc0eUaePAqKSw3tLWlbNqDBgCsuwVKgvOduN5EZaSui5wrj8en4sZcDvSeL_rKehnnt_17V3m5WBXMzPTSfRwsd4kZeVki3sw3XBBPak0mpFZU6Hfd99wGvyOxxPl99jjHR9A1Fv4Q67IAYoqMjKRcIr4ATh7_fvYOgAKwfU_06IaEXbAcezd5VZ7JVK_Re2fcJSqqCCip-kof5YfqUkAv17libxB8aVe-iWr00ETKnmS9oEMdVZa1yOqIKCiAJEm10Zf_aTHisOSD8vBlRkNCkf6buC-e3CVXUJP3cJxe2LvD19EY5TaBg',
    operationName: 'updateDandDItems',
    executeFunctionName: 'processdndItemStatusBakery',
  },
  UPDATE_DND_CONTEXT: {
    functionName: 'dndItemStatusBakery',
    options: {
      trigger: {
        queueName: 'bugfixqueue',
      },
    },
  },
  UPDATE_DND_COSMOSDATA: {
    resources: [
      {
        id: '20240417-US-460-62-DND',
        dataAreaId: 'US',
        Site: 'US',
        Warehouse: '460-62',
        isSynced: false,
        isUpdatedInMiddleware: true,
        isFailed: false,
        ExecutionStatus: 'InProgress',
        ItemList: [
          {
            dataAreaId: 'US',
            Day: 'Tuesday',
            ItemId: '10953',
            TransDate: '2024-06-25',
            Site: '460',
            Warehouse: '460-62',
            DNDQty: 51,
            Status: '',
            JournalNumber: '',
            ApproverId: '',
          },
        ],
      },
    ],
  },
};

export default ExpectedResponse;
