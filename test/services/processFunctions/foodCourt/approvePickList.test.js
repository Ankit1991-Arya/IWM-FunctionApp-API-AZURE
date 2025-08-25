import chai from 'chai';
import {describe, it} from 'mocha';
import nock from 'nock';
import userFunctions from '../../../../src/utils/userFunctions.js';
import approvePickListFoodCourtMockResponse from '../../../mockData/foodCourt/approvePickListMockData.js';
import testConfig from '../../../config/testconfig.js';
import config from '../../../../src/config/config.js';
import generateAccessToken from '../../../../src/utils/generateAccessTokenD365.js';
import processApprovePickListFoodCourt from '../../../../src/services/processFunctions/foodCourt/processApprovePickList.js';
import handleQueueMessage from '../../../../src/azureFunctions/common/messageHandler.js';

/**
 * Azure service bus queue trigger function.
 * @author Fathima S <c_fs@costco.com>
 * @description Test resolver file for processApprovePickListFoodCourt.
 * @param {string} name - processApprovePickList.test.js
 * @returns {void}
 */

const accessToken = await generateAccessToken();
const expect = chai.expect;

const d365Config = config.D365_CONFIG;
const baseD365Url = d365Config.BASEURL;
const dmfClient = d365Config.DMF_CLIENT;
const notifyUrl = baseD365Url.concat(dmfClient.NOTIFY_URL);
const azureWriteUrl = baseD365Url.concat(dmfClient.AZURE_WRITE_URL);
const operationName = 'approvePickListFoodCourtUnitTesting';
const approvePickListResponse = approvePickListFoodCourtMockResponse.COMMON_RESPONSE_DATA;
const task = {
  data: approvePickListFoodCourtMockResponse.APPROVE_PICKLIST_PARAMS.approvePickListParam,
  accessToken: accessToken,
  operationName: operationName,
  executeFunctionName: 'processApprovePickList',
};
const azureUrl = userFunctions.splitUrl(azureWriteUrl, '.com');
const importUrl = userFunctions.splitUrl(notifyUrl, '.com');
const blobUrl = userFunctions.splitUrl(
  JSON.parse(approvePickListResponse.GET_UPLOAD_RESPONSE.value).BlobUrl,
  '.net',
);
testConfig.setTestConfigurationAllFalse();

describe('Approve picklist food court API Services', function () {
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
      .reply(200, approvePickListResponse.GET_UPLOAD_RESPONSE);
    nock(blobUrl.domain).put(blobUrl.endPoint).reply(201);
    nock(importUrl.domain)
      .post(importUrl.endPoint)
      .reply(200, approvePickListResponse.IMPORT_PACKAGE_RESPONSE);
  }

  it('Should log error message if process function fails to fetch the execution id from D365', async () => {
    nock(azureUrl.domain)
      .post(azureUrl.endPoint)
      .reply(200, approvePickListResponse.GET_UPLOAD_RESPONSE);
    nock(blobUrl.domain).put(blobUrl.endPoint).reply(201);
    nock(importUrl.domain).post(importUrl.endPoint).replyWithError({
      message: 'something went wrong',
      code: 'ERR_BAD_REQUEST',
    });
    expect(await processApprovePickListFoodCourt(task)).to.throw;
  });

  it('Should give execution response on process call for succeeded case', async () => {
    nockInitialization();

    const response = await processApprovePickListFoodCourt(task);
    expect(response).to.not.be.empty;
    expect(response.executionId).to.equal(approvePickListResponse.IMPORT_PACKAGE_RESPONSE.value);
    expect(response.status).to.equal('OK');
  });

  it('Should run handleQueueMessage function, executeService function and update cosmos after execution ', async () => {
    nockInitialization();
    const response = await handleQueueMessage(
      task,
      approvePickListFoodCourtMockResponse.APPROVE_PICKLIST_CONTEXT,
    );

    expect(response).to.be.undefined;
  });
});
