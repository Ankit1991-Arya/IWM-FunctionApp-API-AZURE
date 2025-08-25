/**
 * This is the file for confirm start of day to process the request in DMF calls and fetch execution ID.
 * @author Shishir Katiyar <c_skatoyar@costco.com>
 */
import chai from 'chai';
import {describe, it} from 'mocha';
import nock from 'nock';
import ExpectedResponse from '../../../mockData/bakery/confirmStartOfDayProductionMockData.js';
import config from '../../../../src/config/config.js';
import testConfig from '../../../config/testconfig.js';
import userFunctions from '../../../../src/utils/userFunctions.js';
import processConfirmStartOfDayProductionBakery from '../../../../src/services/processFunctions/bakery/processConfirmSODProduction.js';
import handleQueueMessage from '../../../../src/azureFunctions/common/messageHandler.js';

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

describe('Confirm SOD Production Azure Function', function () {
  this.timeout(20000);

  before(function () {
    testConfig.setTestConfigurationAllFalse();
  });

  after(function () {
    testConfig.setTestConfigurationAllTrue();
  });

  describe('Confirm SOD Azure Function Unit Testing', () => {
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
      const result = await processConfirmStartOfDayProductionBakery(
        ExpectedResponse.CONFIRM_SOD_TASK,
      );
      expect(result).to.throw;
    });

    it('Should give execution response on process call for succeeded case', async () => {
      nockInitialization();
      nock(importUrl.domain)
        .post(importUrl.endPoint)
        .reply(200, ExpectedResponse.importPackageResponse);
      const response = await processConfirmStartOfDayProductionBakery(
        ExpectedResponse.CONFIRM_SOD_TASK,
      );
      expect(response).to.be.an('object');
      expect(response).to.have.property('executionId');
      expect(response.executionId).to.be.a('string');
      expect(response).to.have.property('status');
      expect(response.status).to.equal('OK');
    });

    it('Should run handleQueueMessage function, executeService function and update cosmos after execution ', async () => {
      nockInitialization();
      const response = await handleQueueMessage(
        ExpectedResponse.CONFIRM_SOD_TASK,
        ExpectedResponse.CONFIRM_SOD_CONTEXT,
      );

      expect(response).to.be.undefined;
    });
  });
});
