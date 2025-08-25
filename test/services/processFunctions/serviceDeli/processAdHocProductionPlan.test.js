/**
 * This is the file for adhoc production plan to process the request in DMF calls and fetch execution ID.
 * @author Ankit Kumar <c_akumarm@costco.com>
 */

import chai from 'chai';
import {describe, it} from 'mocha';
import nock from 'nock';
import userFunctions from '../../../../src/utils/userFunctions.js';
import adhocProductionPlanMockResponse from '../../../mockData/serviceDeli/adhocProductionPlanMockData.js';
import testConfig from '../../../config/testconfig.js';
import config from '../../../../src/config/config.js';
import generateAccessToken from '../../../../src/utils/generateAccessTokenD365.js';
import processAdHocProductionPlan from '../../../../src/services/processFunctions/serviceDeli/processAdHocProductionPlan.js';

const accessToken = await generateAccessToken();
const expect = chai.expect;

const d365Config = config.D365_CONFIG;
const baseD365Url = d365Config.BASEURL;
const dmfClient = d365Config.DMF_CLIENT;
const notifyUrl = baseD365Url.concat(dmfClient.NOTIFY_URL);
const azureWriteUrl = baseD365Url.concat(dmfClient.AZURE_WRITE_URL);
const operationName = 'sdUpdateAdhocProductionPlanUnitTesting';
const adhocProductionPlanCommonResponse = adhocProductionPlanMockResponse.COMMON_RESPONSE_DATA;
const task = {
  data: adhocProductionPlanMockResponse.ADHOC_PRODUCTION_PLAN_PARAMS.adhocProductionPlan,
  accessToken: accessToken,
  operationName: operationName,
  executeFunctionName: 'processAdHocProductionPlanServiceDeli',
  isExecutionIdAtItemLevel: true,
};

const azureUrl = userFunctions.splitUrl(azureWriteUrl, '.com');
const importUrl = userFunctions.splitUrl(notifyUrl, '.com');
const blobUrl = userFunctions.splitUrl(
  JSON.parse(adhocProductionPlanCommonResponse.GET_UPLOAD_RESPONSE.value).BlobUrl,
  '.net',
);

testConfig.setTestConfigurationAllFalse();

describe('Adhoc Production Plan Service Deli API Services', function () {
  this.timeout(20000);

  before(function () {
    testConfig.setTestConfigurationAllFalse();
  });

  after(function () {
    testConfig.setTestConfigurationAllTrue();
    nock.cleanAll();
  });

  it('Should give execution response on process call for confirming adhoc production plan', async () => {
    nock(azureUrl.domain)
      .post(azureUrl.endPoint)
      .reply(200, adhocProductionPlanCommonResponse.GET_UPLOAD_RESPONSE);
    nock(blobUrl.domain).put(blobUrl.endPoint).reply(201);
    nock(importUrl.domain)
      .post(importUrl.endPoint)
      .reply(200, adhocProductionPlanCommonResponse.IMPORT_PACKAGE_RESPONSE);
    const response = await processAdHocProductionPlan(task);
    expect(response).to.not.be.empty;
    expect(response.status).to.equal('OK');
    expect(response).to.be.an('object');
    expect(response).to.have.property('executionId');
    expect(response.executionId).to.be.a('string');
    expect(response).to.have.property('status');
    expect(response.status).to.equal('OK');
    expect(response.executionId).to.equal(
      adhocProductionPlanCommonResponse.IMPORT_PACKAGE_RESPONSE.value,
    );
  });

  it('Should give execution response on process call for completing adhoc production plan', async () => {
    nock(azureUrl.domain)
      .post(azureUrl.endPoint)
      .reply(200, adhocProductionPlanCommonResponse.GET_UPLOAD_RESPONSE);
    nock(blobUrl.domain).put(blobUrl.endPoint).reply(201);
    nock(importUrl.domain)
      .post(importUrl.endPoint)
      .reply(200, adhocProductionPlanCommonResponse.IMPORT_PACKAGE_RESPONSE);

    task.data.approverStatus = 'Complete';
    const response = await processAdHocProductionPlan(task);
    expect(response).to.not.be.empty;
    expect(response.status).to.equal('OK');
    expect(response).to.be.an('object');
    expect(response).to.have.property('executionId');
    expect(response.executionId).to.be.a('string');
    expect(response).to.have.property('status');
    expect(response.status).to.equal('OK');
    expect(response.executionId).to.equal(
      adhocProductionPlanCommonResponse.IMPORT_PACKAGE_RESPONSE.value,
    );
  });

  it('Should log error message if process function fails to fetch the execution id from D365', async () => {
    nock(azureUrl.domain)
      .post(azureUrl.endPoint)
      .reply(200, adhocProductionPlanCommonResponse.GET_UPLOAD_RESPONSE);
    nock(blobUrl.domain).put(blobUrl.endPoint).reply(201);
    nock(importUrl.domain).post(importUrl.endPoint).replyWithError({
      message: 'something went wrong',
      code: 'ERR_BAD_REQUEST',
    });
    const result = await processAdHocProductionPlan(task);
    expect(result).to.throw;
  });
});
