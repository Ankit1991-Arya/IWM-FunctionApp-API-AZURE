/**
 * This is file which contains the negative unit test cases for dmf d365DMFCalls common method.
 * @author Aman Jain <c_amanjain@costco.com>
 */
import chai from 'chai';
import {describe, it} from 'mocha';
import testConfig from '../../config/testconfig.js';
import nock from 'nock';
import config from '../../../src/config/config.js';
import userFunctions from '../../../src/utils/userFunctions.js';
import processDMFOperations from '../../../src/dmfDataManager/d365Calls/d365DMFCalls.js';
import generateAccessToken from '../../../src/utils/generateAccessTokenD365.js';
import dailyForecastMockResponse from '../../mockData/bakery/dailyForecastMockData.js';
import d365ConfigConstants from '../../../src/utils/constantsConfig.js';
import {getFolderDetails} from '../../../src/dmfDataManager/fileOperationMethods.js';

const accessToken = await generateAccessToken();
const expect = chai.expect;
const d365Config = config.D365_CONFIG;
const baseD365Url = d365Config.BASEURL;
const dmfClient = d365Config.DMF_CLIENT;
const notifyUrl = baseD365Url.concat(dmfClient.NOTIFY_URL);
const azureWriteUrl = baseD365Url.concat(dmfClient.AZURE_WRITE_URL);
const operationName = 'D365DMFCallsUnitTesting';
const dailyForecastConfig = d365ConfigConstants.dailyForecastBakeryConfig();
const getFolderInfo = await getFolderDetails(
  dailyForecastConfig.uniqueFileName,
  dailyForecastConfig.dayOfWeekFolderPath,
  dailyForecastMockResponse.DAILY_FORECAST_PARAMS.adjustDailyParams,
);

testConfig.setTestConfigurationAllFalse();

describe('Common DMF d365DMFCalls method unit test case', () => {
  before(function () {
    testConfig.setTestConfigurationAllFalse();
  });

  after(function () {
    testConfig.setTestConfigurationAllTrue();
  });

  describe('DMF d365calls methods', () => {
    after(function () {
      nock.cleanAll();
    });

    it('Should give a error response for dmfD365Calls', async () => {
      const getUploadResponse = dailyForecastMockResponse.COMMON_RESPONSE_DATA.GET_UPLOAD_RESPONSE;
      const importPackageResponse =
        dailyForecastMockResponse.COMMON_RESPONSE_DATA.IMPORT_PACAKAGE_RESPONSE;
      const azureUrl = userFunctions.splitUrl(azureWriteUrl, '.com');
      const importUrl = userFunctions.splitUrl(notifyUrl, '.com');
      const blobUrl = userFunctions.splitUrl(JSON.parse(getUploadResponse.value).BlobUrl, '.net');

      nock(azureUrl.domain).post(azureUrl.endPoint).reply(200, getUploadResponse);
      nock(blobUrl.domain).put(blobUrl.endPoint).reply(201);
      nock(importUrl.domain).post(importUrl.endPoint).reply(200, importPackageResponse);

      const response = await processDMFOperations(
        operationName,
        accessToken,
        dailyForecastMockResponse.DAILY_FORECAST_PARAMS.adjustDailyParams.site,
        getFolderInfo.destinationZipPath,
        dailyForecastConfig.uniqueFileName,
      );
      expect(response).to.have.all.keys('error', 'status');
      expect(response).to.have.property('error');
      expect(response.status).to.equal('Error');
    });
  });
});
