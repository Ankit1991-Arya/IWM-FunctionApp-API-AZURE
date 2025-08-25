/**
 * This is the file for daily production plan to process the request in DMF calls and fetch execution ID.
 * @author Aman Bhardwaj <c_amanbhardwaj@costco.com>
 */
import chai from 'chai';
import {describe, it} from 'mocha';
import nock from 'nock';
import userFunctions from '../../../../src/utils/userFunctions.js';
import ExpectedResponse from '../../../mockData/bakery/dailyProductionPlanBakeryMockData.js';
import testConfig from '../../../config/testconfig.js';
import config from '../../../../src/config/config.js';
import generateAccessToken from '../../../../src/utils/generateAccessTokenD365.js';
import processDailyProductionPlanBakery from '../../../../src/services/processFunctions/bakery/processDailyProductionPlan.js';

const accessToken = await generateAccessToken();

testConfig.setTestConfigurationAllFalse();
const expect = chai.expect;
const d365Config = config.D365_CONFIG;
const baseD365Url = d365Config.BASEURL;
const dmfClient = d365Config.DMF_CLIENT;
const notifyUrl = baseD365Url.concat(dmfClient.NOTIFY_URL);
const azureWriteUrl = baseD365Url.concat(dmfClient.AZURE_WRITE_URL);
const operationName = 'updateDailyProduction';
const dailyProductionPlanResponse = ExpectedResponse.TRANS_DAILY_RESPONSE;
const task = {
  data: ExpectedResponse.DAILY_PRODUCTION_PLAN_PARAMS.dailyProductionPlanParams,
  accessToken: accessToken,
  operationName: operationName,
  executeFunctionName: 'processDailyProductionPlanBakery',
};
const azureUrl = userFunctions.splitUrl(azureWriteUrl, '.com');
const importUrl = userFunctions.splitUrl(notifyUrl, '.com');
const transDailyblobUrl = userFunctions.splitUrl(
  JSON.parse(dailyProductionPlanResponse.transDailyGetUploadResponse.value).BlobUrl,
  '.net',
);
testConfig.setTestConfigurationAllFalse();
describe('Daily Production Plan API Services', function () {
  before(function () {
    testConfig.setTestConfigurationAllFalse();
  });

  after(function () {
    testConfig.setTestConfigurationAllTrue();
  });

  describe('DailyProductionPlan Unit Testing', () => {
    after(function () {
      nock.cleanAll();
    });

    function nockInitialization() {
      nock(azureUrl.domain)
        .post(azureUrl.endPoint)
        .reply(200, dailyProductionPlanResponse.transDailyGetUploadResponse);
      nock(transDailyblobUrl.domain).put(transDailyblobUrl.endPoint).reply(201);
      nock(importUrl.domain)
        .post(importUrl.endPoint)
        .reply(200, dailyProductionPlanResponse.transDailyImportPackageResponse);
    }

    it('Should give execution response on process call for succeeded case', async () => {
      nockInitialization();
      const response = await processDailyProductionPlanBakery(task);
      expect(response).to.not.be.empty;
      expect(response.executionId).to.equal(
        dailyProductionPlanResponse.transDailyImportPackageResponse.value,
      );
      expect(response.status).to.equal('OK');
    });

    it('Should log error message if process function fails to fetch the execution id from D365', async () => {
      nock(azureUrl.domain)
        .post(azureUrl.endPoint)
        .reply(200, dailyProductionPlanResponse.transDailyGetUploadResponse);
      nock(transDailyblobUrl.domain).put(transDailyblobUrl.endPoint).reply(201);
      nock(importUrl.domain).post(importUrl.endPoint).replyWithError({
        message: 'something went wrong',
        code: 'ERR_BAD_REQUEST',
      });

      expect(await processDailyProductionPlanBakery(task)).to.throw;
    });
  });
});
