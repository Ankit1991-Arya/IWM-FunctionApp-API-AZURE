/**
 * This is file which contains the negative unit test cases for dmf get upload url.
 * @author Aman Jain <c_amanjain@costco.com>
 */
import chai from 'chai';
import {describe, it} from 'mocha';
import testConfig from '../../config/testconfig.js';
import nock from 'nock';
import config from '../../../src/config/config.js';
import userFunctions from '../../../src/utils/userFunctions.js';
import generateAccessToken from '../../../src/utils/generateAccessTokenD365.js';
import d365ConfigConstants from '../../../src/utils/constantsConfig.js';
import getUploadUrl from '../../../src/dmfDataManager/d365Calls/getUploadUrl.js';
import MESSAGES from '../../../src/constants/messagesConstants.js';

const accessToken = await generateAccessToken();
const expect = chai.expect;
const d365Config = config.D365_CONFIG;
const baseD365Url = d365Config.BASEURL;
const dmfClient = d365Config.DMF_CLIENT;
const azureWriteUrl = baseD365Url.concat(dmfClient.AZURE_WRITE_URL);
const operationName = 'GetUploadURLUnitTesting';
const dailyForecastConfig = d365ConfigConstants.dailyForecastBakeryConfig();

testConfig.setTestConfigurationAllFalse();

describe('Common fetch upload URL method unit test case', () => {
  before(function () {
    testConfig.setTestConfigurationAllFalse();
  });

  after(function () {
    testConfig.setTestConfigurationAllTrue();
  });

  describe('DMF getUploadUrl methods', () => {
    after(function () {
      nock.cleanAll();
    });

    it('Should throw a error response for getUploadUrl', async () => {
      const azureUrl = userFunctions.splitUrl(azureWriteUrl, '.com');

      nock(azureUrl.domain).post(azureUrl.endPoint).reply(200, '');

      await getUploadUrl(
        accessToken,
        azureWriteUrl,
        dailyForecastConfig.uniqueFileName,
        operationName,
      ).catch(errorResponse => {
        expect(errorResponse.message).to.equal(MESSAGES.DMF_CLIENT.BLOB_URL_FETCH_FAILED);
      });
    });
  });
});
