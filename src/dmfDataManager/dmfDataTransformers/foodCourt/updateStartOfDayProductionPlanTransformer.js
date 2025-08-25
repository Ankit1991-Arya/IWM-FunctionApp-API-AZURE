import {parseXmlData, updateXmlPackageFolder, buildXmlData} from '../../fileOperationMethods.js';
import {getXmlFileDataFromBlobStorage} from '../../blobStorageFileManager.js';
import logger from '../../../utils/logger.js';
import MESSAGES from '../../../constants/messagesConstants.js';
import userFunctions from '../../../utils/userFunctions.js';

/**
 * Creating start of day production plan (save day plan) updated data list
 * with the request data,updating into xml file and storing into blob storage.
 * @author Aman Bhardwaj <c_amanbhardwaj@costco.com>
 * @param {any} saveDayPlanSODparam - start of day params
 * @param {any} operationName -  For logging
 * @param {any} startOfDayProductionPlanConfig - Config constants
 * @param {any} getFolderInfo - Package template information
 * @param {any} uniqueTransactionId
 * @returns {Promise<void>} - Represent zip file buffer content.
 */

async function startOfDayProductionPlanUpdateXmlData(
  saveDayPlanSODparam,
  operationName,
  startOfDayProductionPlanConfig,
  getFolderInfo,
  uniqueTransactionId,
) {
  const packageConfig = {
    isTransCall: false,
    isTotalsCall: false,
    uniqueFileName: startOfDayProductionPlanConfig.uniqueFileName,
    xmlFileName: startOfDayProductionPlanConfig.transItemlistXmlFileName,
    folderPath: startOfDayProductionPlanConfig.rootFolderPath,
  };

  const {itemList, totalsList, ovenBeltSizeTrans} = getConsolidatedItemLists(saveDayPlanSODparam);

  const startOfDayParams = await buildXmlStartOfTheDayList(
    saveDayPlanSODparam,
    itemList,
    totalsList,
    ovenBeltSizeTrans,
  );

  for (const item of Object.keys(startOfDayParams)) {
    let filePath;
    const params = startOfDayParams[item];

    if (item === startOfDayProductionPlanConfig.itemlistEntity) {
      packageConfig.isTransCall = true;
      packageConfig.isTotalsCall = false;
      filePath = startOfDayProductionPlanConfig.startOfDayItemListTransFilePath;
    } else if (item === startOfDayProductionPlanConfig.totalsEntity) {
      packageConfig.isTotalsCall = true;
      packageConfig.isTransCall = false;
      filePath = startOfDayProductionPlanConfig.startOfDayTotalFilePath;
      packageConfig.xmlFileName = startOfDayProductionPlanConfig.totalsXmlFileName;
    } else {
      packageConfig.isTotalsCall = false;
      packageConfig.isTransCall = false;
      filePath = startOfDayProductionPlanConfig.startOfDayOvenBeltSizeFilePath;
      packageConfig.xmlFileName = startOfDayProductionPlanConfig.ovenbeltsizeXmlFileName;
    }

    const xmlData = await getXmlFileDataFromBlobStorage(
      filePath,
      operationName,
      uniqueTransactionId,
    );
    const startOfTheDayJsonData = await parseXmlData(xmlData);
    const writeResponse = await writeUpdatedXmlData(
      startOfTheDayJsonData,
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
      methodInfo:
        'updateStartOfDayProductionPlanTransformer > startOfDayProductionPlanUpdateXmlData',
    });
  }
}

/**
 * Write updated data in xml file
 * @author Aman Bhardwaj <c_amanbhardwaj@costco.com>
 * @param {any} jsonData - Package entity json data
 * @param {any} startOfDayProductionPlanParams - Request params
 * @param {any} operationName -For logging
 * @param {any} packageConfig -Package config
 * @param {any} getFolderInfo -Package template information
 * @param {any} uniqueTransactionId
 * @returns {Promise<boolean>}
 */
async function writeUpdatedXmlData(
  jsonData,
  startOfDayProductionPlanParams,
  operationName,
  packageConfig,
  getFolderInfo,
  uniqueTransactionId,
) {
  let startOfDayEntities;

  if (packageConfig.isTransCall) {
    startOfDayEntities = jsonData.Document.CST_FCSTARTOFDAYTRANSENTITY;
  } else if (packageConfig.isTotalsCall) {
    startOfDayEntities = jsonData.Document.CST_FCSTARTOFDAYTOTALENTITY;
  } else {
    startOfDayEntities = jsonData.Document.CST_OVENBELTSIZETRANSENTITY;
  }
  const updatedXmlData = await buildXmlData(
    startOfDayEntities,
    startOfDayProductionPlanParams,
    jsonData,
  );

  logger.logDebug({
    correlationId: uniqueTransactionId,
    operationName,
    response: updatedXmlData,
    methodInfo: 'updateStartOfDayProductionPlanTransformer > writeUpdatedXmlData',
  });

  return updateXmlPackageFolder(
    packageConfig,
    operationName,
    updatedXmlData,
    getFolderInfo,
    uniqueTransactionId,
  );
}

function getConsolidatedItemLists(input) {
  const itemList = [
    ...input.fcWhole.itemList,
    ...input.fcSlices.itemList,
    ...input.fcChkBake,
    ...input.fcIceCream,
    ...input.fcDrinks,
    ...input.fcOthers,
    ...input.fcSalads,
  ];
  const totalsList = {
    ovenPercent: [
      {
        value: input.ovenPercent,
        status: '',
        reason: '',
      },
    ],
    remPizzaCapacity: [
      {
        value: input.remPizzaCapacity,
        status: '',
        reason: '',
      },
    ],
    totalSlices: [
      {
        value: input.fcSlices.total,
        status: '',
        reason: '',
      },
    ],
    masterPercentage: {
      value: input.masterPercentage,
      status: '',
      reason: '',
    },
    salesPlan: {
      value: input.salesPlan,
      status: '',
      reason: '',
    },
    totalWhole: [
      {
        value: input.fcWhole.total,
        status: '',
        reason: '',
      },
    ],
  };
  const ovenBeltSizeTrans = {
    pizzaCapacityHrDecks: input.pizzaCapacityHr2Decks,
    ovenBeltSize: input.ovenBeltSize,
    status: '',
    reason: '',
  };
  return {
    itemList,
    totalsList,
    ovenBeltSizeTrans,
  };
}

/**
 * Returns a list of day of week updates in XML format
 * @author Aman Bhardwaj <c_amanbhardwaj@costco.com>
 * @param {any} startOfTheDayParams - Request params
 */

async function buildXmlStartOfTheDayList(
  startOfTheDayParams,
  itemList,
  totalsList,
  ovenBeltSizeTrans,
) {
  const startOfTheDayUpdateDataList = {};

  const startOfTheDayItemListUpdates = await buildItemListEntity(itemList, startOfTheDayParams);
  startOfTheDayUpdateDataList.CST_FCSTARTOFDAYTRANSENTITY = startOfTheDayItemListUpdates;

  const startOfTheDayTotalsUpdates = await buildTotalsEntity(totalsList, startOfTheDayParams);
  startOfTheDayUpdateDataList.CST_FCSTARTOFDAYTOTALENTITY = startOfTheDayTotalsUpdates;

  const startOfTheDaySalesOvenUpdates = await buildOvenBeltSizeTransEntity(
    ovenBeltSizeTrans,
    startOfTheDayParams,
  );
  startOfTheDayUpdateDataList.CST_OVENBELTSIZETRANSENTITY = startOfTheDaySalesOvenUpdates;

  return startOfTheDayUpdateDataList;
}

function buildItemListEntity(itemList, input) {
  const departmentId = userFunctions.getCombinedValue(input.warehouseId, input.departmentId, '-');

  return itemList.map(item => ({
    DAY: input.day,
    ITEMDESCRIPTION: item.itemDescription,
    ITEMID: item.itemNo,
    PENPER: item.penPercentage,
    PERIOD: input.period,
    SALESVALUE: item.sales,
    SITE: input.warehouseId,
    TIME10AM11AM: item.tenAMtoElevenAM,
    TIME11AM12PM: item.tenAMtoElevenAM,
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
    TRANSDATE: input.date,
    TRENDPER: item.trend,
    UNITS: item.units,
    WAREHOUSE: departmentId,
    WEEK: input.week,
  }));
}

async function buildTotalsEntity(totalsList, input) {
  const departmentId = userFunctions.getCombinedValue(input.warehouseId, input.departmentId, '-');

  const noneObject = buildNoneObject(input, departmentId, totalsList);
  const totalWholeObject = buildTotalWholeObject(input, departmentId, totalsList);
  const totalSlicesObject = buildSlicesObject(input, departmentId, totalsList);
  const masterPlanPerObject = buildMasterPlanObject(input, departmentId, totalsList);
  const remainingPizzaCapacityObject = buildRemainingPizzaCapacityObject(
    input,
    departmentId,
    totalsList,
  );

  const ovenUsePerObject = buildOvenUsePerObject(input, departmentId, totalsList);
  return [
    noneObject,
    totalWholeObject,
    totalSlicesObject,
    masterPlanPerObject,
    remainingPizzaCapacityObject,
    ovenUsePerObject,
  ];
}

function buildOvenUsePerObject(input, departmentId, totalsList) {
  return {
    ...buildCommonFields(input, departmentId),
    SKINSTYPE: 'OvenUsePer',
    ...buildWholeAndSlicesTimingsEntity(totalsList.ovenPercent[0].value),
    PENPER: 0,
    SALESVALUE: 0,
    SALESPLAN: 0,
    UNITS: 0,
  };
}

function buildRemainingPizzaCapacityObject(input, departmentId, totalsList) {
  return {
    ...buildCommonFields(input, departmentId),
    SKINSTYPE: 'RemainingPizzaCapacity',
    ...buildWholeAndSlicesTimingsEntity(totalsList.remPizzaCapacity[0].value),
    PENPER: 0,
    SALESVALUE: 0,
    SALESPLAN: 0,
    UNITS: 0,
  };
}

function buildMasterPlanObject(input, departmentId, totalsList) {
  const masterPlanArr = [];
  return {
    ...buildCommonFields(input, departmentId),
    SKINSTYPE: 'MasterPlanPer',
    ...buildWholeAndSlicesTimingsEntity(masterPlanArr),
    PENPER: totalsList.masterPercentage.value,
    SALESVALUE: 0,
    SALESPLAN: 0,
    UNITS: 0,
  };
}
function buildNoneObject(input, departmentId, totalsList) {
  const noneObjArr = [];
  return {
    ...buildCommonFields(input, departmentId),
    SKINSTYPE: 'None',
    ...buildWholeAndSlicesTimingsEntity(noneObjArr),
    PENPER: 0,
    SALESVALUE: 0,
    SALESPLAN: totalsList.salesPlan.value,
    UNITS: 0,
  };
}
function buildSlicesObject(input, departmentId, totalsList) {
  return {
    ...buildCommonFields(input, departmentId),
    SKINSTYPE: 'SkinsforSlices',
    ...buildWholeAndSlicesTimingsEntity(totalsList.totalSlices[0].value),
    PENPER: totalsList.totalSlices[0].value.penPercentage,
    SALESVALUE: totalsList.totalSlices[0].value.sales,
    SALESPLAN: 0,
    UNITS: totalsList.totalSlices[0].value.units,
  };
}

function buildTotalWholeObject(input, departmentId, totalsList) {
  return {
    ...buildCommonFields(input, departmentId),
    SKINSTYPE: 'TotalWhole',
    ...buildWholeAndSlicesTimingsEntity(totalsList.totalWhole[0].value),
    PENPER: totalsList.totalWhole[0].value.penPercentage,
    SALESVALUE: totalsList.totalWhole[0].value.sales,
    SALESPLAN: 0,
    UNITS: totalsList.totalWhole[0].value.units,
  };
}
async function buildOvenBeltSizeTransEntity(ovenBeltSizeTrans, input) {
  const departmentId = userFunctions.getCombinedValue(input.warehouseId, input.departmentId, '-');
  return [
    {
      ...buildCommonFields(input, departmentId),
      TYPE: 'SOD',
      OVENBELTSIZE: ovenBeltSizeTrans.ovenBeltSize,
      PIZZACAPACITYHR2DECKS: ovenBeltSizeTrans.pizzaCapacityHrDecks,
    },
  ];
}
function buildCommonFields(input, departmentId) {
  return {
    DAY: input.day,
    SITE: input.warehouseId,
    TRANSDATE: input.date,
    WAREHOUSE: departmentId,
  };
}
function buildWholeAndSlicesTimingsEntity(totals) {
  return {
    TIME10AM11AM: totals?.tenAMtoElevenAM ?? 0,
    TIME11AM12PM: totals?.elevenAMtoTwelvePM ?? 0,
    TIME12PM1PM: totals?.twelvePMtoOnePM ?? 0,
    TIME1PM2PM: totals?.onePMtoTwoPM ?? 0,
    TIME2PM3PM: totals?.twoPMtoThreePM ?? 0,
    TIME3PM4PM: totals?.threePMtoFourPM ?? 0,
    TIME4PM5PM: totals?.fourPMtoFivePM ?? 0,
    TIME5PM6PM: totals?.fivePMtoSixPM ?? 0,
    TIME6PM7PM: totals?.sixPMtoSevenPM ?? 0,
    TIME7PM8PM: totals?.sevenPMtoEightPM ?? 0,
    TIME8PM9PM: totals?.eightPMtoNinePM ?? 0,
    TIME9AM10AM: totals?.nineAMtoTenAM ?? 0,
  };
}

export default startOfDayProductionPlanUpdateXmlData;
