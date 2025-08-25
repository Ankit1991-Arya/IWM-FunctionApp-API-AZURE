import chai from 'chai';
import {describe, it} from 'mocha';
import nock from 'nock';
import userFunctions from '../../../../src/utils/userFunctions.js';
import dailyProductionFoodCourtMockResponse from '../../../mockData/foodCourt/dailyProductionMockData.js';
import testConfig from '../../../config/testconfig.js';
import config from '../../../../src/config/config.js';
import generateAccessToken from '../../../../src/utils/generateAccessTokenD365.js';
import processDailyProduction from '../../../../src/services/processFunctions/foodCourt/processDailyProduction.js';

/**
 * Azure service bus queue trigger function.
 * @author Fathima S <c_fs@costco.com>
 * @description Test resolver file for processDailyProductionFoodCourt.
 * @param {string} name - processDailyProduction.test.js
 * @returns {void}
 */

const accessToken = await generateAccessToken();
const expect = chai.expect;

const d365Config = config.D365_CONFIG;
const baseD365Url = d365Config.BASEURL;
const dmfClient = d365Config.DMF_CLIENT;
const notifyUrl = baseD365Url.concat(dmfClient.NOTIFY_URL);
const azureWriteUrl = baseD365Url.concat(dmfClient.AZURE_WRITE_URL);
const operationName = 'dailyProductionFoodCourtUnitTesting';
const dailyProductionResponse = dailyProductionFoodCourtMockResponse.COMMON_RESPONSE_DATA;
const task = {
  data: dailyProductionFoodCourtMockResponse.DAILY_PRODUCTION_PARAMS.updateDailyProductionFCParams,
  accessToken: accessToken,
  operationName: operationName,
  executeFunctionName: 'processDailyProductionFoodCourt',
};
const azureUrl = userFunctions.splitUrl(azureWriteUrl, '.com');
const importUrl = userFunctions.splitUrl(notifyUrl, '.com');
const blobUrl = userFunctions.splitUrl(
  JSON.parse(dailyProductionResponse.GET_UPLOAD_RESPONSE.value).BlobUrl,
  '.net',
);
testConfig.setTestConfigurationAllFalse();

describe('Daily production food court API Services', function () {
  this.timeout(20000);

  before(function () {
    testConfig.setTestConfigurationAllFalse();
  });

  after(function () {
    testConfig.setTestConfigurationAllTrue();
    nock.cleanAll();
  });

  function nockInitialization() {
    nock(azureUrl.domain)
      .post(azureUrl.endPoint)
      .reply(200, dailyProductionResponse.GET_UPLOAD_RESPONSE);
    nock(blobUrl.domain).put(blobUrl.endPoint).reply(201);
    nock(importUrl.domain)
      .post(importUrl.endPoint)
      .reply(200, dailyProductionResponse.IMPORT_PACKAGE_RESPONSE);
  }

  it('Should log error message if process function fails to fetch the execution id from D365', async () => {
    nock(azureUrl.domain)
      .post(azureUrl.endPoint)
      .reply(200, dailyProductionResponse.GET_UPLOAD_RESPONSE);
    nock(blobUrl.domain).put(blobUrl.endPoint).reply(201);
    nock(importUrl.domain).post(importUrl.endPoint).replyWithError({
      message: 'something went wrong',
      code: 'ERR_BAD_REQUEST',
    });
    expect(await processDailyProduction(task)).to.throw;
  });

  it('Should give execution response on process call for confirming daily production items', async () => {
    nockInitialization();
    const response = await processDailyProduction(task);
    expect(response).to.not.be.empty;
    expect(response.executionId).to.equal(dailyProductionResponse.IMPORT_PACKAGE_RESPONSE.value);
    expect(response.status).to.equal('OK');
  });

  it('Should give execution response on process call for completing daily production items', async () => {
    nockInitialization();
    task.data.action = 'Complete';
    const response = await processDailyProduction(task);
    expect(response).to.not.be.empty;
    expect(response.executionId).to.equal(dailyProductionResponse.IMPORT_PACKAGE_RESPONSE.value);
    expect(response.status).to.equal('OK');
  });
});
