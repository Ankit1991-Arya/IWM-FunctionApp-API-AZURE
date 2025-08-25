/**
 * This is file which contains the unit test cases for cosmos service.
 * @author Aman Jain <c_amanjain@costco.com>
 */
import {describe, it} from 'mocha';
import chai from 'chai';
import {cosmosDBService} from '../../src/cosmosDataManager/cosmosServices.js';
import MESSAGES_FUNCTIONS from '../../src/constants/messageFunctionConstants.js';
import generateAccessToken from '../../src/utils/generateAccessTokenD365.js';
import ExpectedResponse from '../mockData/bakery/dailyCakeProductionMockData.js';
import ExpectedResponseAdhoc from '../mockData/serviceDeli/adhocProductionPlanMockData.js';
import ExpectedResponseDailyProduction from '../mockData/bakery/dailyProductionPlanBakeryMockData.js';

const accessToken = await generateAccessToken();
const expect = chai.expect;
const failedMessage = MESSAGES_FUNCTIONS.COSMOS_OPERATION_VALIDATION_FAILED.message(
  'Update Document execution status',
  'Unique Id',
);
describe('Cosmos Service', () => {
  it('UpdateExecutionId method should throw an error when passing parameter is empty', async () => {
    const task = {
      data: '',
      accessToken: accessToken,
      operationName: 'bakeryCakeOrderDailyProductionUpdate',
      correlationId: '745c2ba3-654c-4cbc-89ce-9768bec08a12',
      executeFunctionName: 'processDailyCakeProductionBakery',
    };
    expect(() => cosmosDBService.updateExecutionId(task, '')).to.throw(failedMessage);
  });

  it('UpdateExecutionId method should give result with valid parameters for cake order daily production plan', async () => {
    const task = {
      data: ExpectedResponse.CAKE_ORDER_DAILY_PRODUCTION_PARAM.dailyCakeProductionParam,
      accessToken: accessToken,
      operationName: 'bakeryCakeOrderDailyProductionUpdate',
      executeFunctionName: 'processDailyCakeProductionBakery',
      isExecutionIdAtItemLevel: true,
    };
    const executionId = 'CakeOrderUpdate-2024-07-11T07:09:02-D5B50B96BD944D1AAC18AD161821063A';
    expect(async () => {
      cosmosDBService.updateExecutionId(task, executionId);
    }).to.not.throw();
  });

  it('UpdateExecutionId method should give result with valid parameters for adhoc production plan', async () => {
    const task = {
      data: ExpectedResponseAdhoc.ADHOC_PRODUCTION_PLAN_PARAMS.adhocProductionPlan,
      accessToken: accessToken,
      operationName: 'sdUpdateAdhocProductionPlanUnitTesting',
      executeFunctionName: 'processAdHocProductionPlanServiceDeli',
      isExecutionIdAtItemLevel: true,
    };
    const executionId = 'ServiceDeliAdHocProd-2024-07-17T03:47:35-9F66A8CA7B894BE390523F888F02CEDD';
    expect(async () => {
      cosmosDBService.updateExecutionId(task, executionId);
    }).to.not.throw();
  });

  it('UpdateExecutionId method should give result with valid parameters for daily production plan', async () => {
    const task = {
      data: ExpectedResponseDailyProduction.DAILY_PRODUCTION_PLAN_PARAMS.dailyProductionPlanParams,
      accessToken: accessToken,
      operationName: 'updateDailyProduction',
      executeFunctionName: 'processDailyProductionPlanBakery',
      isExecutionIdAtItemLevel: true,
      isProductionPlan: true,
    };
    const executionId =
      'DailyProductionImport-2024-07-15T08:32:30-7C192C452FBB417E98A5D02E1C9C9C35';
    expect(async () => {
      cosmosDBService.updateExecutionId(task, executionId);
    }).to.not.throw();
  });
});
