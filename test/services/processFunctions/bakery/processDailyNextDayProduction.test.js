/**
 * This is the file for daily next day production to process the request in DMF calls and fetch execution ID.
 * @author Ankit Kumar <c_akumarm@costco.com>
 */
import chai from 'chai';
import {describe, it} from 'mocha';
import nock from 'nock';
import userFunctions from '../../../../src/utils/userFunctions.js';
import dailyNextDayProductionMockResponse from '../../../mockData/bakery/dailyNextDayProductionMockData.js';
import testConfig from '../../../config/testconfig.js';
import config from '../../../../src/config/config.js';
import generateAccessToken from '../../../../src/utils/generateAccessTokenD365.js';
import processDailyNextDayProduction from '../../../../src/services/processFunctions/bakery/processDailyNextDayProduction.js';

const accessToken = await generateAccessToken();
const expect = chai.expect;
const d365Config = config.D365_CONFIG;
const baseD365Url = d365Config.BASEURL;
const dmfClient = d365Config.DMF_CLIENT;
const notifyUrl = baseD365Url.concat(dmfClient.NOTIFY_URL);
const azureWriteUrl = baseD365Url.concat(dmfClient.AZURE_WRITE_URL);
const operationName = 'confirmDailyNextDayProductionBakeryUnitTesting';
const dailyNextDayProductionMockCommonResponse =
  dailyNextDayProductionMockResponse.COMMON_RESPONSE_DATA;
const task = {
  data: dailyNextDayProductionMockResponse.DAILY_NEXT_DAY_PRODUCTION_PARAMS
    .dailyNextDayProductionParams,
  accessToken: accessToken,
  operationName: operationName,
  executeFunctionName: 'processDailyNextDayProduction',
};

const azureUrl = userFunctions.splitUrl(azureWriteUrl, '.com');
const importUrl = userFunctions.splitUrl(notifyUrl, '.com');
const blobUrl = userFunctions.splitUrl(
  JSON.parse(dailyNextDayProductionMockCommonResponse.GET_UPLOAD_RESPONSE.value).BlobUrl,
  '.net',
);

testConfig.setTestConfigurationAllFalse();

describe('Bakery Daily Next Day Production API Unit test cases', function () {
  this.timeout(20000);

  before(function () {
    testConfig.setTestConfigurationAllFalse();
  });

  after(function () {
    testConfig.setTestConfigurationAllTrue();
  });

  describe('Bakery Daily Next Day Production unit testing', () => {
    after(function () {
      nock.cleanAll();
    });

    it('Should give execution id response on process call for succeeded case', async () => {
      nock(azureUrl.domain)
        .post(azureUrl.endPoint)
        .reply(200, dailyNextDayProductionMockCommonResponse.GET_UPLOAD_RESPONSE);
      nock(blobUrl.domain).put(blobUrl.endPoint).reply(201);
      nock(importUrl.domain)
        .post(importUrl.endPoint)
        .reply(200, dailyNextDayProductionMockCommonResponse.IMPORT_PACKAGE_RESPONSE);

      const response = await processDailyNextDayProduction(task);
      expect(response).to.not.be.empty;
      expect(response).to.be.an('object');
      expect(response).to.have.property('executionId');
      expect(response.executionId).to.be.a('string');
      expect(response).to.have.property('status');
      expect(response.status).to.equal('OK');
      expect(response.executionId).to.equal(
        dailyNextDayProductionMockCommonResponse.IMPORT_PACKAGE_RESPONSE.value,
      );
    });

    it('Should log error message if process function fails to fetch the execution id from D365', async () => {
      nock(azureUrl.domain)
        .post(azureUrl.endPoint)
        .reply(200, dailyNextDayProductionMockCommonResponse.GET_UPLOAD_RESPONSE);
      nock(blobUrl.domain).put(blobUrl.endPoint).reply(201);
      nock(importUrl.domain).post(importUrl.endPoint).replyWithError({
        message: 'something went wrong',
        code: 'ERR_BAD_REQUEST',
      });
      const result = await processDailyNextDayProduction(task);
      expect(result).to.throw;
    });
  });
});
