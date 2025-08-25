/**
 * This is the file for daily forecast to process the request in DMF calls and fetch execution ID.
 * @author Ankit Kumar <c_akumarm@costco.com>
 */
import chai from 'chai';
import {describe, it} from 'mocha';
import nock from 'nock';
import userFunctions from '../../../../src/utils/userFunctions.js';
import dailyForecastMockResponse from '../../../mockData/serviceDeli/dailyForecastMockData.js';
import testConfig from '../../../config/testconfig.js';
import config from '../../../../src/config/config.js';
import generateAccessToken from '../../../../src/utils/generateAccessTokenD365.js';
import processDailyForecast from '../../../../src/services/processFunctions/serviceDeli/processDailyForecast.js';

const accessToken = await generateAccessToken();
const expect = chai.expect;
const d365Config = config.D365_CONFIG;
const baseD365Url = d365Config.BASEURL;
const dmfClient = d365Config.DMF_CLIENT;
const notifyUrl = baseD365Url.concat(dmfClient.NOTIFY_URL);
const azureWriteUrl = baseD365Url.concat(dmfClient.AZURE_WRITE_URL);
const operationName = 'adjustDailyForecastingServiceDeliUnitTesting';
const dailyForecastMockCommonResponse = dailyForecastMockResponse.COMMON_RESPONSE_DATA;
const task = {
  data: dailyForecastMockResponse.DAILY_FORECAST_PARAMS.dailyForecastSDParams,
  accessToken: accessToken,
  operationName: operationName,
  executeFunctionName: 'processDailyForecastServiceDeli',
};
testConfig.setTestConfigurationAllFalse();

const azureUrl = userFunctions.splitUrl(azureWriteUrl, '.com');
const importUrl = userFunctions.splitUrl(notifyUrl, '.com');
const blobUrl = userFunctions.splitUrl(
  JSON.parse(dailyForecastMockCommonResponse.GET_UPLOAD_RESPONSE.value).BlobUrl,
  '.net',
);

describe('Service Deli daily forecast API unit test cases', function () {
  this.timeout(20000);

  before(function () {
    testConfig.setTestConfigurationAllFalse();
  });

  after(function () {
    testConfig.setTestConfigurationAllTrue();
  });

  describe('Service Deli daily forecast unit testing', () => {
    after(function () {
      nock.cleanAll();
    });

    it('Should give execution id response on process call for succeeded case', async () => {
      nock(azureUrl.domain)
        .post(azureUrl.endPoint)
        .reply(200, dailyForecastMockCommonResponse.GET_UPLOAD_RESPONSE);
      nock(blobUrl.domain).put(blobUrl.endPoint).reply(201);
      nock(importUrl.domain)
        .post(importUrl.endPoint)
        .reply(200, dailyForecastMockCommonResponse.IMPORT_PACAKAGE_RESPONSE);

      const response = await processDailyForecast(task);
      expect(response).to.not.be.empty;
      expect(response).to.be.an('object');
      expect(response).to.have.property('executionId');
      expect(response.executionId).to.be.a('string');
      expect(response).to.have.property('status');
      expect(response.status).to.equal('OK');
      expect(response.executionId).to.equal(
        dailyForecastMockCommonResponse.IMPORT_PACAKAGE_RESPONSE.value,
      );
    });

    it('Should log error message if process function fails to fetch the execution id from D365', async () => {
      nock(azureUrl.domain)
        .post(azureUrl.endPoint)
        .reply(200, dailyForecastMockCommonResponse.GET_UPLOAD_RESPONSE);
      nock(blobUrl.domain).put(blobUrl.endPoint).reply(201);
      nock(importUrl.domain).post(importUrl.endPoint).replyWithError({
        message: 'something went wrong',
        code: 'ERR_BAD_REQUEST',
      });
      const result = await processDailyForecast(task);
      expect(result).to.throw;
    });
  });
});
