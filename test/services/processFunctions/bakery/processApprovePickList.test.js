/***************************************************************************************************************************************************
 * File Name                :   processApprovePickList.test.js
 * Description              :   This is test file for approve picklist process function
 *                              to process queue message from azure function .
 * Modification Log         :   -
 * ----------------------------------------------------------------------------
 * Date (mm/dd/yyyy)        Author         Request No               Description
 * ----------------------------------------------------------------------------
 *  06/06/2024              Shishir Katiyar                        Created the Inital version
 ***************************************************************************************************************************************************/
import chai from 'chai';
import {describe, it} from 'mocha';
import nock from 'nock';
import ExpectedResponse from '../../../mockData/approvePickListBakeryMockData.js';
import config from '../../../../src/config/config.js';
import testConfig from '../../../config/testconfig.js';
import userFunctions from '../../../../src/utils/userFunctions.js';
import processApprovePickListBakery from '../../../../src/services/processFunctions/bakery/processApprovePickList.js';
import handleQueueMessage from '../../../../src/azureFunctions/common/messageHandler.js';
import executeService from '../../../../src/services/executeApiServices.js';

const expect = chai.expect;
const d365Config = config.D365_CONFIG;
const baseD365Url = d365Config.BASEURL;
const dmfClient = d365Config.DMF_CLIENT;

const notifyUrl = baseD365Url.concat(dmfClient.NOTIFY_URL);

const azureWriteUrl = baseD365Url.concat(dmfClient.AZURE_WRITE_URL);
const azureUrl = userFunctions.splitUrl(azureWriteUrl, '.com');
const importUrl = userFunctions.splitUrl(notifyUrl, '.com');
const blobUrl = userFunctions.splitUrl(
  JSON.parse(ExpectedResponse.getUploadResponse.value).BlobUrl,
  '.net',
);

testConfig.setTestConfigurationAllFalse();

describe('Approve Pick List Azure Function', function () {
  this.timeout(20000);

  before(function () {
    testConfig.setTestConfigurationAllFalse();
  });

  after(function () {
    testConfig.setTestConfigurationAllTrue();
  });

  describe('Approve Pick List Azure Function Unit Testing', () => {
    after(function () {
      nock.cleanAll();
    });

    function nockInitialization() {
      nock(azureUrl.domain).post(azureUrl.endPoint).reply(200, ExpectedResponse.getUploadResponse);
      nock(blobUrl.domain).put(blobUrl.endPoint).reply(201);
    }

    it('Should log error message if process function fails to fetch the execution id from D365', async () => {
      nockInitialization();
      nock(importUrl.domain).post(importUrl.endPoint).replyWithError({
        message: 'something went wrong',
        code: 'ERR_BAD_REQUEST',
      });
      expect(await processApprovePickListBakery(ExpectedResponse.APPROVE_PICKLIST_TASK)).to.throw;
    });

    it('Should give execution response on process call for succeeded case', async () => {
      nockInitialization();
      nock(importUrl.domain)
        .post(importUrl.endPoint)
        .reply(200, ExpectedResponse.importPackageResponse);

      const response = await processApprovePickListBakery(ExpectedResponse.APPROVE_PICKLIST_TASK);
      expect(response).to.be.an('object');
      expect(response).to.have.property('executionId');
      expect(response.executionId).to.be.a('string');
      expect(response).to.have.property('status');
      expect(response.status).to.equal('OK');
    });

    it('Should run handleQueueMessage function, executeService function and update cosmos after execution ', async () => {
      nockInitialization();

      nock(importUrl.domain)
        .post(importUrl.endPoint)
        .reply(200, ExpectedResponse.importPackageResponse);
      const response = await handleQueueMessage(
        ExpectedResponse.APPROVE_PICKLIST_TASK,
        ExpectedResponse.APPROVE_PICKLIST_CONTEXT,
        executeService,
      );

      expect(response).to.be.undefined;
    });
  });
});
