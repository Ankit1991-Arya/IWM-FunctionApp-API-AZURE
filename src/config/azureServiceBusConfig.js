import MESSAGES from '../constants/messagesConstants.js';
import getAppConfigValue from '../utils/appConfigUtils.js';
import userFunctions from '../utils/userFunctions.js';

if (process.env['NODE_ENV'] === 'DEVELOPMENT') {
  process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
}
const SERVICEBUS_CONNECTION_STRING = await getAppConfigValue('serviceBusConnection');
/**
 * Config file to keep all the constants related to azure service bus connection.
 * @author Aman Jain <c_amanjain@costco.com>
 */
const getASBConfig = async () => {
  if (userFunctions.isEmpty(SERVICEBUS_CONNECTION_STRING)) {
    throw new Error(MESSAGES.COMMON.AZURE_SERVICE_BUS_CONNECTION_FETCH_FAILED);
  }
  return {
    CONNECTION_NAME: SERVICEBUS_CONNECTION_STRING,
    QUEUE_NAMES: {
      //Bakery
      ASB_DAILYFORECAST_BAKERY: await getAppConfigValue('bakerydailyforecastQueue'),
      ASB_ADHOC_PRODUCTION_BAKERY: await getAppConfigValue('updateAdhocProductionQueue'),
      ASB_STARTOFDAYNEXTDAYPRODUCTION_BAKERY: await getAppConfigValue(
        'bakeryStartOfDayNextDayProductionQueue',
      ),
      ASB_DAILYNEXTDAYPRODUCTION_BAKERY: await getAppConfigValue(
        'confirmDailyNextDayProductionQueue',
      ),
      ASB_WEEKLYFORECAST_BAKERY: await getAppConfigValue('weeklyForeCastQueue'),
      ASB_MIXANDMATCHFLAVOR_BAKERY: await getAppConfigValue('bakeryMixAndMatchFlavorQueue'),
      ASB_CONFIRMSODPRODUCTION_BAKERY: await getAppConfigValue('bakeryStartOfDayQueue'),
      ASB_STARTOFDAYCAKEPRODUCTION_BAKERY: await getAppConfigValue('bakerySODCakeProductionQueue'),
      ASB_DAILYCAKEPRODUCTION_BAKERY: await getAppConfigValue(
        'cakeOrderDailyProductionUpdateQueue',
      ),
      ASB_APPROVEPICKLIST_BAKERY: await getAppConfigValue('adHocApproveQueue'),
      ASB_DAILYPRODUCTIONPLAN_BAKERY: await getAppConfigValue('confirmDailyProductionQueue'),
      ASB_UPDATEDND_BAKERY: await getAppConfigValue('bakeryUpdateDNDQueue'),
      //ServiceDeli
      ASB_ADHOCPRODUCTIONPLAN_SERVICEDELI: await getAppConfigValue('sdAdHocProductionPlanQueue'),
      ASB_DAILY_PRODUCTION_PLAN_SERVICEDELI: await getAppConfigValue(
        'serviceDeliDailyProductionQueue',
      ),
      ASB_APPROVEPICKLIST_SERVICEDELI: await getAppConfigValue(
        'serviceDeliAdhocSupplyPickListApproveQueue',
      ),
      ASB_DAILYFORECAST_SERVICEDELI: await getAppConfigValue('serviceDeliDailyForecastQueue'),
      ASB_STARTOFDAYPRODUCTIONPLAN_SERVICEDELI: await getAppConfigValue(
        'serviceDeliSaveDayPlanQueue',
      ),
      //FoodCourt
      ASB_APPROVEPICKLIST_FOODCOURT: await getAppConfigValue('foodCourtApprovePickListQueue'),
      ASB_DAILYPRODUCTION_FOODCOURT: await getAppConfigValue('foodCourtDailyProductionQueue'),
      ASB_STARTOFDAYPRODUCTIONPLAN_FOODCOURT: await getAppConfigValue('foodCourtSaveDayPlanQueue'),
      ASB_DAILYFORECAST_FOODCOURT: await getAppConfigValue('confirmDailyForecastingFoodCourtQueue'),
      //Common
      ASB_STATUS_QUEUE: await getAppConfigValue('asbStatusQueue'),
    },
    ASB_TOPIC_CONFIG: {
      SUBSCRIBE_PROCESS_BUSINESS_EVENTS: 'subscribeAndProcessBusinessEvents',
      CONNECTION: await getAppConfigValue('businessEventsConnection'),
      TOPIC_NAME: await getAppConfigValue('businessEventsTopic'),
      SUBSCRIPTION_NAME: await getAppConfigValue('businessEventsSubscription'),
    },
  };
};

const ASB_CONFIG = await getASBConfig();

export default ASB_CONFIG;
