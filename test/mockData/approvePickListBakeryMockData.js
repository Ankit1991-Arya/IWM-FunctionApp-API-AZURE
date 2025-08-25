/** ********************************************************************************************************
 * File Name               :    approvePickListBakeryMockData.js
 * Description              :   This is mock data file for approve pick list methods
 * Modification Log         :   -
 * ----------------------------------------------------------------------------
 * Date (mm/dd/yyyy)        Author         Request No               Description
 * ----------------------------------------------------------------------------
 *  06/06/2024              Shishir Katiyar                        Created the Inital version
 *
 *******************************************************************************/

const APPROVE_PICKLIST = {
  GET_UPLOAD_RESPONSE: {
    value:
      '{"BlobId":"{A854C519-9F1B-483B-9452-33D649E1DE42}","BlobUrl":"https://wmfscmdtskrh6dh7.blob.core.windows.net/dmf/XmlImportDayofTheWeekTrans?sv=2018-04-28&sr=b&sig=h0vqkAaEABXUHiZOP%2Fne7yGtHs6EGo6HuaKCCl1b2GE%3D&st=2024-04-29T06%3A03%3A40Z&se=2024-03-15T06%3A38%3A40Z&sp=rw"}',
  },
  IMPORT_PACKAGE_RESPONSE: {
    value: 'AdhocSupplyPickList-2024-06-20T05:09:27-CB134FD224394AAC8B39DDA84CD705EE',
  },
};

const ExpectedResponse = {
  getUploadResponse: APPROVE_PICKLIST.GET_UPLOAD_RESPONSE,
  importPackageResponse: APPROVE_PICKLIST.IMPORT_PACKAGE_RESPONSE,
  APPROVE_PICKLIST_TASK: {
    queueName: 'bugfixqueue',
    data: {
      site: 'US',
      warehouseId: '1',
      departmentId: '62',
      approverId: 'cjayapal',
      approverNam: 'Chandrasekar',
      approvedDate: '2024-05-06',
      itemList: [
        {
          itemNo: '12345',
          pickedQty: 1,
        },
      ],
      uniqueId: '20240605-US-1-62-asp',
    },
    accessToken:
      'eyJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiIsIng1dCI6InE3UDFOdnh1R1F3RE4yVGFpTW92alo4YVp3cyIsImtpZCI6InE3UDFOdnh1R1F3RE4yVGFpTW92alo4YVp3cyJ9.eyJhdWQiOiJodHRwczovL2l3bS1mc2NtLWFkdC5zYW5kYm94Lm9wZXJhdGlvbnMuZHluYW1pY3MuY29tLyIsImlzcyI6Imh0dHBzOi8vc3RzLndpbmRvd3MubmV0LzY4NTVhMWI0LTM4MTYtNDNkMi1iZjM1LTE3ODMxN2U3MmZiMC8iLCJpYXQiOjE3MTg4NTg5ODcsIm5iZiI6MTcxODg1ODk4NywiZXhwIjoxNzE4ODYyODg3LCJhaW8iOiJFMmRnWUxBVjdUVmpDTE9wYlhYTlVtU3EyMjBNQUE9PSIsImFwcGlkIjoiNjI3M2YxNmYtY2FmMi00NGNmLWIzNjgtZGZlZjE4NjI4NjliIiwiYXBwaWRhY3IiOiIxIiwiaWRwIjoiaHR0cHM6Ly9zdHMud2luZG93cy5uZXQvNjg1NWExYjQtMzgxNi00M2QyLWJmMzUtMTc4MzE3ZTcyZmIwLyIsImlkdHlwIjoiYXBwIiwib2lkIjoiOGNkNmZkOTItODg2MC00ZjRmLWEwNzktMWVmNzc5ZGE3YzMwIiwicmgiOiIwLkFUZ0F0S0ZWYUJZNDBrT19OUmVERi1jdnNCVUFBQUFBQUFBQXdBQUFBQUFBQUFBNEFBQS4iLCJyb2xlcyI6WyJDb25uZWN0b3IuRnVsbEFjY2VzcyJdLCJzdWIiOiI4Y2Q2ZmQ5Mi04ODYwLTRmNGYtYTA3OS0xZWY3NzlkYTdjMzAiLCJ0aWQiOiI2ODU1YTFiNC0zODE2LTQzZDItYmYzNS0xNzgzMTdlNzJmYjAiLCJ1dGkiOiJDX0hRd1Z6ZUZFS0laeG1hMm5nUUFBIiwidmVyIjoiMS4wIiwieG1zX2lkcmVsIjoiMjQgNyJ9.QWJiTHtflALhwV27P-B-esNvrMsVNyApX8t0d40dIQoIG3KO3doNT0X9Kc5dnOsV93M5vJi9ZaBO_ZA2c69QYkwDZ-CKCYeJGjaHhJ_LYz17WbInjA9ADAS-vVkdkjiaHILqz3ubO2_9kdkAVqwFcgwRDt8JWMgZJUxPlkuQP1H-c6n6zaNzfYKkvOZyi4uAsBSlyUvUY-SwHROZGoOqG2W2xr4HaoybZ2HudCdNn_wxOijftDkmVBUiQ5XweRghb7LvbwQE1AZG4gd4WxaqrFT1Fr2BC7m_zOgEGfs7zg5-TD22XTHbJIM18j4LChCM1bWeLouVZftlLsmHVFaDMQ',
    operationName: ' approvePickList(approvedPickList :$approvedPickList) ',
    executeFunctionName: 'processApprovePickListBakery',
  },
  APPROVE_PICKLIST_CONTEXT: {
    functionName: 'approvePickListBakery',
    options: {
      trigger: {
        queueName: 'bugfixqueue',
      },
    },
  },
};

export default ExpectedResponse;
