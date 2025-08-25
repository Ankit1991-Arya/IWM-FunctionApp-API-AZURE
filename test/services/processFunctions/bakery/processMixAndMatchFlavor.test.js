import chai from 'chai';
import {describe, it} from 'mocha';
import nock from 'nock';
import userFunctions from '../../../../src/utils/userFunctions.js';
import mixAndMatchMockResponse from '../../../mockData/bakery/mixAndMatchFlavorMockData.js';
import testConfig from '../../../config/testconfig.js';
import config from '../../../../src/config/config.js';
import generateAccessToken from '../../../../src/utils/generateAccessTokenD365.js';
import processMixAndMatchFlavor from '../../../../src/services/processFunctions/bakery/processMixAndMatchFlavor.js';

/**
 * Azure service bus queue trigger function.
 * @author Fathima S <c_fs@costco.com>
 * @description Test resolver file for processMixAndMatchFlavor.
 * @param {string} name - processMixAndMatchFlavorBakery.test.js
 * @returns {void}
 */

const accessToken = await generateAccessToken();

const expect = chai.expect;
const d365Config = config.D365_CONFIG;
const baseD365Url = d365Config.BASEURL;
const dmfClient = d365Config.DMF_CLIENT;
const notifyUrl = baseD365Url.concat(dmfClient.NOTIFY_URL);
const azureWriteUrl = baseD365Url.concat(dmfClient.AZURE_WRITE_URL);
const operationName = 'MixAndMatchFlavorUnitTesting';
const mixAndMatchResponse = mixAndMatchMockResponse.COMMON_RESPONSE_DATA;
const task = {
  data: mixAndMatchMockResponse.MIX_AND_MATCH_PARAMS.mixAndMatchParams,
  accessToken: accessToken,
  operationName: operationName,
  executeFunctionName: 'processMixAndMatchFlavorBakery',
};

describe('Mix and Match Flavor API Services', function () {
  before(function () {
    testConfig.setTestConfigurationAllFalse();
  });

  after(function () {
    testConfig.setTestConfigurationAllTrue();
    nock.cleanAll();
  });

  function nockInitialization() {
    const azureUrl = userFunctions.splitUrl(azureWriteUrl, '.com');
    const importUrl = userFunctions.splitUrl(notifyUrl, '.com');
    const blobUrl = userFunctions.splitUrl(
      JSON.parse(mixAndMatchResponse.GET_UPLOAD_RESPONSE.value).BlobUrl,
      '.net',
    );
    nock(azureUrl.domain)
      .post(azureUrl.endPoint)
      .reply(200, mixAndMatchResponse.GET_UPLOAD_RESPONSE);
    nock(blobUrl.domain).put(blobUrl.endPoint).reply(201);
    nock(importUrl.domain)
      .post(importUrl.endPoint)
      .reply(200, mixAndMatchResponse.IMPORT_PACKAGE_RESPONSE);
  }

  it('Should give execution response on process call for succeeded case', async () => {
    nockInitialization();
    const response = await processMixAndMatchFlavor(task);
    expect(response).to.not.be.empty;
    expect(response.executionId).to.equal(mixAndMatchResponse.IMPORT_PACKAGE_RESPONSE.value);
    expect(response.status).to.equal('OK');
  });
});
