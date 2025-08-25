/**
 * This is the file for start of day production plan to process the request in DMF calls and fetch execution ID.
 * @author Aman Bhardwaj <c_amanbhardwaj@costco.com>
 */

import chai from 'chai';
import chaiHttp from 'chai-http';
import {describe, it} from 'mocha';
import nock from 'nock';
import userFunctions from '../../../../src/utils/userFunctions.js';
import ExpectedResponse from '../../../mockData/serviceDeli/startOfDayProductionPlanMockData.js';
import testConfig from '../../../config/testconfig.js';
import config from '../../../../src/config/config.js';
import generateAccessToken from '../../../../src/utils/generateAccessTokenD365.js';
import processStartOfDayProductionPlanServiceDeli from '../../../../src/services/processFunctions/serviceDeli/processStartOfDayProductionPlan.js';

const accessToken = await generateAccessToken();

testConfig.setTestConfigurationAllFalse();
const expect = chai.expect;
chai.use(chaiHttp);
const d365Config = config.D365_CONFIG;
const baseD365Url = d365Config.BASEURL;
const dmfClient = d365Config.DMF_CLIENT;
const notifyUrl = baseD365Url.concat(dmfClient.NOTIFY_URL);
const azureWriteUrl = baseD365Url.concat(dmfClient.AZURE_WRITE_URL);
const operationName = 'saveDayPlanSOD';
const startOfDayProductionPlanResponse = ExpectedResponse.UPDATE_SOD_RESPONSE;
const task = {
  data: ExpectedResponse.SOD_PARAMS.sodParam,
  accessToken: accessToken,
  operationName: operationName,
  executeFunctionName: 'processDailyProductionPlanBakery',
};

const azureUrl = userFunctions.splitUrl(azureWriteUrl, '.com');
const importUrl = userFunctions.splitUrl(notifyUrl, '.com');
const startOfDayProductionPlanblobUrl = userFunctions.splitUrl(
  JSON.parse(startOfDayProductionPlanResponse.transUploadResponse.value).BlobUrl,
  '.net',
);

testConfig.setTestConfigurationAllFalse();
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

    it('Should log error message if process function fails to fetch the execution id from D365', async () => {
      nock(azureUrl.domain)
        .post(azureUrl.endPoint)
        .reply(200, startOfDayProductionPlanResponse.transUploadResponse);
      nock(startOfDayProductionPlanblobUrl.domain)
        .put(startOfDayProductionPlanblobUrl.endPoint)
        .reply(201);
      nock(importUrl.domain).post(importUrl.endPoint).replyWithError({
        message: 'something went wrong',
        code: 'ERR_BAD_REQUEST',
      });
      expect(await processStartOfDayProductionPlanServiceDeli(task)).to.throw;
    });

    it('Should give execution response on process call for succeeded case', async () => {
      nock(azureUrl.domain)
        .post(azureUrl.endPoint)
        .reply(200, startOfDayProductionPlanResponse.transUploadResponse);
      nock(startOfDayProductionPlanblobUrl.domain)
        .put(startOfDayProductionPlanblobUrl.endPoint)
        .reply(201);
      nock(importUrl.domain)
        .post(importUrl.endPoint)
        .reply(200, startOfDayProductionPlanResponse.transImportPackageResponse);
      const response = await processStartOfDayProductionPlanServiceDeli(task);
      expect(response).to.not.be.empty;
      expect(response.executionId).to.equal(
        startOfDayProductionPlanResponse.transImportPackageResponse.value,
      );
      expect(response.status).to.equal('OK');
    });
  });
});
