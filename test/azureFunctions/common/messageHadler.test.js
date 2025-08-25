/**
 * File for common message handling unit testing.
 * @author Aman Jain <c_amanjain@costco.com>
 */
import chai from 'chai';
import {describe, it} from 'mocha';
import nock from 'nock';
import testConfig from '../../config/testconfig.js';
import userFunctions from '../../../src/utils/userFunctions.js';
import handleQueueMessage from '../../../src/azureFunctions/common/messageHandler.js';
import dailyForecastMockResponse from '../../mockData/bakery/dailyForecastMockData.js';
import generateAccessToken from '../../../src/utils/generateAccessTokenD365.js';
import config from '../../../src/config/config.js';
import jest from 'jest-mock';
import {cosmosDBService} from '../../../src/cosmosDataManager/cosmosServices.js';
import MESSAGES from '../../../src/constants/messagesConstants.js';

const jestFn = jest.fn();
const originalUpdateExecutionId = cosmosDBService.updateExecutionId;
const accessToken = await generateAccessToken();
const expect = chai.expect;
const d365Config = config.D365_CONFIG;
const baseD365Url = d365Config.BASEURL;
const dmfClient = d365Config.DMF_CLIENT;
const notifyUrl = baseD365Url.concat(dmfClient.NOTIFY_URL);
const azureWriteUrl = baseD365Url.concat(dmfClient.AZURE_WRITE_URL);
const operationName = 'BakeryDailyForecastUnitTesting';
const dailyForecastMockCommonResponse = dailyForecastMockResponse.COMMON_RESPONSE_DATA;
const task = {
  data: dailyForecastMockResponse.DAILY_FORECAST_PARAMS.adjustDailyParams,
  accessToken: accessToken,
  operationName: operationName,
  executeFunctionName: 'processDailyForecastBakery',
};
testConfig.setTestConfigurationAllFalse();

describe('Common message handler function unit test case', function () {
  this.timeout(20000);

  before(function () {
    testConfig.setTestConfigurationAllFalse();
  });

  after(function () {
    testConfig.setTestConfigurationAllTrue();
    cosmosDBService.updateExecutionId = originalUpdateExecutionId;
  });

  describe('Message handler', () => {
    after(function () {
      nock.cleanAll();
    });
    function nockInitialization() {
      const azureUrl = userFunctions.splitUrl(azureWriteUrl, '.com');
      const importUrl = userFunctions.splitUrl(notifyUrl, '.com');
      const blobUrl = userFunctions.splitUrl(
        JSON.parse(dailyForecastMockCommonResponse.GET_UPLOAD_RESPONSE.value).BlobUrl,
        '.net',
      );

      nock(azureUrl.domain)
        .post(azureUrl.endPoint)
        .reply(200, dailyForecastMockCommonResponse.GET_UPLOAD_RESPONSE);
      nock(blobUrl.domain).put(blobUrl.endPoint).reply(201);
      nock(importUrl.domain)
        .post(importUrl.endPoint)
        .reply(200, dailyForecastMockCommonResponse.IMPORT_PACAKAGE_RESPONSE);

      cosmosDBService.updateExecutionId = jestFn;
      jestFn.mockReturnValue(200);
    }

    it('Should run handleQueueMessage function, executeService function and update cosmos after execution ', async () => {
      nockInitialization();
      const response = await handleQueueMessage(
        task,
        dailyForecastMockResponse.DAILY_FORECAST_CONTEXT,
      );
      expect(response).to.be.undefined;
    });

    it('Should throw error message when passing parameter are empty', async () => {
      await handleQueueMessage('', dailyForecastMockResponse.DAILY_FORECAST_CONTEXT).catch(
        errorResponse => {
          expect(errorResponse.message).to.equal(MESSAGES.COMMON.MESSAGE_NOT_FOUND_IN_QUEUE);
        },
      );
    });
  });
});
