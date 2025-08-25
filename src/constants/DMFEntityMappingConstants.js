/**
 * @author Subramanyam <c_vsubramanyam@costco.com>
 * @description Maps API detals with the API name
 * @returns {Promise<any>}
 */
import getAppConfigValue from '../utils/appConfigUtils.js';

const getDMFEntityMapping = async () => {
  return {
    UPDATE_DND_BAKERY: {
      QueueName: await getAppConfigValue('bakeryUpdateDNDQueue'),
      DMFType: 'ItemWise',
      successKeys: ['Status', 'Reason'],
      successValues: ['APPROVED', ''],
      failedKeys: ['Status', 'Reason'],
      failedValues: ['REJECTED', 'd365Reason'],
      itemIdIndex: 0,
    },
    WEEKLY_FORECASTING_BAKERY: {
      QueueName: await getAppConfigValue('weeklyForeCastQueue'),
      DMFType: 'ParentLevel',
      findBy: 'ItemId',
      itemIdIndex: 0,
    },
    DAILY_FORECASTING_BAKERY: {
      QueueName: await getAppConfigValue('bakerydailyforecastQueue'),
      DMFType: 'ParentLevel',
      findBy: 'ItemId',
      itemIdIndex: 0,
    },
    APPROVE_PICK_LIST_BAKERY: {
      QueueName: await getAppConfigValue('adHocApproveQueue'),
      DMFType: 'ItemWise',
      successKeys: ['reason', 'status', 'isSynced', 'AdhocApprovalStatus'],
      successValues: ['', 'Posted', true, 'Posted'],
      failedKeys: ['reason', 'status', 'AdhocApprovalStatus'],
      failedValues: ['d365Reason', 'Failed', 'Failed'],
      itemIdIndex: 1,
      findBy: 'RMItemID',
    },
    UPDATE_SOD_BAKERY: {
      QueueName: await getAppConfigValue('bakeryStartOfDayQueue'),
      DMFType: 'ParentLevel',
      findBy: 'ItemId',
      itemIdIndex: 1,
    },
    SOD_NEXT_DAY_BAKERY: {
      QueueName: await getAppConfigValue('bakeryStartOfDayNextDayProductionQueue'),
      DMFType: 'ParentLevel',
      findBy: 'ItemNumber',
      itemIdIndex: 0,
    },
    SOD_CAKE_PRODUCTION_BAKERY: {
      QueueName: await getAppConfigValue('bakerySODCakeProductionQueue'),
      DMFType: 'ParentLevel',
      findBy: 'ItemNumber',
      itemIdIndex: 0,
    },
    CONFIRM_DAILY_PRODUCTION_BAKERY: {
      QueueName: await getAppConfigValue('confirmDailyProductionQueue'),
      DMFType: 'ItemWise',
      successKeys: ['isFailed', 'inProgress', 'reason'],
      successValues: ['No', 'No', ''],
      failedKeys: ['isFailed', 'inProgress', 'reason'],
      failedValues: ['Yes', 'No', 'd365Reason'],
      itemIdIndex: 0,
    },
    CONFIRM_DAILY_NEXT_DAY_BAKERY: {
      QueueName: await getAppConfigValue('confirmDailyNextDayProductionQueue'),
      DMFType: 'itemWise',
      successKeys: ['inProgress', 'isFailed', 'reason'],
      successValues: [false, false, ''],
      failedKeys: ['inProgress', 'isFailed', 'reason'],
      failedValues: [false, true, 'd365Reason'],
      itemIdIndex: 0,
    },
    CONFIRM_DAILY_CAKE_BAKERY: {
      QueueName: await getAppConfigValue('cakeOrderDailyProductionUpdateQueue'),
      DMFType: 'itemWise',
      successKeys: ['isSynced', 'isUpdatedInMiddleware'],
      successValues: [true, false],
      failedKeys: ['Status', 'Reason', 'isFailed'],
      failedValues: ['Failed', 'd365Reason', true],
      itemIdIndex: 0,
    },
    UPDATE_MIX_MATCH_BAKERY: {
      QueueName: await getAppConfigValue('bakeryMixAndMatchFlavorQueue'),
      DMFType: 'ParentLevel',
      findBy: 'ItemId',
      itemIdIndex: 0,
    },
    UPDATE_ADHOC_PRODUCTION_PLAN_BAKERY: {
      QueueName: await getAppConfigValue('updateAdhocProductionQueue'),
      DMFType: 'ItemWise',
      successKeys: ['d365Status', 'failureReason'],
      successValues: ['Success', ''],
      failedKeys: ['d365Status', 'failureReason'],
      failedValues: ['Failed', 'd365Reason'],
      itemIdIndex: 0,
    },
    CONFIRM_DAILY_FORECASTING_SERVICE_DELI: {
      QueueName: await getAppConfigValue('serviceDeliDailyForecastQueue'),
      DMFType: 'ParentLevel',
      findBy: 'ItemId',
      itemIdIndex: 0,
    },
    SAVE_DAY_PLAN_SERVICE_DELI: {
      QueueName: await getAppConfigValue('serviceDeliSaveDayPlanQueue'),
      DMFType: 'ParentLevel',
      findBy: 'ItemId',
      itemIdIndex: 4,
    },
    APPROVE_PICK_LIST_SERVICE_DELI: {
      QueueName: await getAppConfigValue('serviceDeliAdhocSupplyPickListApproveQueue'),
      DMFType: 'ItemWise',
      successKeys: ['reason', 'status', 'isSynced', 'AdhocApprovalStatus'],
      successValues: ['', 'Posted', true, 'Posted'],
      failedKeys: ['reason', 'status', 'AdhocApprovalStatus'],
      failedValues: ['d365Reason', 'Failed', 'Failed'],
      itemIdIndex: 1,
      findBy: 'RMItemID',
    },
    UPDATE_DAILY_PRODUCTION_PLAN_SERVICE_DELI: {
      QueueName: await getAppConfigValue('serviceDeliDailyProductionQueue'),
      DMFType: 'ItemWise',
      successKeys: ['inProgress', 'd365Status'],
      successValues: ['False', 'Success'],
      failedKeys: ['inProgress', 'd365Status', 'reason'],
      failedValues: ['False', 'Failed', 'd365Reason'],
      itemIdIndex: 0,
    },
    UPDATE_ADHOC_PRODUCTION_PLAN_SERVICE_DELI: {
      QueueName: await getAppConfigValue('sdAdHocProductionPlanQueue'),
      DMFType: 'ItemWise',
      successKeys: ['inProgress', 'd365Status', 'failureReason'],
      successValues: ['False', false, ''],
      failedKeys: ['inProgress', 'd365Status', 'failureReason'],
      failedValues: ['False', true, 'd365Reason'],
      itemIdIndex: 0,
    },
    CONFIRM_DAILY_FORECASTING_FOOD_COURT: {
      QueueName: await getAppConfigValue('confirmDailyForecastingFoodCourtQueue'),
      DMFType: 'ParentLevel',
      findBy: 'itemNo',
      itemIdIndex: 5,
    },
    UPDATE_DAILY_PRODUCTION_PLAN_FOOD_COURT: {
      QueueName: await getAppConfigValue('foodCourtDailyProductionQueue'),
      DMFType: 'ItemWise',
      successKeys: ['inProgress', 'd365Status', 'reason'],
      successValues: [false, false, ''],
      failedKeys: ['inProgress', 'd365Status', 'reason'],
      failedValues: [false, true, 'd365Reason'],
      itemIdIndex: 5,
    },
    SAVE_DAY_PLAN_FOOD_COURT: {
      QueueName: await getAppConfigValue('foodCourtSaveDayPlanQueue'),
      DMFType: 'ParentLevel',
      findBy: 'itemNo',
      itemIdIndex: 5,
    },
    APPROVE_PICK_LIST_FOOD_COURT: {
      QueueName: await getAppConfigValue('foodCourtApprovePickListQueue'),
      DMFType: 'ItemWise',
      successKeys: ['status', 'reason'],
      successValues: ['Posted', 'Succeed'],
      failedKeys: ['status', 'reason'],
      failedValues: ['Failed', 'd365Reason'],
      itemIdIndex: 2,
      findBy: 'ItemID',
    },
  };
};

const DMF_ENTITY_MAPPING = await getDMFEntityMapping();

export default DMF_ENTITY_MAPPING;
