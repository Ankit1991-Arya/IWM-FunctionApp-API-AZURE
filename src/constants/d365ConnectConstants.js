/**
 * Constant file to keep all the constants related to D365 connection.
 * @author Aman Jain <c_amanjain@costco.com>
 */
const getD365Constant = async () => {
  return {
    //Common
    STATIC_FILE_NAMES: ['Manifest.xml', 'PackageHeader.xml'],
    D365_TIMEZONE: 'T00:00:00Z',
    LINE_NUMBER_SUFFIX: '.0000000000000000',
    SOD_D365_TIMEZONE: ' 00:00:00',
    //Bakery
    DAILY_FORECAST_BAKERY: {
      UNIQUE_FILENAME: 'CST_R62_DailyForecast',
      ROOT_FOLDER_PATH: 'bakery/updateDailyForecast',
      PERCENTAGE_XML_FILENAME: 'Day of Week Percentage Entity.xml',
      TRANS_XML_FILENAME: 'Day of Week Trans Entity.xml',
      PERCENTAGE_ENTITY: 'CST_DAYOFWEEKPERCENTAGEENTITY',
    },
    ADHOC_PRODUCTIONPLAN_BAKERY: {
      UNIQUE_FILENAME: 'AdhocproductionImport',
      CONFIRM_ROOT_FOLDER_PATH: 'bakery/updateAdhocProductionPlan/updateConfirmAdhocProductionPlan',
      COMPLETE_ROOT_FOLDER_PATH:
        'bakery/updateAdhocProductionPlan/updateCompleteAdhocProductionPlan',
      ADHOC_PRODUCTIONPLAN_XML_FILENAME: 'Adhoc Production.xml',
      ADHOC_PRODUCTIONPLAN_ENTITY: 'CST_ADHOCPRODUCTIONENTITY',
    },
    STARTOFDAY_NEXTDAYPRODUCTION_BAKERY: {
      UNIQUE_FILENAME: 'CST_R62_SOD_OFN',
      ROOT_FOLDER_PATH: 'bakery/updateStartOfDayNextDayProduction',
      ORDERFORNEXTDAY_XML_FILENAME: 'CST_OrderForNextDayEntity.xml',
      ORDERFORNEXTDAY_ENTITY: 'CST_ORDERFORNEXTDAYENTITY',
    },
    DAILY_NEXT_DAY_PRODUCTION_BAKERY: {
      UNIQUE_FILENAME: 'DailyProductionUpdate',
      ROOT_FOLDER_PATH: 'bakery/updateDailyNextDayProduction',
      PERCENTAGE_XML_FILENAME: 'CST_OrderForNextDayEntity.xml',
      PERCENTAGE_ENTITY: 'CST_ORDERFORNEXTDAYENTITY',
    },
    WEEKLY_FORECAST_BAKERY: {
      UNIQUE_FILENAME: 'RollingAvgUpdatePer',
      ROOT_FOLDER_PATH: 'bakery/updateWeeklyForecast',
      PERCENTAGE_XML_FILENAME: 'Rolling avg entity.xml',
      PERCENTAGE_ENTITY: 'CST_ROLLINGAVGENTITY',
    },
    MIX_AND_MATCH_FLAVOR_BAKERY: {
      UNIQUE_FILENAME: 'MixandMatch1',
      ROOT_FOLDER_PATH: 'bakery/updateMixAndMatchFlavor',
      MIX_AND_MATCH_FLAVOR_XML_FILENAME: 'Mix and Match Items.xml',
      MIX_AND_MATCH_FLAVOR_ENTITY: 'CST_MIXANDMATCHITEMSENTITY',
    },
    CONFIRM_SOD_PRODUCTION_BAKERY: {
      UNIQUE_FILENAME: 'CST_R62_SOD',
      ROOT_FOLDER_PATH: 'bakery/updateStartOfDayProduction',
      XML_FILENAME: 'Start of the day.xml',
      ENTITY: 'CST_STARTOFDAYENTITY',
    },
    SOD_CAKEPRODUCTION_BAKERY: {
      UNIQUE_FILENAME: 'CST_R62_SOD_CAKEORDER',
      ROOT_FOLDER_PATH: 'bakery/startOfDayCakeProduction',
      BACKUPLIST_XML_FILENAME: 'Cake Order Back up 2 Weeks Supply.xml',
      FREEZERLIST_XML_FILENAME: 'Start of the day.xml',
      BACKUPLIST_ENTITY: 'CST_CAKEORDERBACKUP2WEEKSSUPPLYTOTALENTITY',
    },
    DAILY_CAKE_PRODUCTION_BAKERY: {
      UNIQUE_FILENAME: 'CakeOrderUpdate',
      XMLFILENAME: 'CST_DailyProductionCakePullUpdateEntity.xml',
      FOLDERPATH: {
        rootFolderPath: descriptionStatus =>
          `bakery/DailyProductionCakePullUpdate${descriptionStatus}`,
      },
      FILEPATH: {
        rootFilePath: newFolderPath =>
          `${newFolderPath}/CST_DailyProductionCakePullUpdateEntity.xml`,
      },
      DESCRIPTIONSEQUENCEARRAY: {
        backup: 'BackUp',
      },
      CONFIRMACTIONTEXT: 'Confirm',
      COMPLETEACTIONTEXT: 'Complete',
      BACKUPITEMLISTTEXT: 'backUpItemList',
      FREEZERITEMLISTTEXT: 'freezerItemList',
      COMMUNICATIONNEEDSTEXT: 'communicationNeeds',
    },
    APPROVE_PICKLIST_BAKERY: {
      UNIQUE_FILENAME: 'AdhocSupplyPickList',
      ROOT_FOLDER_PATH: 'bakery/adhocApproveSupplyPickList',
      XML_FILENAME: 'ConsolidatedPicklist.xml',
      ENTITY: 'CST_CONSOLIDATEDPICKLISTENTITY',
    },
    DAILY_PRODUCTION_PLAN_BAKERY: {
      UNIQUE_FILENAME: 'DailyProductionImport',
      XMLFILENAME: 'CST_DailyProductionPullUpdateEntity.xml',
      ROOT_FOLDER_PATH: 'bakery/updateDailyProduction',
    },
    UPDATE_DND_BAKERY: {
      UNIQUE_FILENAME: 'DNDInventoryAdjustment',
      ROOT_FOLDER_PATH: 'bakery/updateDandD',
      HEADER_XML_FILENAME: 'Inventory adjustment headers.xml',
      ITEMLIST_XML_FILENAME: 'Inventory adjustment journal headers and lines V2.xml',
      HEADER_ENTITY: 'INVENTINVENTORYADJUSTMENTJOURNALHEADERENTITY',
      ITEMLIST_ENTITY: 'INVENTINVENTORYADJUSTMENTJOURNALENTRYV2ENTITY',
    },
    //ServiceDeli
    DAILY_PRODUCTION_PLAN_SERVICEDELI: {
      UNIQUE_FILENAME: 'ServiceDeliDailyProd',
      CONFIRM_ROOT_FOLDER_PATH:
        'serviceDeli/updateDailyProductionPlan/updateConfirmDailyProductionPlan',
      COMPLETE_ROOT_FOLDER_PATH:
        'serviceDeli/updateDailyProductionPlan/updateCompleteDailyProductionPlan',
      DAILY_PRODUCTION_PLAN_XML_FILENAME:
        'Daily Production Quantity Update Service Deli Entity.xml',
      DAILY_PRODUCTION_PLAN_ENTITY: 'CST_DAILYPRODUCTIONQTYUPDATESERVICEDELIENTITY',
    },
    APPROVE_SUPPLYPICKLIST_SERVICEDELI: {
      UNIQUE_FILENAME: 'ServiceDeliAdhocSupplyPickList',
      ROOT_FOLDER_PATH: 'serviceDeli/approveSupplyPickList',
      APPROVE_SUPPLYPICKLIST_XML_FILENAME: 'Consolidated Picklist.xml',
      APPROVE_SUPPLYPICKLIST_ENTITY: 'CST_SDCONSOLIDATEDPICKLISTENTITY',
    },
    ADHOC_PRODUCTION_PLAN_SERVICEDELI: {
      UNIQUE_FILENAME: 'ServiceDeliAdHocProd',
      XML_FILENAME: 'Adhoc Production Service Deli Entity.xml',
      CONFIRM_ROOT_FOLDER_PATH: 'serviceDeli/confirmAdHocProductionPlan',
      COMPLETE_ROOT_FOLDER_PATH: 'serviceDeli/completeAdHocProductionPlan',
      TRANS_ENTITY: 'CST_ADHOCPRODUCTIONSERVICEDELIENTITY',
    },
    DAILY_FORECAST_SERVICEDELI: {
      UNIQUE_FILENAME: 'CST_R63_DailyForecast',
      ROOT_FOLDER_PATH: 'serviceDeli/updateDailyForecast',
      PERCENTAGE_XML_FILENAME: 'Daily Forecast Percentage.xml',
      TRANS_XML_FILENAME: 'Daily Forecast Trans.xml',
      PERCENTAGE_ENTITY: 'CST_DAILYFORECASTPERCENTAGEENTITY',
      TRANS_ENTITY: 'CST_DAILYFORECASTTRANSENTITY',
    },
    START_OF_DAY_PRODUCTION_PLAN_SERVICEDELI: {
      UNIQUE_FILENAME: 'StartofDayUpdate',
      XML_FILENAME: 'Service Deli Start of Day Entity.xml',
      ROOT_FOLDER_PATH: `serviceDeli/startOfDayProductionPlanSOD`,
    },
    //FoodCourt
    APPROVE_PICKLIST_FOODCOURT: {
      UNIQUE_FILENAME: 'FCAdhocSupplyPicklist',
      ROOT_FOLDER_PATH: `foodCourt/approvePickList`,
      XML_FILENAME: 'Food Court Consolidated pick list.xml',
      ENTITY: 'CST_FCCONSOLIDATEDPICKLISTENTITY',
    },
    DAILY_PRODUCTION_FOODCOURT: {
      UNIQUE_FILENAME: 'CST_PrepScreenUpdate',
      CONFIRM_ROOT_FOLDER_PATH: 'foodCourt/confirmDailyProduction',
      COMPLETE_ROOT_FOLDER_PATH: 'foodCourt/completeDailyProduction',
      XML_FILENAME: 'Prep Screen.xml',
      ENTITY: 'CST_FCPREPSCREENENTITY',
    },
    START_OF_DAY_PRODUCTION_PLAN_FOODCOURT: {
      UNIQUE_FILENAME: 'CST_R88_StartofDay',
      ROOT_FOLDER_PATH: `foodCourt/updateStartOfDaySaveDayPlanSOD`,
      OVENBELTSIZE_ENTITY: 'CST_OVENBELTSIZETRANSENTITY',
      TOTALS_ENTITY: 'CST_FCSTARTOFDAYTOTALENTITY',
      ITEMLIST_ENTITY: 'CST_FCSTARTOFDAYTRANSENTITY',
      OVENBELTSIZE_XML_FILENAME: 'Daily forecast Oven Belt Size.xml',
      TOTALS_XML_FILENAME: 'Food Court Start of Day Total.xml',
      ITEMLIST_XML_FILENAME: 'Food Court Start of Day.xml',
    },
    DAILY_FORECAST_FOODCOURT: {
      UNIQUE_FILENAME: 'CST_R88_DailyForecast',
      ROOT_FOLDER_PATH: 'foodCourt/updateDailyForecast',
      DAILY_FORECAST_TOTAL_XML_FILENAME: 'Food Court Daily Forecast Total.xml',
      DAILY_FORECAST_OVEN_BELT_SIZE_XML_FILENAME: 'Daily forecast Oven Belt Size.xml',
      DAILY_FORECAST_TRANS_XML_FILENAME: 'Food Court Daily Forecast.xml',
      DAILY_FORECAST_OVEN_BELT_SIZE_ENTITY: 'CST_OVENBELTSIZETRANSENTITY',
      DAILY_FORECAST_TOTAL_ENTITY: 'CST_FCDAILYFORECASTTOTALENTITY',
      DAILY_FORECAST_TRANS_ENTITY: 'CST_FCDAILYFORECASTTRANSENTITY',
    },
  };
};

const D365_CONSTANT = await getD365Constant();

export default D365_CONSTANT;
