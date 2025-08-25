/**
 * This is the file for weekly forecast to process the request in DMF calls and fetch execution ID.
 * @author Ankit Kumar <c_akumarm@costco.com>
 */

import chai from 'chai';
import {describe, it} from 'mocha';
import nock from 'nock';
import userFunctions from '../../../../src/utils/userFunctions.js';
import ExpectedWeeklyResponse from '../../../mockData/bakery/weeklyForecastMockData.js';
import testConfig from '../../../config/testconfig.js';
import config from '../../../../src/config/config.js';
import generateAccessToken from '../../../../src/utils/generateAccessTokenD365.js';
import processWeeklyForecast from '../../../../src/services/processFunctions/bakery/processWeeklyForecast.js';

const accessToken = await generateAccessToken();

const expect = chai.expect;

const d365Config = config.D365_CONFIG;

const baseD365Url = d365Config.BASEURL;

const dmfClient = d365Config.DMF_CLIENT;

const notifyUrl = baseD365Url.concat(dmfClient.NOTIFY_URL);

const azureWriteUrl = baseD365Url.concat(dmfClient.AZURE_WRITE_URL);

const percentageWeeklyResponse = ExpectedWeeklyResponse.PERCENTAGE_WEEKLY_RESPONSE;

const operationName = 'WeeklyForecastBakeryUnitTesting';

testConfig.setTestConfigurationAllFalse();

const task = {
  data: ExpectedWeeklyResponse.WEEKLY_FORECASTING_PARAMS.itemAdjustParam,
  accessToken: accessToken,
  operationName: operationName,
};

const azureUrl = userFunctions.splitUrl(azureWriteUrl, '.com');
const importUrl = userFunctions.splitUrl(notifyUrl, '.com');
const percentageWeeklyblobUrl = userFunctions.splitUrl(
  JSON.parse(percentageWeeklyResponse.percentageWeeklyGetUploadResponse.value).BlobUrl,
  '.net',
);

describe('Weekly Forecast API Services', function () {
  this.timeout(20000);

  before(function () {
    testConfig.setTestConfigurationAllFalse();
  });

  after(function () {
    testConfig.setTestConfigurationAllTrue();
  });

  describe('Weekly Forecast Unit Testing', () => {
    after(function () {
      nock.cleanAll();
    });

    it('Should give execution response on process call for succeeded case', async () => {
      nock(azureUrl.domain)
        .post(azureUrl.endPoint)
        .reply(200, percentageWeeklyResponse.percentageWeeklyGetUploadResponse);
      nock(percentageWeeklyblobUrl.domain).put(percentageWeeklyblobUrl.endPoint).reply(201);
      nock(importUrl.domain)
        .post(importUrl.endPoint)
        .reply(200, percentageWeeklyResponse.percentageWeeklyImportPackageResponse);

      const response = await processWeeklyForecast(task);
      expect(response).to.be.an('object');
      expect(response).to.have.property('executionId');
      expect(response.executionId).to.be.a('string');
      expect(response).to.have.property('status');
      expect(response.status).to.equal('OK');
    });

    it('Should log error message if process function fails to fetch the execution id from D365', async () => {
      nock(azureUrl.domain)
        .post(azureUrl.endPoint)
        .reply(200, percentageWeeklyResponse.percentageWeeklyGetUploadResponse);
      nock(percentageWeeklyblobUrl.domain).put(percentageWeeklyblobUrl.endPoint).reply(201);
      nock(importUrl.domain).post(importUrl.endPoint).replyWithError({
        message: 'something went wrong',
        code: 'ERR_BAD_REQUEST',
      });
      const result = await processWeeklyForecast(task);
      expect(result).to.throw;
    });
  });
});
