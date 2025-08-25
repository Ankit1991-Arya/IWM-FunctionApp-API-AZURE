/**
 * Constant file to keep all the constants related to azure function
 * @author Aman Jain <c_amanjain@costco.com>
 */

const QUEUE_TRIGGER_FUNCTION_NAMES = {
  //Bakery
  BAKERY_DAILY_FORECAST: 'dailyForecastBakery',
  BAKERY_UPDATEADHOCPRODUCTION: 'adhocProductionPlanBakery',
  BAKERY_STARTOFDAYNEXTDAYPRODUCTION: 'startOfTheDayNextDayProductionBakery',
  BAKERY_DAILY_NEXT_DAY_PRODUCTION: 'dailyNextDayProductionBakery',
  BAKERY_WEEKLY_FORECAST: 'weeklyForecastBakery',
  BAKERY_MIX_AND_MATCH_FLAVOR: 'mixAndMatchFlavorBakery',
  BAKERY_CONFIRMSODPRODUCTION: 'confirmSODProductionBakery',
  BAKERY_SOD_CAKE_PRODUCTION: 'startOfDayCakeProductionBakery',
  BAKERY_DAILY_CAKE_PRODUCTION: 'dailyCakeProductionBakery',
  BAKERY_APPROVE_PICKLIST: 'approvePickListBakery',
  BAKERY_DAILY_PRODUCTION_PLAN: 'dailyProductionPlanBakery',
  BAKERY_UPDATE_DND: 'dndItemStatusBakery',
  //ServiceDeli
  SERVICEDELI_APPROVE_SUPPLYPICKLIST: 'approvePickListServiceDeli',
  SERVICEDELI_DAILY_PRODUCTION_PLAN: 'dailyProductionPlanServiceDeli',
  SERVICEDELI_DAILY_FORECAST: 'dailyForecastServiceDeli',
  SERVICE_DELI_START_OF_DAY_PRODUCTION_PLAN: 'startOfDayProductionPlanServiceDeli',
  SERVICEDELI_ADHOC_PRODUCTION_PLAN: 'adhocProductionPlanServiceDeli',
  //FoodCourt
  FOODCOURT_APPROVE_PICKLIST: 'approvePickListFoodCourt',
  FOODCOURT_DAILY_PRODUCTION: 'dailyProductionFoodCourt',
  FOOD_COURT_START_OF_DAY_PRODUCTION_PLAN: 'startOfDayProductionPlanFoodCourt',
  FOODCOURT_DAILY_FORECAST: 'dailyForecastFoodCourt',
};

export default QUEUE_TRIGGER_FUNCTION_NAMES;
