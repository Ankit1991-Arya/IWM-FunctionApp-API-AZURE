/***************************************************************************************************************************************************
 * File Name                :   processUpdateDND.test.js
 * Description              :   This is test file for update DND process function
 *                              to process queue message from azure function .
 * Modification Log         :   -
 * ----------------------------------------------------------------------------
 * Date (mm/dd/yyyy)        Author         Request No               Description
 * ----------------------------------------------------------------------------
 *  06/26/2024              Shishir Katiyar                        Created the Inital version
 ***************************************************************************************************************************************************/
import chai from 'chai';
import chaiHttp from 'chai-http';
import {describe, it} from 'mocha';
import nock from 'nock';
import ExpectedResponse from '../../../mockData/bakery/updateDNDMockData.js';
import testConfig from '../../../config/testconfig.js';
import config from '../../../../src/config/config.js';
import userFunctions from '../../../../src/utils/userFunctions.js';
import processDndItemStatusBakery from '../../../../src/services/processFunctions/bakery/processDndItemStatus.js';
import commonOperations from '../../../../src/services/common/commonOperations.js';
import jest from 'jest-mock';

const originalFetchDocument = commonOperations.fetchDocumentFromCosmos;
const originalUpsertDocument = commonOperations.upsertDocumentInCosmos;

const expect = chai.expect;

chai.use(chaiHttp);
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

describe('Update DND Azure Function', function () {
  this.timeout(20000);

  before(function () {
    testConfig.setTestConfigurationAllFalse();
  });

  after(function () {
    commonOperations.fetchDocumentFromCosmos = originalFetchDocument;
    commonOperations.upsertDocumentInCosmos = originalUpsertDocument;
    testConfig.setTestConfigurationAllTrue();
  });

  describe('Update DND Azure Function Unit Testing', () => {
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
      const result = await processDndItemStatusBakery(ExpectedResponse.UPDATE_DND_TASK);
      expect(result).to.throw;
    });

    it('Should give execution response on process call for succeeded case', async () => {
      nockInitialization();
      nock(importUrl.domain)
        .post(importUrl.endPoint)
        .reply(200, ExpectedResponse.importPackageResponse);
      commonOperations.fetchDocumentFromCosmos = jest
        .fn()
        .mockReturnValue(ExpectedResponse.UPDATE_DND_COSMOSDATA);
      commonOperations.upsertDocumentInCosmos = jest.fn().mockReturnValue('');

      const response = await processDndItemStatusBakery(ExpectedResponse.UPDATE_DND_TASK);
      expect(response).to.be.an('object');
      expect(response).to.have.property('executionId');
      expect(response.executionId).to.be.a('string');
      expect(response).to.have.property('status');
      expect(response.status).to.equal('OK');
    });
  });
});
