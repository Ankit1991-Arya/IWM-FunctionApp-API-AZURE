/**
 * Mock data file for confirmStartOfDayProduction methods.
 * @author Shishir Katiyar <c_skatiyar@costco.com>
 */
const CONFIRM_SOD = {
  GET_UPLOAD_RESPONSE: {
    value:
      '{"BlobId":"{A854C519-9F1B-483B-9452-33D649E1DE42}","BlobUrl":"https://wmfscmdtskrh6dh7.blob.core.windows.net/dmf/%20CST_R88_StartofDay?sv=2018-03-28&sr=b&sig=3PRyvCpLtNEyH%2BeuEq9KLtOAkNVgWVlrk2fVdnGBcCA%3D&st=2024-06-26T06%3A29%3A33Z&se=2024-06-26T07%3A04%3A33Z&sp=rw"}',
  },
  IMPORT_PACKAGE_RESPONSE: {
    value: 'CST_R88_StartofDay-2024-06-26T06:36:43-FC0005204D6F411FAE2C39AD0F7B7D1A',
  },
};

const ExpectedResponse = {
  getUploadResponse: CONFIRM_SOD.GET_UPLOAD_RESPONSE,
  importPackageResponse: CONFIRM_SOD.IMPORT_PACKAGE_RESPONSE,
  CONFIRM_SOD_TASK: {
    queueName: 'shishirtestqueuedonotuse',
    data: {
      site: 'US',
      warehouseId: '1',
      departmentId: '62',
      day: 'Wednesday',
      date: '2024-04-03',
      type: 'Bake',
      itemList: [
        {
          itemNo: '50006',
          mixAndMatch: 'No',
          minUnits: 111,
          produceQty: 222,
          projectedQty: 1500,
          flavorList: [],
        },
        {
          itemNo: '1474179_1',
          mixAndMatch: 'Yes',
          minUnits: 6000,
          produceQty: 1700,
          projectedQty: 225,
          flavorList: [
            {
              flavorNo: '60703',
              minUnits: 1100,
              produceQty: 6000,
            },
          ],
        },
      ],
      uniqueId: '20240704-US-1-62-sod-Bake',
    },
    accessToken:
      'eyJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiIsIng1dCI6Ik1HTHFqOThWTkxvWGFGZnBKQ0JwZ0I0SmFLcyIsImtpZCI6Ik1HTHFqOThWTkxvWGFGZnBKQ0JwZ0I0SmFLcyJ9.eyJhdWQiOiJodHRwczovL2l3bS1mc2NtLWFkdC5zYW5kYm94Lm9wZXJhdGlvbnMuZHluYW1pY3MuY29tLyIsImlzcyI6Imh0dHBzOi8vc3RzLndpbmRvd3MubmV0LzY4NTVhMWI0LTM4MTYtNDNkMi1iZjM1LTE3ODMxN2U3MmZiMC8iLCJpYXQiOjE3MjAxNjQ3NjEsIm5iZiI6MTcyMDE2NDc2MSwiZXhwIjoxNzIwMTY4NjYxLCJhaW8iOiJFMmRnWUZnYXRUUkxxZVp6VGtWMTd2TFRCUjhlQUFBPSIsImFwcGlkIjoiNjI3M2YxNmYtY2FmMi00NGNmLWIzNjgtZGZlZjE4NjI4NjliIiwiYXBwaWRhY3IiOiIxIiwiaWRwIjoiaHR0cHM6Ly9zdHMud2luZG93cy5uZXQvNjg1NWExYjQtMzgxNi00M2QyLWJmMzUtMTc4MzE3ZTcyZmIwLyIsImlkdHlwIjoiYXBwIiwib2lkIjoiOGNkNmZkOTItODg2MC00ZjRmLWEwNzktMWVmNzc5ZGE3YzMwIiwicmgiOiIwLkFUZ0F0S0ZWYUJZNDBrT19OUmVERi1jdnNCVUFBQUFBQUFBQXdBQUFBQUFBQUFBNEFBQS4iLCJyb2xlcyI6WyJDb25uZWN0b3IuRnVsbEFjY2VzcyJdLCJzdWIiOiI4Y2Q2ZmQ5Mi04ODYwLTRmNGYtYTA3OS0xZWY3NzlkYTdjMzAiLCJ0aWQiOiI2ODU1YTFiNC0zODE2LTQzZDItYmYzNS0xNzgzMTdlNzJmYjAiLCJ1dGkiOiI1LTc0MzNPYVZVcU9LNkExelpvNUFBIiwidmVyIjoiMS4wIiwieG1zX2lkcmVsIjoiNyA2In0.PC1V3_ayUl1CEJHZoGA-yDKgX2uCUf_cQGXK9zb9QfuVRKwFfxepSAN2HJ8gb3tO12jvPlOdlUY2fxeauPFOHdJGH8ALk_ei6zwgbpxfHCJVywaexDPZh1-3qRcci1WkJmQeoHR6MEnqkBh0MQYbgMghA440cZevfJWIVBPKd4u1kCB-q3gIS_I8A9X5efu0zb2vaCnIJpRB7wANSp8lZO9a58-v9-nym7SHeEoZ-1c6RBRx21Jgj3zOsfFmN20mahueVBSzE8DsU4OTiMEWhOvE2czEelqywqHkHvtVh_cpZwkao4r8BvUuiJGgKu31U5C8c3Xw40fKfKLsxd14PQ',
    operationName: 'updateStartOfDay',
    executeFunctionName: 'processConfirmSODProductionBakery',
  },
  CONFIRM_SOD_DATA: {
    site: 'US',
    warehouseId: '1',
    departmentId: '62',
    day: 'Wednesday',
    date: '2024-04-03',
    type: 'Bake',
    itemList: [
      {
        itemNo: '50006',
        mixAndMatch: 'No',
        minUnits: 111,
        produceQty: 222,
        projectedQty: 1500,
        flavorList: [],
      },
      {
        itemNo: '1474179_1',
        mixAndMatch: 'Yes',
        minUnits: 6000,
        produceQty: 1700,
        projectedQty: 225,
        flavorList: [
          {
            flavorNo: '60703',
            minUnits: 1100,
            produceQty: 6000,
          },
        ],
      },
    ],
    uniqueId: '20240704-US-1-62-sod-Bake',
  },
  CONFIRM_SOD_CONTEXT: {
    functionName: 'confirmSODProductionBakery',
    options: {
      trigger: {
        queueName: 'bugfixqueue',
      },
    },
  },
};

export default ExpectedResponse;
