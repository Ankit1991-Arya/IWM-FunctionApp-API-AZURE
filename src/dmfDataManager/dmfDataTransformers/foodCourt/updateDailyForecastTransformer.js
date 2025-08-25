import {parseXmlData, updateXmlPackageFolder, buildXmlData} from '../../fileOperationMethods.js';
import {getXmlFileDataFromBlobStorage} from '../../blobStorageFileManager.js';
import logger from '../../../utils/logger.js';
import MESSAGES from '../../../constants/messagesConstants.js';
import userFunctions from '../../../utils/userFunctions.js';

/**
 * Creating food court daily forecast updated data list with the request data,updating into xml file and storing into blob storage.
 * @author Ankit Kumar <c_akumarm@costco.com>
 * @param {any} dailyForecastingParams - daily forecast params
 * @param {any} operationName -  For logging
 * @param {any} dailyForecastingConfig -Config constants
 * @param {any} getFolderInfo - Package template information
 * @param {any} uniqueTransactionId
 * @returns {Promise<void>} - Represent zip file buffer content.
 */

async function dailyForecastUpdateXmlData(
  dailyForecastingParams,
  operationName,
  dailyForecastingConfig,
  getFolderInfo,
  uniqueTransactionId,
) {
  const packageConfig = {
    isTransCall: false,
    isTotalsCall: false,
    uniqueFileName: dailyForecastingConfig.uniqueFileName,
    xmlFileName: dailyForecastingConfig.dailyForecastTransXmlFileName,
    folderPath: dailyForecastingConfig.dailyForecastRootFolderPath,
  };

  const dailyForecastParams = await buildXmlDailyForecastingList(dailyForecastingParams);

  for (const item of Object.keys(dailyForecastParams)) {
    let filePath;
    const params = dailyForecastParams[item];

    if (item === dailyForecastingConfig.dailyForecastTransEntity) {
      packageConfig.isTransCall = true;
      packageConfig.isTotalsCall = false;
      filePath = dailyForecastingConfig.dailyForecastTransFilePath;
    } else if (item === dailyForecastingConfig.dailyForecastTotalEntity) {
      packageConfig.isTotalsCall = true;
      packageConfig.isTransCall = false;
      filePath = dailyForecastingConfig.dailyForecastTotalFilePath;
      packageConfig.xmlFileName = dailyForecastingConfig.dailyForecastTotalXmlFileName;
    } else {
      packageConfig.isTotalsCall = false;
      packageConfig.isTransCall = false;
      filePath = dailyForecastingConfig.dailyForecastOvenBeltSizeFilePath;
      packageConfig.xmlFileName = dailyForecastingConfig.dailyForecastOvenBeltSizeXmlFileName;
    }

    const xmlData = await getXmlFileDataFromBlobStorage(
      filePath,
      operationName,
      uniqueTransactionId,
    );
    const dailyForecastingJsonData = await parseXmlData(xmlData);
    const writeResponse = await writeUpdatedXmlData(
      dailyForecastingJsonData,
      params,
      operationName,
      packageConfig,
      getFolderInfo,
      uniqueTransactionId,
    );

    logger.logInfo({
      correlationId: uniqueTransactionId,
      operationName,
      message: `${MESSAGES.DMF_CLIENT.XML_DATA_WRITE_SUCCESS} - ${item}`,
      response: writeResponse,
      methodInfo: 'updateDailyForecastTransformer > dailyForecastUpdateXmlData',
    });
  }
}

/**
 * Write updated data in xml file
 * @author Ankit Kumar <c_akumarm@costco.com>
 * @param {any} dailyForecastingJsonData - Package entity json data
 * @param {any} dailyForecastParams - Request params
 * @param {any} operationName -For logging
 * @param {any} packageConfig -Package config
 * @param {any} getFolderInfo -Package template information
 * @param {any} uniqueTransactionId
 * @returns {Promise<boolean>}
 */

async function writeUpdatedXmlData(
  dailyForecastingJsonData,
  dailyForecastParams,
  operationName,
  packageConfig,
  getFolderInfo,
  uniqueTransactionId,
) {
  let dailyForecastingEntities;

  if (packageConfig.isTransCall) {
    dailyForecastingEntities = dailyForecastingJsonData.Document.CST_FCDAILYFORECASTTRANSENTITY;
  } else if (packageConfig.isTotalsCall) {
    dailyForecastingEntities = dailyForecastingJsonData.Document.CST_FCDAILYFORECASTTOTALENTITY;
  } else {
    dailyForecastingEntities = dailyForecastingJsonData.Document.CST_OVENBELTSIZETRANSENTITY;
  }

  const updatedXmlData = await buildXmlData(
    dailyForecastingEntities,
    dailyForecastParams,
    dailyForecastingJsonData,
  );

  logger.logDebug({
    correlationId: uniqueTransactionId,
    operationName,
    response: updatedXmlData,
    methodInfo: 'updateDailyForecastTransformer > writeUpdatedXmlData',
  });

  return updateXmlPackageFolder(
    packageConfig,
    operationName,
    updatedXmlData,
    getFolderInfo,
    uniqueTransactionId,
  );
}

async function buildXmlDailyForecastingList(dailyForecastingParams) {
  const dailyForecastingUpdateDataList = {};

  const dailyForecastingTransUpdates = await buildXmlConfirmDailyFoodCourt(dailyForecastingParams);
  dailyForecastingUpdateDataList.CST_FCDAILYFORECASTTRANSENTITY = dailyForecastingTransUpdates;

  const dailyForecastingTotalsUpdates =
    await buildXmlConfirmDailyTotalFoodCourt(dailyForecastingParams);
  dailyForecastingUpdateDataList.CST_FCDAILYFORECASTTOTALENTITY = dailyForecastingTotalsUpdates;

  const dailyForecastingSalesOvenUpdates =
    await buildXmlConfirmDailySalesFoodCourt(dailyForecastingParams);
  dailyForecastingUpdateDataList.CST_OVENBELTSIZETRANSENTITY = dailyForecastingSalesOvenUpdates;

  return dailyForecastingUpdateDataList;
}

async function buildXmlConfirmDailyFoodCourt(dailyForecastingParams) {
  const updates = [];
  const departmentId = userFunctions.getCombinedValue(
    dailyForecastingParams.warehouseId,
    dailyForecastingParams.departmentId,
    '-',
  );

  const finalItemList = getFinalItemList(dailyForecastingParams);

  for (const item of finalItemList) {
    updates.push({
      DAY: dailyForecastingParams.day,
      ITEMDESCRIPTION: item.itemDescription,
      ITEMID: item.itemNo,
      MASTERTRENDPER: dailyForecastingParams.masterPercentage,
      OVENBELTSIZE: dailyForecastingParams.ovenBeltSize,
      PENPER: item.trend,
      PERIOD: 1,
      PIZZACAPACITYHR2DECKS: dailyForecastingParams.pizzaCapacityHrTwoDecks,
      SALESVALUE: item.sales,
      SITE: dailyForecastingParams.warehouseId,
      TIME10AM11AM: item.tenAMtoElevenAM,
      TIME11AM12PM: item.elevenAMtoTwelvePM,
      TIME12PM1PM: item.twelvePMtoOnePM,
      TIME1PM2PM: item.onePMtoTwoPM,
      TIME2PM3PM: item.twoPMtoThreePM,
      TIME3PM4PM: item.threePMtoFourPM,
      TIME4PM5PM: item.fourPMtoFivePM,
      TIME5PM6PM: item.fivePMtoSixPM,
      TIME6PM7PM: item.sixPMtoSevenPM,
      TIME7PM8PM: item.sevenPMtoEightPM,
      TIME8PM9PM: item.eightPMtoNinePM,
      TIME9AM10AM: item.nineAMtoTenAM,
      TRANSDATE: dailyForecastingParams.date,
      TRENDPER: item.trend,
      UNITS: item.units,
      WAREHOUSE: departmentId,
      WEEK: 2,
    });
  }

  return updates;
}

const getFinalItemList = dailyForecastingParams => {
  const finalItemList = [];
  const itemListProperties = [
    'fcWhole',
    'fcSlices',
    'fcChkBake',
    'fcIceCream',
    'fcDrinks',
    'fcSalads',
    'fcOthers',
  ];

  for (const property of itemListProperties) {
    if (property in dailyForecastingParams) {
      finalItemList.push(...dailyForecastingParams[property].itemList);
    }
  }
  return finalItemList;
};

async function buildXmlConfirmDailyTotalFoodCourt(dailyForecastingParams) {
  const updates = [];
  const departmentId = userFunctions.getCombinedValue(
    dailyForecastingParams.warehouseId,
    dailyForecastingParams.departmentId,
    '-',
  );
  if ('hourlySkins' in dailyForecastingParams) {
    updates.push({
      ...totalCommon(
        dailyForecastingParams.hourlySkins,
        'HourlySkins',
        0,
        0,
        departmentId,
        dailyForecastingParams,
      ),
    });
  }

  if ('totalSkins' in dailyForecastingParams) {
    updates.push({
      ...totalCommon(
        dailyForecastingParams.totalSkins,
        'TotalSkins',
        0,
        0,
        departmentId,
        dailyForecastingParams,
      ),
    });
  }

  if ('fcWhole' in dailyForecastingParams) {
    updates.push({
      ...totalCommon(
        dailyForecastingParams.fcWhole.total,
        'TotalWhole',
        0,
        0,
        departmentId,
        dailyForecastingParams,
      ),
    });
  }
  updates.push({
    ...totalCommon(
      dailyForecastingParams.fcSlices.total,
      'SkinsforSlices',
      0,
      0,
      departmentId,
      dailyForecastingParams,
    ),
  });
  updates.push({
    ...totalCommon(
      dailyForecastingParams,
      'NONE',
      0,
      dailyForecastingParams.salesPlan,
      departmentId,
      '',
    ),
  });
  updates.push({
    ...totalCommon(
      dailyForecastingParams,
      'MasterPlanPer',
      dailyForecastingParams.masterPercentage,
      0,
      departmentId,
      '',
    ),
  });
  return updates;
}

async function buildXmlConfirmDailySalesFoodCourt(dailyForecastingParams) {
  const departmentId = userFunctions.getCombinedValue(
    dailyForecastingParams.warehouseId,
    dailyForecastingParams.departmentId,
    '-',
  );
  return [
    {
      DAY: dailyForecastingParams.day,
      OVENBELTSIZE: dailyForecastingParams.ovenBeltSize,
      PIZZACAPACITYHR2DECKS: dailyForecastingParams.pizzaCapacityHrTwoDecks,
      SITE: dailyForecastingParams.warehouseId,
      TRANSDATE: dailyForecastingParams.date + 'T00:00:00',
      TYPE: 'DF',
      WAREHOUSE: departmentId,
    },
  ];
}

function totalCommon(
  dailyForecastingParams,
  skinType,
  masterPercentage,
  salesPlan,
  departmentId,
  params,
) {
  let requestParams = params;
  if (userFunctions.isEmpty(params)) {
    requestParams = dailyForecastingParams;
  }
  let penPer;
  if (skinType === 'MasterPlanPer') {
    penPer = masterPercentage ?? 0;
  } else {
    penPer = dailyForecastingParams.penPercentage ?? 0;
  }
  return {
    DAY: requestParams.day,
    PENPER: penPer,
    SALESVALUE: dailyForecastingParams.sales ?? 0,
    SALESPLAN: salesPlan,
    SITE: requestParams.warehouseId,
    SKINSTYPE: skinType,
    ...dailyForecastingTimeValues(dailyForecastingParams),
    TRANSDATE: requestParams.date,
    UNITS: dailyForecastingParams.units ?? 0,
    WAREHOUSE: departmentId,
  };
}

function dailyForecastingTimeValues(dailyForecastingParams) {
  return {
    TIME10AM11AM: dailyForecastingParams.tenAMtoElevenAM
      ? dailyForecastingParams.tenAMtoElevenAM
      : 0,
    TIME11AM12PM: dailyForecastingParams.elevenAMtoTwelvePM
      ? dailyForecastingParams.elevenAMtoTwelvePM
      : 0,
    TIME12PM1PM: dailyForecastingParams.twelvePMtoOnePM
      ? dailyForecastingParams.twelvePMtoOnePM
      : 0,
    TIME1PM2PM: dailyForecastingParams.onePMtoTwoPM ? dailyForecastingParams.onePMtoTwoPM : 0,
    TIME2PM3PM: dailyForecastingParams.twoPMtoThreePM ? dailyForecastingParams.twoPMtoThreePM : 0,
    TIME3PM4PM: dailyForecastingParams.threePMtoFourPM ? dailyForecastingParams.threePMtoFourPM : 0,
    TIME4PM5PM: dailyForecastingParams.fourPMtoFivePM ? dailyForecastingParams.fourPMtoFivePM : 0,
    TIME5PM6PM: dailyForecastingParams.fivePMtoSixPM ? dailyForecastingParams.fivePMtoSixPM : 0,
    TIME6PM7PM: dailyForecastingParams.sixPMtoSevenPM ? dailyForecastingParams.sixPMtoSevenPM : 0,
    TIME7PM8PM: dailyForecastingParams.sevenPMtoEightPM
      ? dailyForecastingParams.sevenPMtoEightPM
      : 0,
    TIME8PM9PM: dailyForecastingParams.eightPMtoNinePM ? dailyForecastingParams.eightPMtoNinePM : 0,
    TIME9AM10AM: dailyForecastingParams.nineAMtoTenAM ? dailyForecastingParams.nineAMtoTenAM : 0,
  };
}

export default dailyForecastUpdateXmlData;
