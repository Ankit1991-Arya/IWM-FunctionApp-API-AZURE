/**
 * This file contains the unit test cases for the updatCosmosWithExecutionResponse file
 * @author c_vsubramanyam <c_vsubramanyam@costco.com>
 */
import chai from 'chai';
import {describe, it} from 'mocha';
import nock from 'nock';
import userFunctions from '../../../src/utils/userFunctions.js';
import businessEventsMockData from '../../mockData/common/updateCosmosWithExecutionResponseMockData.js';
import testConfig from '../../config/testconfig.js';
import config from '../../../src/config/config.js';
import {updateCosmosWithExecutionResponse} from '../../../src/services/common/updateCosmosWithExecutionResponse.js';
import jest from 'jest-mock';
import {cosmosDBService} from '../../../src/cosmosDataManager/cosmosServices.js';

const expect = chai.expect;
const d365Config = config.D365_CONFIG;
const baseD365Url = d365Config.BASEURL;
const dmfClient = d365Config.DMF_CLIENT;
const errorUrl = baseD365Url.concat(dmfClient.ERROR_URL);
const itemLevelErrorResponse = businessEventsMockData.ITEM_LEVEL_ERROR_RESPONSE;
const parentLevelErrorResponse = businessEventsMockData.PARENT_LEVEL_ERROR_RESPONSE;

const originalFetchDocument = cosmosDBService.fetchDocument;
const originalFetchDocumentByExecutionId = cosmosDBService.fetchDocumentByExecutionId;
const originalFetchDocumentByExecutionIdForItemWise =
  cosmosDBService.fetchDocumentByExecutionIdForItemWise;
testConfig.setTestConfigurationAllFalse();

describe('Business Events unit test cases', function () {
  this.timeout(20000);

  before(function () {
    testConfig.setTestConfigurationAllFalse();
  });

  after(function () {
    cosmosDBService.fetchDocument = originalFetchDocument;
    cosmosDBService.fetchDocumentByExecutionIdForItemWise =
      originalFetchDocumentByExecutionIdForItemWise;
    cosmosDBService.fetchDocumentByExecutionId = originalFetchDocumentByExecutionId;
    testConfig.setTestConfigurationAllTrue();
  });

  describe('Business Events unit testing', () => {
    after(function () {
      nock.cleanAll();
    });

    it('Should update cosmos with businss event response for Item level DMF', async () => {
      const errorListUrl = userFunctions.splitUrl(errorUrl, '.com');

      nock(errorListUrl.domain).post(errorListUrl.endPoint).reply(200, itemLevelErrorResponse);
      const message = businessEventsMockData.ITEM_LEVEL_RESPONSE;
      cosmosDBService.fetchDocumentByExecutionIdForItemWise = jest
        .fn()
        .mockReturnValue(businessEventsMockData.COSMOS_ITEM_LEVEL_RESPONSE);
      cosmosDBService.fetchDocument = jest
        .fn()
        .mockReturnValue(businessEventsMockData.COSMOS_ITEM_LEVEL_RESPONSE);
      const response = await updateCosmosWithExecutionResponse(message);
      expect(response).to.be.undefined;
    });

    it('Should update cosmos with businss event response for parent level DMF in failed', async () => {
      const errorListUrl = userFunctions.splitUrl(errorUrl, '.com');

      nock(errorListUrl.domain).post(errorListUrl.endPoint).reply(200, parentLevelErrorResponse);
      const message = businessEventsMockData.PARENT_LEVEL_FAILED_RESPONSE;
      cosmosDBService.fetchDocumentByExecutionId = jest
        .fn()
        .mockReturnValue(businessEventsMockData.COSMOS_PARENT_LEVEL_RESPONSE);
      const response = await updateCosmosWithExecutionResponse(message);
      expect(response).to.be.undefined;
    });

    it('Should update cosmos with businss event response for parent level DMF in success', async () => {
      const errorListUrl = userFunctions.splitUrl(errorUrl, '.com');

      nock(errorListUrl.domain).post(errorListUrl.endPoint).reply(200, []);
      const message = businessEventsMockData.PARENT_LEVEL_SUCCESS_RESPONSE;
      cosmosDBService.fetchDocumentByExecutionId = jest
        .fn()
        .mockReturnValue(businessEventsMockData.COSMOS_PARENT_LEVEL_RESPONSE);
      const response = await updateCosmosWithExecutionResponse(message);
      expect(response).to.be.undefined;
    });
  });
});
