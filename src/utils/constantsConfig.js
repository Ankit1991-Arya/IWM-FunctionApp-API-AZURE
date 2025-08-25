import D365_CONFIG from '../constants/d365ConnectConstants.js';

/**
 * DMF Client Services related d365 common config file
 * @author Aman Jain <c_amanjain@costco.com>
 */
const d365ConfigConstants = {
  /**
   *  Mainly used to return D365 DMF package static files.
   * @author Aman Jain <c_amanjain@costco.com>
   * @returns {string[]} Represent static files in string array
   */
  staticFiles: () => {
    return {
      staticFileNames: D365_CONFIG.STATIC_FILE_NAMES,
    };
  },
  /**
   *  Mainly used to return bakery daily forecast api d365 configs.
   * @author Aman Jain <c_amanjain@costco.com>
   */
  dailyForecastBakeryConfig: () => {
    const dailyForecastConfig = D365_CONFIG.DAILY_FORECAST_BAKERY;
    return {
      uniqueFileName: dailyForecastConfig.UNIQUE_FILENAME,
      dayOfWeekFolderPath: dailyForecastConfig.ROOT_FOLDER_PATH,
      dayOfWeekTransXmlFileName: dailyForecastConfig.TRANS_XML_FILENAME,
      dayOfWeekTransFilePath: `${dailyForecastConfig.ROOT_FOLDER_PATH}/${dailyForecastConfig.TRANS_XML_FILENAME}`,
      dayOfWeekPercentageFilePath: `${dailyForecastConfig.ROOT_FOLDER_PATH}/${dailyForecastConfig.PERCENTAGE_XML_FILENAME}`,
      dayOfWeekPercentageXmlFileName: dailyForecastConfig.PERCENTAGE_XML_FILENAME,
      percentageEntity: dailyForecastConfig.PERCENTAGE_ENTITY,
    };
  },
  /**
   *  Mainly used to return bakery adhoc production plan api d365 configs.
   * @author B Govinda Narendra <c_bnarendra@costco.com>
   */
  updateAdhocProductionPlanBakeryConfig: () => {
    const updateAdhocProductionPlanConfig = D365_CONFIG.ADHOC_PRODUCTIONPLAN_BAKERY;
    const completeRootFolder = updateAdhocProductionPlanConfig.COMPLETE_ROOT_FOLDER_PATH;

    return {
      uniqueFileName: updateAdhocProductionPlanConfig.UNIQUE_FILENAME,

      extractedConfirmAdhocProductionPlanFolderPath:
        updateAdhocProductionPlanConfig.CONFIRM_ROOT_FOLDER_PATH,

      extractedCompleteAdhocProductionPlanFolderPath:
        updateAdhocProductionPlanConfig.COMPLETE_ROOT_FOLDER_PATH,

      confirmUpdateAdhocProductionPlanFilePath: `${updateAdhocProductionPlanConfig.CONFIRM_ROOT_FOLDER_PATH}/${updateAdhocProductionPlanConfig.ADHOC_PRODUCTIONPLAN_XML_FILENAME}`,
      confirmUpdateAdhocProductionPlanXmlFileName:
        updateAdhocProductionPlanConfig.ADHOC_PRODUCTIONPLAN_XML_FILENAME,

      completeUpdateAdhocProductionPlanFilePath: `${completeRootFolder}/${updateAdhocProductionPlanConfig.ADHOC_PRODUCTIONPLAN_XML_FILENAME}`,
      completeUpdateAdhocProductionPlanXmlFileName:
        updateAdhocProductionPlanConfig.ADHOC_PRODUCTIONPLAN_XML_FILENAME,

      updateAdhocProductionPlanEntity: updateAdhocProductionPlanConfig.ADHOC_PRODUCTIONPLAN_ENTITY,
    };
  },
  /**
   *  This objext is used to return the bakery start of day next day production d365 configs.
   * @author B Govinda Narendra <c_bnarendra@costco.com>
   */
  startOfDayNextDayProductionBakeryConfig: () => {
    const startOfDayNextDayProductionConfig = D365_CONFIG.STARTOFDAY_NEXTDAYPRODUCTION_BAKERY;
    return {
      uniqueFileName: startOfDayNextDayProductionConfig.UNIQUE_FILENAME,
      extractedStartOfDayNextDayProductionFolderPath:
        startOfDayNextDayProductionConfig.ROOT_FOLDER_PATH,
      startOfDayNextDayProductionFilePath: `${startOfDayNextDayProductionConfig.ROOT_FOLDER_PATH}/${startOfDayNextDayProductionConfig.ORDERFORNEXTDAY_XML_FILENAME}`,
      startOfDayNextDayProductionXmlFileName:
        startOfDayNextDayProductionConfig.ORDERFORNEXTDAY_XML_FILENAME,
      startOfDayNextDayProductionEntity: startOfDayNextDayProductionConfig.ORDERFORNEXTDAY_ENTITY,
    };
  },
  /**
   *  Mainly used to return servicedeli approve supply picklist api d365 configs.
   * @author B Govinda Narendra <c_bnarendra@costco.com>
   */
  approveSupplyPickListServiceDeliConfig: () => {
    const approveSupplyPickListConfig = D365_CONFIG.APPROVE_SUPPLYPICKLIST_SERVICEDELI;
    return {
      uniqueFileName: approveSupplyPickListConfig.UNIQUE_FILENAME,
      approveSupplyPickListFolderPath: approveSupplyPickListConfig.ROOT_FOLDER_PATH,
      approveSupplyPickListXmlFileName:
        approveSupplyPickListConfig.APPROVE_SUPPLYPICKLIST_XML_FILENAME,
      approveSupplyPickListFilePath: `${approveSupplyPickListConfig.ROOT_FOLDER_PATH}/${approveSupplyPickListConfig.APPROVE_SUPPLYPICKLIST_XML_FILENAME}`,
      approveSupplyPickListEntity: approveSupplyPickListConfig.APPROVE_SUPPLYPICKLIST_ENTITY,
    };
  },

  /**
   *  Mainly used to return servicedeli daily production plan api d365 configs.
   * @author B Govinda Narendra <c_bnarendra@costco.com>
   */
  dailyProductionPlanServiceDeliConfig: () => {
    const dailyProductionPlanConfig = D365_CONFIG.DAILY_PRODUCTION_PLAN_SERVICEDELI;

    const confirmRootFolder = dailyProductionPlanConfig.CONFIRM_ROOT_FOLDER_PATH;

    const completeRootFolder = dailyProductionPlanConfig.COMPLETE_ROOT_FOLDER_PATH;

    return {
      uniqueFileName: dailyProductionPlanConfig.UNIQUE_FILENAME,

      extractedConfirmDailyProductionPlanFolderPath:
        dailyProductionPlanConfig.CONFIRM_ROOT_FOLDER_PATH,

      confirmUpdateDailyProductionPlanFilePath: `${confirmRootFolder}/${dailyProductionPlanConfig.DAILY_PRODUCTION_PLAN_XML_FILENAME}`,

      confirmUpdateDailyProductionPlanXmlFileName:
        dailyProductionPlanConfig.DAILY_PRODUCTION_PLAN_XML_FILENAME,

      extractedCompleteDailyProductionPlanFolderPath:
        dailyProductionPlanConfig.COMPLETE_ROOT_FOLDER_PATH,

      completeUpdateDailyProductionPlanFilePath: `${completeRootFolder}/${dailyProductionPlanConfig.DAILY_PRODUCTION_PLAN_XML_FILENAME}`,

      completeUpdateDailyProductionPlanXmlFileName:
        dailyProductionPlanConfig.DAILY_PRODUCTION_PLAN_XML_FILENAME,

      updateDailyProductionPlanEntity: dailyProductionPlanConfig.DAILY_PRODUCTION_PLAN_ENTITY,
    };
  },

  /**
  Mainly used to return bakery daily next day production api d365 configs.
   * @author Ankit Kumar <c_akumarm@costco.com>
  */
  dailyNextDayProductionBakeryConfig: () => {
    const dailyNextDayProductionConfig = D365_CONFIG.DAILY_NEXT_DAY_PRODUCTION_BAKERY;
    return {
      uniqueFileName: dailyNextDayProductionConfig.UNIQUE_FILENAME,
      dailyNextDayProductionFolderPath: dailyNextDayProductionConfig.ROOT_FOLDER_PATH,
      dailyNextDayProductionPercentageXmlFileName: `${dailyNextDayProductionConfig.ROOT_FOLDER_PATH}/${dailyNextDayProductionConfig.PERCENTAGE_XML_FILENAME}`,
      dailyNextDayProductionPercentageEntity: dailyNextDayProductionConfig.PERCENTAGE_ENTITY,
    };
  },
  /**
   Mainly used to return bakery weekly forecasting api d365 configs
   * @author Ankit Kumar <c_akumarm@costco.com>
   */
  weeklyForecastBakeryConfig: () => {
    const weeklyForecastConfig = D365_CONFIG.WEEKLY_FORECAST_BAKERY;
    return {
      weeklyForecastingUniqueFileName: weeklyForecastConfig.UNIQUE_FILENAME,
      weeklyForecastingRootPath: weeklyForecastConfig.ROOT_FOLDER_PATH,
      weeklyForecastingXmlFileName: `${weeklyForecastConfig.ROOT_FOLDER_PATH}/${weeklyForecastConfig.PERCENTAGE_XML_FILENAME}`,
      weeklyPercentageEntity: weeklyForecastConfig.PERCENTAGE_ENTITY,
    };
  },
  /**
   *  Mainly used to return bakery mix and match flavor api d365 configs.
   * @author Fathima S <c_fs@costco.com>
   */
  mixAndMatchFlavorBakeryConfig: () => {
    const mixAndMatchFlavorConfig = D365_CONFIG.MIX_AND_MATCH_FLAVOR_BAKERY;
    return {
      uniqueFileName: mixAndMatchFlavorConfig.UNIQUE_FILENAME,
      mixAndMatchFlavorFolderPath: mixAndMatchFlavorConfig.ROOT_FOLDER_PATH,
      mixAndMatchFlavorXmlFileName: mixAndMatchFlavorConfig.MIX_AND_MATCH_FLAVOR_XML_FILENAME,
      mixAndMatchFlavorFilePath: `${mixAndMatchFlavorConfig.ROOT_FOLDER_PATH}/${mixAndMatchFlavorConfig.MIX_AND_MATCH_FLAVOR_XML_FILENAME}`,
      mixAndMatchFlavorEntity: mixAndMatchFlavorConfig.MIX_AND_MATCH_FLAVOR_ENTITY,
    };
  },
  /**
  Mainly used to return bakery sod production api d365 configs.
   * @author Shishir Katiyar <c_skatiyar@costco.com>
  */
  confirmSODProductionBakeryConfig: () => {
    const confirmSODProductionConfig = D365_CONFIG.CONFIRM_SOD_PRODUCTION_BAKERY;
    return {
      uniqueFileName: confirmSODProductionConfig.UNIQUE_FILENAME,
      rootFolderPath: confirmSODProductionConfig.ROOT_FOLDER_PATH,
      xmlFileName: confirmSODProductionConfig.XML_FILENAME,
      filePath: `${confirmSODProductionConfig.ROOT_FOLDER_PATH}/${confirmSODProductionConfig.XML_FILENAME}`,
      entity: confirmSODProductionConfig.ENTITY,
    };
  },
  /**
   *  Mainly used to return bakery start of day cake production api d365 configs.
   * @author Fathima S <c_fs@costco.com>
   */
  startOfDayCakeProductionBakeryConfig: () => {
    const sodCakeProductionConfig = D365_CONFIG.SOD_CAKEPRODUCTION_BAKERY;
    return {
      uniqueFileName: sodCakeProductionConfig.UNIQUE_FILENAME,
      sodCakeProductionFolderPath: sodCakeProductionConfig.ROOT_FOLDER_PATH,
      backUpItemListFilePath: `${sodCakeProductionConfig.ROOT_FOLDER_PATH}/${sodCakeProductionConfig.BACKUPLIST_XML_FILENAME}`,
      backUpItemListXmlFileName: sodCakeProductionConfig.BACKUPLIST_XML_FILENAME,
      freezerItemListFilePath: `${sodCakeProductionConfig.ROOT_FOLDER_PATH}/${sodCakeProductionConfig.FREEZERLIST_XML_FILENAME}`,
      freezerItemListXmlFileName: sodCakeProductionConfig.FREEZERLIST_XML_FILENAME,
      backUpListEntity: sodCakeProductionConfig.BACKUPLIST_ENTITY,
    };
  },
  /**
   *  Mainly used to return bakery daily cake production api d365 configs.
   * @author Aman Bhardwaj <c_amanbhardwaj@costco.com>
   */
  dailyCakeProductionBakeryConfig: () => {
    const dailyCakeProductionConfig = D365_CONFIG.DAILY_CAKE_PRODUCTION_BAKERY;
    return {
      uniqueFileName: dailyCakeProductionConfig.UNIQUE_FILENAME,
      folderPath: dailyCakeProductionConfig.FOLDERPATH,
      filePath: dailyCakeProductionConfig.FILEPATH,
      xmlFileName: dailyCakeProductionConfig.XMLFILENAME,
      descriptionSequenceArray: dailyCakeProductionConfig.DESCRIPTIONSEQUENCEARRAY,
      confirmActionText: dailyCakeProductionConfig.CONFIRMACTIONTEXT,
      completeActionText: dailyCakeProductionConfig.COMPLETEACTIONTEXT,
      backUpItemListText: dailyCakeProductionConfig.BACKUPITEMLISTTEXT,
      freezerItemListText: dailyCakeProductionConfig.FREEZERITEMLISTTEXT,
      communicationNeedsText: dailyCakeProductionConfig.COMMUNICATIONNEEDSTEXT,
    };
  },
  /**
   *  Mainly used to return bakery approve picklist api d365 configs.
   * @author Shishir Katiyar <c_skatiyar@costco.com>
   */
  approvePickListBakeryConfig: () => {
    const approvePickListConfig = D365_CONFIG.APPROVE_PICKLIST_BAKERY;
    return {
      uniqueFileName: approvePickListConfig.UNIQUE_FILENAME,
      extractedFolderPath: approvePickListConfig.ROOT_FOLDER_PATH,
      xmlFileName: approvePickListConfig.XML_FILENAME,
      filePath: `${approvePickListConfig.ROOT_FOLDER_PATH}/${approvePickListConfig.XML_FILENAME}`,
      entity: approvePickListConfig.ENTITY,
    };
  },

  /**
   *  Mainly used to return service deli adhoc production plan api d365 configs.
   * @author Ankit Kumar <c_akumarm@costco.com>
   */
  adhocProductionPlanServiceDeliConfig: () => {
    const adhocProductionPlanConfig = D365_CONFIG.ADHOC_PRODUCTION_PLAN_SERVICEDELI;
    return {
      uniqueFileName: adhocProductionPlanConfig.UNIQUE_FILENAME,
      confirmFolderPath: adhocProductionPlanConfig.CONFIRM_ROOT_FOLDER_PATH,
      completeFolderPath: adhocProductionPlanConfig.COMPLETE_ROOT_FOLDER_PATH,
      xmlFileName: adhocProductionPlanConfig.XML_FILENAME,
      confirmFilePath: `${adhocProductionPlanConfig.CONFIRM_ROOT_FOLDER_PATH}/${adhocProductionPlanConfig.XML_FILENAME}`,
      completeFilePath: `${adhocProductionPlanConfig.COMPLETE_ROOT_FOLDER_PATH}/${adhocProductionPlanConfig.XML_FILENAME}`,
      transEntity: adhocProductionPlanConfig.TRANS_ENTITY,
    };
  },
  /**
   *  Mainly used to return bakery daily production plan api d365 configs.
   * @author Aman Bhardwaj <c_amanbhardwaj@costco.com>
   */
  dailyProductionPlanBakeryConfig: () => {
    const dailyProductionPlanConfig = D365_CONFIG.DAILY_PRODUCTION_PLAN_BAKERY;
    return {
      uniqueFileName: dailyProductionPlanConfig.UNIQUE_FILENAME,
      filePath: `${dailyProductionPlanConfig.ROOT_FOLDER_PATH}/${dailyProductionPlanConfig.XMLFILENAME}`,
      xmlFileName: dailyProductionPlanConfig.XMLFILENAME,
      rootFolderPath: dailyProductionPlanConfig.ROOT_FOLDER_PATH,
    };
  },

  /**
   *  Mainly used to return service deli daily forecast api d365 configs.
   * @author Ankit Kumar <c_akumarm@costco.com>
   */
  dailyForecastServiceDeliConfig: () => {
    const dailyForecastConfig = D365_CONFIG.DAILY_FORECAST_SERVICEDELI;
    return {
      uniqueFileName: dailyForecastConfig.UNIQUE_FILENAME,
      rootFolderPath: dailyForecastConfig.ROOT_FOLDER_PATH,
      transXmlFileName: dailyForecastConfig.TRANS_XML_FILENAME,
      transFilePath: `${dailyForecastConfig.ROOT_FOLDER_PATH}/${dailyForecastConfig.TRANS_XML_FILENAME}`,
      percentageFilePath: `${dailyForecastConfig.ROOT_FOLDER_PATH}/${dailyForecastConfig.PERCENTAGE_XML_FILENAME}`,
      percentageXmlFileName: dailyForecastConfig.PERCENTAGE_XML_FILENAME,
      percentageEntity: dailyForecastConfig.PERCENTAGE_ENTITY,
      transEntity: dailyForecastConfig.TRANS_ENTITY,
    };
  },

  /**
   *  Mainly used to return Sevice Deli start of day production plan api d365 configs.
   * @author Aman Bhardwaj <c_amanbhardwaj@costco.com>
   */
  startOfDayProductionPlanServiceDeliConfig: () => {
    const startOfDayProductionPlanConfig = D365_CONFIG.START_OF_DAY_PRODUCTION_PLAN_SERVICEDELI;
    return {
      uniqueFileName: startOfDayProductionPlanConfig.UNIQUE_FILENAME,
      rootFolderPath: startOfDayProductionPlanConfig.ROOT_FOLDER_PATH,
      filePath: `${startOfDayProductionPlanConfig.ROOT_FOLDER_PATH}/${startOfDayProductionPlanConfig.XML_FILENAME}`,
      xmlFileName: startOfDayProductionPlanConfig.XML_FILENAME,
    };
  },
  /*  Mainly used to return foodcourt approve picklist api d365 configs.
   * @author Fathima S <c_fs@costco.com>
   */
  approvePickListFoodCourtConfig: () => {
    const approvePickListConfig = D365_CONFIG.APPROVE_PICKLIST_FOODCOURT;
    return {
      uniqueFileName: approvePickListConfig.UNIQUE_FILENAME,
      approvePickListFolderPath: approvePickListConfig.ROOT_FOLDER_PATH,
      approvePickListFilePath: `${approvePickListConfig.ROOT_FOLDER_PATH}/${approvePickListConfig.XML_FILENAME}`,
      approvePickListXmlFileName: approvePickListConfig.XML_FILENAME,
      approvePickListEntity: approvePickListConfig.ENTITY,
    };
  },
  /**
   *  Mainly used to return foodcourt daily production api d365 configs.
   * @author Fathima S <c_fs@costco.com>
   */
  dailyProductionFoodCourtConfig: () => {
    const dailyProductionConfig = D365_CONFIG.DAILY_PRODUCTION_FOODCOURT;
    return {
      uniqueFileName: dailyProductionConfig.UNIQUE_FILENAME,
      confirmFolderPath: dailyProductionConfig.CONFIRM_ROOT_FOLDER_PATH,
      completeFolderPath: dailyProductionConfig.COMPLETE_ROOT_FOLDER_PATH,
      xmlFileName: dailyProductionConfig.XML_FILENAME,
      confirmFilePath: `${dailyProductionConfig.CONFIRM_ROOT_FOLDER_PATH}/${dailyProductionConfig.XML_FILENAME}`,
      completeFilePath: `${dailyProductionConfig.COMPLETE_ROOT_FOLDER_PATH}/${dailyProductionConfig.XML_FILENAME}`,
      entity: dailyProductionConfig.ENTITY,
    };
  },

  /**
   *  Mainly used to return Food Court start of day production plan api d365 configs.
   * @author Aman Bhardwaj <c_amanbhardwaj@costco.com>
   */
  startOfDayProductionPlanFoodCourtConfig: () => {
    const startOfDayProductionPlanConfig = D365_CONFIG.START_OF_DAY_PRODUCTION_PLAN_FOODCOURT;
    return {
      uniqueFileName: startOfDayProductionPlanConfig.UNIQUE_FILENAME,
      rootFolderPath: startOfDayProductionPlanConfig.ROOT_FOLDER_PATH,

      totalsXmlFileName: startOfDayProductionPlanConfig.TOTALS_XML_FILENAME,
      ovenbeltsizeXmlFileName: startOfDayProductionPlanConfig.OVENBELTSIZE_XML_FILENAME,
      transItemlistXmlFileName: startOfDayProductionPlanConfig.ITEMLIST_XML_FILENAME,

      ovenbeltsizeEntity: startOfDayProductionPlanConfig.OVENBELTSIZE_ENTITY,
      totalsEntity: startOfDayProductionPlanConfig.TOTALS_ENTITY,
      itemlistEntity: startOfDayProductionPlanConfig.ITEMLIST_ENTITY,

      startOfDayTotalFilePath: `${startOfDayProductionPlanConfig.ROOT_FOLDER_PATH}/${startOfDayProductionPlanConfig.TOTALS_XML_FILENAME}`,
      startOfDayOvenBeltSizeFilePath: `${startOfDayProductionPlanConfig.ROOT_FOLDER_PATH}/${startOfDayProductionPlanConfig.OVENBELTSIZE_XML_FILENAME}`,
      startOfDayItemListTransFilePath: `${startOfDayProductionPlanConfig.ROOT_FOLDER_PATH}/${startOfDayProductionPlanConfig.ITEMLIST_XML_FILENAME}`,
    };
  },

  /**
   *  Mainly used to return foodCourt daily forecast api d365 configs.
   * @author Ankit Kumar <c_akumarm@costco.com>
   */
  dailyForecastFoodCourtConfig: () => {
    const dailyForecastConfig = D365_CONFIG.DAILY_FORECAST_FOODCOURT;
    return {
      uniqueFileName: dailyForecastConfig.UNIQUE_FILENAME,
      dailyForecastRootFolderPath: dailyForecastConfig.ROOT_FOLDER_PATH,
      dailyForecastTotalFilePath: `${dailyForecastConfig.ROOT_FOLDER_PATH}/${dailyForecastConfig.DAILY_FORECAST_TOTAL_XML_FILENAME}`,
      dailyForecastTotalXmlFileName: dailyForecastConfig.DAILY_FORECAST_TOTAL_XML_FILENAME,
      dailyForecastOvenBeltSizeFilePath: `${dailyForecastConfig.ROOT_FOLDER_PATH}/${dailyForecastConfig.DAILY_FORECAST_OVEN_BELT_SIZE_XML_FILENAME}`,
      dailyForecastOvenBeltSizeXmlFileName:
        dailyForecastConfig.DAILY_FORECAST_OVEN_BELT_SIZE_XML_FILENAME,
      dailyForecastTransFilePath: `${dailyForecastConfig.ROOT_FOLDER_PATH}/${dailyForecastConfig.DAILY_FORECAST_TRANS_XML_FILENAME}`,
      dailyForecastTransXmlFileName: dailyForecastConfig.DAILY_FORECAST_TRANS_XML_FILENAME,
      dailyForecastOvenBeltSizeEntity: dailyForecastConfig.DAILY_FORECAST_OVEN_BELT_SIZE_ENTITY,
      dailyForecastTotalEntity: dailyForecastConfig.DAILY_FORECAST_TOTAL_ENTITY,
      dailyForecastTransEntity: dailyForecastConfig.DAILY_FORECAST_TRANS_ENTITY,
    };
  },
  /**
   *  Mainly used to return bakery update dnd api d365 configs.
   * @author Shishir Katiyar <c_skatiyar@costco.com>
   */
  updateDNDBakeryConfig: () => {
    const updateDNDConfig = D365_CONFIG.UPDATE_DND_BAKERY;
    return {
      uniqueFileName: updateDNDConfig.UNIQUE_FILENAME,
      rootFolderPath: updateDNDConfig.ROOT_FOLDER_PATH,
      itemListFilePath: `${updateDNDConfig.ROOT_FOLDER_PATH}/${updateDNDConfig.ITEMLIST_XML_FILENAME}`,
      headerFilePath: `${updateDNDConfig.ROOT_FOLDER_PATH}/${updateDNDConfig.HEADER_XML_FILENAME}`,
      headerXmlFileName: updateDNDConfig.HEADER_XML_FILENAME,
      itemListXmlFileName: updateDNDConfig.ITEMLIST_XML_FILENAME,
      headerEntity: updateDNDConfig.HEADER_ENTITY,
      itemListEntity: updateDNDConfig.ITEMLIST_ENTITY,
    };
  },
};

export default d365ConfigConstants;
