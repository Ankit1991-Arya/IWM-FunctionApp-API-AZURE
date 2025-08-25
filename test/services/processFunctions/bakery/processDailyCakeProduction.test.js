/**
 * This is the file for daily cake production to process the request in DMF calls and fetch execution ID.
 * @author Aman Bhardwaj <c_amanbhardwaj@costco.com>
 */
import chai from 'chai';
import {describe, it} from 'mocha';
import nock from 'nock';
import userFunctions from '../../../../src/utils/userFunctions.js';
import ExpectedResponse from '../../../mockData/bakery/dailyCakeProductionMockData.js';
import testConfig from '../../../config/testconfig.js';
import config from '../../../../src/config/config.js';
import generateAccessToken from '../../../../src/utils/generateAccessTokenD365.js';
import processDailyCakeProductionBakery from '../../../../src/services/processFunctions/bakery/processDailyCakeProduction.js';

const accessToken = await generateAccessToken();

testConfig.setTestConfigurationAllFalse();
const expect = chai.expect;
const d365Config = config.D365_CONFIG;
const baseD365Url = d365Config.BASEURL;
const dmfClient = d365Config.DMF_CLIENT;
const notifyUrl = baseD365Url.concat(dmfClient.NOTIFY_URL);
const azureWriteUrl = baseD365Url.concat(dmfClient.AZURE_WRITE_URL);
const operationName = 'bakeryCakeOrderDailyProductionUpdate';
const dailyCakeProductionResponse = ExpectedResponse.CAKEORDERDAILYPRODUCTION_RESPONSE;
const task = {
  data: ExpectedResponse.CAKE_ORDER_DAILY_PRODUCTION_PARAM.dailyCakeProductionParam,
  accessToken: accessToken,
  operationName: operationName,
  executeFunctionName: 'processDailyCakeProductionBakery',
};
const azureUrl = userFunctions.splitUrl(azureWriteUrl, '.com');
const importUrl = userFunctions.splitUrl(notifyUrl, '.com');
const dailyCakeProductionblobUrl = userFunctions.splitUrl(
  JSON.parse(dailyCakeProductionResponse.getUploadResponse.value).BlobUrl,
  '.net',
);
testConfig.setTestConfigurationAllFalse();
describe('Daily Cake Production API Services', function () {
  before(function () {
    testConfig.setTestConfigurationAllFalse();
  });

  after(function () {
    testConfig.setTestConfigurationAllTrue();
  });

  describe('DailyCakeProduction Unit Testing', () => {
    after(function () {
      nock.cleanAll();
    });

    it('Should log error message if process function fails to fetch the execution id from D365', async () => {
      nock(azureUrl.domain)
        .post(azureUrl.endPoint)
        .reply(200, dailyCakeProductionResponse.getUploadResponse);
      nock(dailyCakeProductionblobUrl.domain).put(dailyCakeProductionblobUrl.endPoint).reply(201);
      nock(importUrl.domain).post(importUrl.endPoint).replyWithError({
        message: 'something went wrong',
        code: 'ERR_BAD_REQUEST',
      });
      expect(await processDailyCakeProductionBakery(task)).to.throw;
    });

    it('Should give execution response on process call for succeeded case', async () => {
      nock(azureUrl.domain)
        .post(azureUrl.endPoint)
        .reply(200, dailyCakeProductionResponse.getUploadResponse);
      nock(dailyCakeProductionblobUrl.domain).put(dailyCakeProductionblobUrl.endPoint).reply(201);
      nock(importUrl.domain)
        .post(importUrl.endPoint)
        .reply(200, dailyCakeProductionResponse.importPackageResponse);
      const response = await processDailyCakeProductionBakery(task);
      expect(response).to.not.be.empty;
      expect(response.executionId).to.equal(
        dailyCakeProductionResponse.importPackageResponse.value,
      );
      expect(response.status).to.equal('OK');
    });
  });
});
