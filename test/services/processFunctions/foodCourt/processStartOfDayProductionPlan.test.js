/**
 * This is the file for start of day production plan to process the request in DMF calls and fetch execution ID.
 * @author Aman Bhardwaj <c_amanbhardwaj@costco.com>
 */

import chai from 'chai';
import chaiHttp from 'chai-http';
import {describe, it} from 'mocha';
import nock from 'nock';
import userFunctions from '../../../../src/utils/userFunctions.js';
import ExpectedResponse from '../../../mockData/foodCourt/startOfDayProductionPlanMockData.js';
import testConfig from '../../../config/testconfig.js';
import config from '../../../../src/config/config.js';
import generateAccessToken from '../../../../src/utils/generateAccessTokenD365.js';
import processStartOfDayProductionPlanFoodCourt from '../../../../src/services/processFunctions/foodCourt/processStartOfDayProductionPlan.js';

const accessToken = await generateAccessToken();

testConfig.setTestConfigurationAllFalse();
const expect = chai.expect;
chai.use(chaiHttp);
const d365Config = config.D365_CONFIG;
const baseD365Url = d365Config.BASEURL;
const dmfClient = d365Config.DMF_CLIENT;
const notifyUrl = baseD365Url.concat(dmfClient.NOTIFY_URL);
const azureWriteUrl = baseD365Url.concat(dmfClient.AZURE_WRITE_URL);
const operationName = 'startOfDayProductionPlanFoodCourt';
const startOfDayProductionPlanResponse = ExpectedResponse.COMMON_RESPONSE_DATA;
const task = {
  data: ExpectedResponse.SOD_PARAMS.sodParam,
  accessToken: accessToken,
  operationName: operationName,
  executeFunctionName: 'processStartOfDayProductionPlanFoodCourt',
};
testConfig.setTestConfigurationAllFalse();
const azureUrl = userFunctions.splitUrl(azureWriteUrl, '.com');
const importUrl = userFunctions.splitUrl(notifyUrl, '.com');
const startOfDayProductionPlanblobUrl = userFunctions.splitUrl(
  JSON.parse(startOfDayProductionPlanResponse.GET_UPLOAD_RESPONSE.value).BlobUrl,
  '.net',
);
describe('Start Of Day Production Plan SaveDayPlan API Services', function () {
  before(function () {
    testConfig.setTestConfigurationAllFalse();
  });

  after(function () {
    testConfig.setTestConfigurationAllTrue();
  });

  describe('startOfDayProductionPlan SaveDayplan Unit Testing', () => {
    after(function () {
      nock.cleanAll();
    });

    function nockInitialization() {
      nock(azureUrl.domain)
        .post(azureUrl.endPoint)
        .reply(200, startOfDayProductionPlanResponse.GET_UPLOAD_RESPONSE);
      nock(startOfDayProductionPlanblobUrl.domain)
        .put(startOfDayProductionPlanblobUrl.endPoint)
        .reply(201);
      nock(importUrl.domain)
        .post(importUrl.endPoint)
        .reply(200, startOfDayProductionPlanResponse.IMPORT_PACKAGE_RESPONSE);
    }

    it('Should give execution response on process call for succeeded case', async () => {
      nockInitialization();
      const response = await processStartOfDayProductionPlanFoodCourt(task);
      expect(response).to.not.be.empty;
      expect(response.executionId).to.equal(
        startOfDayProductionPlanResponse.IMPORT_PACKAGE_RESPONSE.value,
      );
      expect(response.status).to.equal('OK');
    });

    it('Should log error message if process function fails to fetch the execution id from D365', async () => {
      nock(azureUrl.domain)
        .post(azureUrl.endPoint)
        .reply(200, startOfDayProductionPlanResponse.GET_UPLOAD_RESPONSE);
      nock(startOfDayProductionPlanblobUrl.domain)
        .put(startOfDayProductionPlanblobUrl.endPoint)
        .reply(201);
      nock(importUrl.domain).post(importUrl.endPoint).replyWithError({
        message: 'something went wrong',
        code: 'ERR_BAD_REQUEST',
      });
      expect(await processStartOfDayProductionPlanFoodCourt(task)).to.throw;
    });
  });
});
