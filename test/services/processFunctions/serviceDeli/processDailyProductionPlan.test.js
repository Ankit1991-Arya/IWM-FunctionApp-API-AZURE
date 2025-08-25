/**
 * This is the file for daily production plan to process the request in DMF calls and fetch execution ID.
 * @author B Govinda Narendra <c_bnarendra@costco.com>
 */
import chai from 'chai';
import {describe, it} from 'mocha';
import nock from 'nock';
import userFunctions from '../../../../src/utils/userFunctions.js';
import dailyProductionPlanMockData from '../../../mockData/serviceDeli/dailyProductionPlanMockData.js';
import testConfig from '../../../config/testconfig.js';
import config from '../../../../src/config/config.js';
import generateAccessToken from '../../../../src/utils/generateAccessTokenD365.js';
import processDailyProductionPlan from '../../../../src/services/processFunctions/serviceDeli/processDailyProductionPlan.js';

const accessToken = await generateAccessToken();
const expect = chai.expect;
const d365Config = config.D365_CONFIG;
const baseD365Url = d365Config.BASEURL;
const dmfClient = d365Config.DMF_CLIENT;
const notifyUrl = baseD365Url.concat(dmfClient.NOTIFY_URL);
const azureWriteUrl = baseD365Url.concat(dmfClient.AZURE_WRITE_URL);

const operationName = 'ServiceDeliDailyProductionPlanUnitTesting';

const dailyProductionPlanMockCommonResponse = dailyProductionPlanMockData.COMMON_RESPONSE_DATA;

let task = {
  data: dailyProductionPlanMockData.DAILY_PRODUCTION_PLAN_PARAMS.data,
  accessToken: accessToken,
  operationName: operationName,
  executeFunctionName: 'processDailyProductionPlanServiceDeli',
};

testConfig.setTestConfigurationAllFalse();

describe('Service Deli Daily Production Plan API Unit Testing', function () {
  this.timeout(20000);

  before(function () {
    testConfig.setTestConfigurationAllFalse();
  });

  after(function () {
    testConfig.setTestConfigurationAllTrue();
  });

  describe('Service Deli Confirm Daily Production Plan Unit test cases', () => {
    after(function () {
      nock.cleanAll();
    });

    it('Should log error message if process function fails to fetch the execution id from D365', async () => {
      const azureUrl = userFunctions.splitUrl(azureWriteUrl, '.com');
      const importUrl = userFunctions.splitUrl(notifyUrl, '.com');
      const blobUrl = userFunctions.splitUrl(
        JSON.parse(dailyProductionPlanMockCommonResponse.GET_UPLOAD_RESPONSE.value).BlobUrl,
        '.net',
      );
      nock(azureUrl.domain)
        .post(azureUrl.endPoint)
        .reply(200, dailyProductionPlanMockCommonResponse.GET_UPLOAD_RESPONSE);
      nock(blobUrl.domain).put(blobUrl.endPoint).reply(201);
      nock(importUrl.domain).post(importUrl.endPoint).replyWithError({
        message: 'something went wrong',
        code: 'ERR_BAD_REQUEST',
      });
      const result = await processDailyProductionPlan(task);
      expect(result).to.throw;
    });

    it('Should give execution id response on process call for confirm succeeded case', async () => {
      const azureUrl = userFunctions.splitUrl(azureWriteUrl, '.com');
      const importUrl = userFunctions.splitUrl(notifyUrl, '.com');
      const blobUrl = userFunctions.splitUrl(
        JSON.parse(dailyProductionPlanMockCommonResponse.GET_UPLOAD_RESPONSE.value).BlobUrl,
        '.net',
      );

      nock(azureUrl.domain)
        .post(azureUrl.endPoint)
        .reply(200, dailyProductionPlanMockCommonResponse.GET_UPLOAD_RESPONSE);

      nock(blobUrl.domain).put(blobUrl.endPoint).reply(201);

      nock(importUrl.domain)
        .post(importUrl.endPoint)
        .reply(200, dailyProductionPlanMockCommonResponse.IMPORT_PACKAGE_RESPONSE);
      const response = await processDailyProductionPlan(task);

      expect(response).to.not.be.empty;
      expect(response).to.be.an('object');
      expect(response).to.have.property('executionId');
      expect(response.executionId).to.be.a('string');
      expect(response).to.have.property('status');
      expect(response.status).to.equal('OK');
      expect(response.executionId).to.equal(
        dailyProductionPlanMockCommonResponse.IMPORT_PACKAGE_RESPONSE.value,
      );
    });

    it('Should give execution id response on process call for complete succeeded case', async () => {
      task.data.itemList[0].status = 'Complete';
      const azureUrl = userFunctions.splitUrl(azureWriteUrl, '.com');
      const importUrl = userFunctions.splitUrl(notifyUrl, '.com');
      const blobUrl = userFunctions.splitUrl(
        JSON.parse(dailyProductionPlanMockCommonResponse.GET_UPLOAD_RESPONSE.value).BlobUrl,
        '.net',
      );

      nock(azureUrl.domain)
        .post(azureUrl.endPoint)
        .reply(200, dailyProductionPlanMockCommonResponse.GET_UPLOAD_RESPONSE);

      nock(blobUrl.domain).put(blobUrl.endPoint).reply(201);

      nock(importUrl.domain)
        .post(importUrl.endPoint)
        .reply(200, dailyProductionPlanMockCommonResponse.IMPORT_PACKAGE_RESPONSE);
      const response = await processDailyProductionPlan(task);

      expect(response).to.not.be.empty;
      expect(response).to.be.an('object');
      expect(response).to.have.property('executionId');
      expect(response.executionId).to.be.a('string');
      expect(response).to.have.property('status');
      expect(response.status).to.equal('OK');
      expect(response.executionId).to.equal(
        dailyProductionPlanMockCommonResponse.IMPORT_PACKAGE_RESPONSE.value,
      );
    });
  });
});
