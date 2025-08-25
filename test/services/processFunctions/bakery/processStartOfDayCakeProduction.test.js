/**
 * This is the file for daily forecast to process the request in DMF calls and fetch execution ID.
 * @author Fathima S <c_fs@costco.com>
 */
import chai from 'chai';
import {describe, it} from 'mocha';
import nock from 'nock';
import userFunctions from '../../../../src/utils/userFunctions.js';
import startOfDayCakeProductionMockResponse from '../../../mockData/bakery/startOfDayCakeProductionMockData.js';
import testConfig from '../../../config/testconfig.js';
import config from '../../../../src/config/config.js';
import generateAccessToken from '../../../../src/utils/generateAccessTokenD365.js';
import processStartOfDayCakeProduction from '../../../../src/services/processFunctions/bakery/processStartOfDayCakeProduction.js';

const accessToken = await generateAccessToken();
const expect = chai.expect;
const d365Config = config.D365_CONFIG;
const baseD365Url = d365Config.BASEURL;
const dmfClient = d365Config.DMF_CLIENT;
const notifyUrl = baseD365Url.concat(dmfClient.NOTIFY_URL);
const azureWriteUrl = baseD365Url.concat(dmfClient.AZURE_WRITE_URL);
const operationName = 'BakerySODCakeProductionUnitTesting';
const cakeProductionMockCommonResponse = startOfDayCakeProductionMockResponse.COMMON_RESPONSE_DATA;
const task = {
  data: startOfDayCakeProductionMockResponse.SOD_CAKE_PRODUCTION_PARAMS.sodCakeProductionParam,
  accessToken: accessToken,
  operationName: operationName,
  executeFunctionName: 'processStartOfDayCakeProductionBakery',
};
const azureUrl = userFunctions.splitUrl(azureWriteUrl, '.com');
const importUrl = userFunctions.splitUrl(notifyUrl, '.com');
const blobUrl = userFunctions.splitUrl(
  JSON.parse(cakeProductionMockCommonResponse.GET_UPLOAD_RESPONSE.value).BlobUrl,
  '.net',
);
testConfig.setTestConfigurationAllFalse();

describe('Bakery Start of Day Cake production API unit test cases', function () {
  this.timeout(20000);

  before(function () {
    testConfig.setTestConfigurationAllFalse();
  });

  after(function () {
    testConfig.setTestConfigurationAllTrue();
  });

  describe('Bakery Start of Day Cake production unit testing', () => {
    after(function () {
      nock.cleanAll();
    });

    it('Should log error message if process function fails to fetch the execution id from D365', async () => {
      nock(azureUrl.domain)
        .post(azureUrl.endPoint)
        .reply(200, cakeProductionMockCommonResponse.GET_UPLOAD_RESPONSE);
      nock(blobUrl.domain).put(blobUrl.endPoint).reply(201);
      nock(importUrl.domain).post(importUrl.endPoint).replyWithError({
        message: 'something went wrong',
        code: 'ERR_BAD_REQUEST',
      });
      expect(await processStartOfDayCakeProduction(task)).to.throw;
    });

    it('Should give execution id response on process call for succeeded case', async () => {
      nock(azureUrl.domain)
        .post(azureUrl.endPoint)
        .reply(200, cakeProductionMockCommonResponse.GET_UPLOAD_RESPONSE);
      nock(blobUrl.domain).put(blobUrl.endPoint).reply(201);
      nock(importUrl.domain)
        .post(importUrl.endPoint)
        .reply(200, cakeProductionMockCommonResponse.IMPORT_PACKAGE_RESPONSE);

      const response = await processStartOfDayCakeProduction(task);
      expect(response).to.not.be.empty;
      expect(response).to.be.an('object');
      expect(response).to.have.property('executionId');
      expect(response.executionId).to.be.a('string');
      expect(response).to.have.property('status');
      expect(response.status).to.equal('OK');
      expect(response.executionId).to.equal(
        cakeProductionMockCommonResponse.IMPORT_PACKAGE_RESPONSE.value,
      );
    });
  });
});
