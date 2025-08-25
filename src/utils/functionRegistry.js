import processDailyForecastBakery from '../services/processFunctions/bakery/processDailyForecast.js';
import processUpdateAdhocProductionPlanBakery from '../services/processFunctions/bakery/processUpdateAdhocProductionPlan.js';
import processStartOfDayNextDayProductionBakery from '../services/processFunctions/bakery/processStartOfDayNextDayProduction.js';
import processDailyNextDayProductionBakery from '../services/processFunctions/bakery/processDailyNextDayProduction.js';
import processWeeklyForecastBakery from '../services/processFunctions/bakery/processWeeklyForecast.js';
import processMixAndMatchFlavorBakery from '../services/processFunctions/bakery/processMixAndMatchFlavor.js';
import processConfirmSODProductionBakery from '../services/processFunctions/bakery/processConfirmSODProduction.js';
import processStartOfDayCakeProductionBakery from '../services/processFunctions/bakery/processStartOfDayCakeProduction.js';
import processDailyCakeProductionBakery from '../services/processFunctions/bakery/processDailyCakeProduction.js';
import processApprovePickListBakery from '../services/processFunctions/bakery/processApprovePickList.js';
import processDailyProductionPlanBakery from '../services/processFunctions/bakery/processDailyProductionPlan.js';
import processDndItemStatusBakery from '../services/processFunctions/bakery/processDndItemStatus.js';

import processApprovePickListFoodCourt from '../services/processFunctions/foodCourt/processApprovePickList.js';
import processDailyProductionFoodCourt from '../services/processFunctions/foodCourt/processDailyProduction.js';
import processStartOfDayProductionPlanFoodCourt from '../services/processFunctions/foodCourt/processStartOfDayProductionPlan.js';
import processDailyForecastFoodCourt from '../services/processFunctions/foodCourt/processDailyForecast.js';

import processDailyProductionPlanServiceDeli from '../services/processFunctions/serviceDeli/processDailyProductionPlan.js';
import processApproveSupplyPickListServiceDeli from '../services/processFunctions/serviceDeli/processApproveSupplyPickList.js';
import processAdHocProductionPlanServiceDeli from '../services/processFunctions/serviceDeli/processAdHocProductionPlan.js';
import processDailyForecastServiceDeli from '../services/processFunctions/serviceDeli/processDailyForecast.js';
import processStartOfDayProductionPlanServiceDeli from '../services/processFunctions/serviceDeli/processStartOfDayProductionPlan.js';

const functionRegistry = {
  processDailyForecastBakery,
  processUpdateAdhocProductionPlanBakery,
  processStartOfDayNextDayProductionBakery,
  processDailyNextDayProductionBakery,
  processWeeklyForecastBakery,
  processMixAndMatchFlavorBakery,
  processConfirmSODProductionBakery,
  processStartOfDayCakeProductionBakery,
  processDailyCakeProductionBakery,
  processApprovePickListBakery,
  processDailyProductionPlanBakery,
  processDndItemStatusBakery,
  processApprovePickListFoodCourt,
  processDailyProductionFoodCourt,
  processStartOfDayProductionPlanFoodCourt,
  processDailyForecastFoodCourt,
  processDailyProductionPlanServiceDeli,
  processApproveSupplyPickListServiceDeli,
  processAdHocProductionPlanServiceDeli,
  processDailyForecastServiceDeli,
  processStartOfDayProductionPlanServiceDeli,
};

/**
 * Import all the functions related to DMF calls.
 * @author Aman Jain <c_amanjain@costco.com>
 * @description File to import all the functions related to DMF calls executed using
 *              azure service bus queue and export them using functionRegistry
 * @param {any} functionName Represent process function Name.
 * @returns {any} Represent the path of process function for invoking.
 */
export default function getProcessFunction(functionName) {
  return functionRegistry[functionName];
}
