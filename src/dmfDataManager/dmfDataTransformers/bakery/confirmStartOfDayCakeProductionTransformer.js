import {parseXmlData, updateXmlPackageFolder, buildXmlData} from '../../fileOperationMethods.js';
import {getXmlFileDataFromBlobStorage} from '../../blobStorageFileManager.js';
import logger from '../../../utils/logger.js';
import MESSAGES from '../../../constants/messagesConstants.js';
import userFunctions from '../../../utils/userFunctions.js';

/**
 * Creating start of day cake production updated data list with the request data,updating into xml file and storing into blob storage.
 * @author Fathima S <c_fs@costco.com>
 * @param {any} sodCakeProductionParam - start of day cake production params
 * @param {any} operationName -  For logging
 * @param {any} sodCakeProductionConfig -Config constants
 * @param {any} getFolderInfo - Package template information
 * @param {any} uniqueTransactionId
 * @returns {Promise<void>} - Represent zip file buffer content.
 */
async function startOfDayCakeProductionUpdateXmlData(
  sodCakeProductionParam,
  operationName,
  sodCakeProductionConfig,
  getFolderInfo,
  uniqueTransactionId,
) {
  const packageConfig = {
    isBackUpList: true,
    uniqueFileName: sodCakeProductionConfig.uniqueFileName,
    xmlFileName: sodCakeProductionConfig.backUpItemListXmlFileName,
  };
  const sodCakeProductionList = await buildXmlCakeProductionList(sodCakeProductionParam);
  for (const item of Object.keys(sodCakeProductionList)) {
    let filePath;
    const params = sodCakeProductionList[item];

    if (item === sodCakeProductionConfig.backUpListEntity) {
      filePath = sodCakeProductionConfig.backUpItemListFilePath;
    } else {
      filePath = sodCakeProductionConfig.freezerItemListFilePath;
      packageConfig.isBackUpList = false;
      packageConfig.xmlFileName = sodCakeProductionConfig.freezerItemListXmlFileName;
    }

    const xmlData = await getXmlFileDataFromBlobStorage(
      filePath,
      operationName,
      uniqueTransactionId,
    );
    const sodCakeProductionJsonData = await parseXmlData(xmlData);
    const writeResponse = await writeUpdatedXmlData(
      sodCakeProductionJsonData,
      params,
      operationName,
      packageConfig,
      getFolderInfo,
      uniqueTransactionId,
    );

    logger.logInfo({
      correlationId: uniqueTransactionId,
      operationName,
      message: `${MESSAGES.DMF_CLIENT.XML_DATA_WRITE_SUCCESS} - ${sodCakeProductionList}`,
      response: writeResponse,
      methodInfo:
        'confirmStartOfDayCakeProductionTransformer > startOfDayCakeProductionUpdateXmlData',
    });
  }
}
/**
 * Write updated data in xml file
 * @author Fathima S <c_fs@costco.com>
 * @param {any} jsonData - Package entity json data
 * @param {any} params - Request params
 * @param {any} operationName -For logging
 * @param {any} packageConfig -Package config
 * @param {any} getFolderInfo -Package template information
 * @param {any} uniqueTransactionId
 * @returns {Promise<boolean>}
 */
async function writeUpdatedXmlData(
  jsonData,
  params,
  operationName,
  packageConfig,
  getFolderInfo,
  uniqueTransactionId,
) {
  const cakeOrderProductionEntities =
    packageConfig.isBackUpList === true
      ? jsonData.Document.CST_CAKEORDERBACKUP2WEEKSSUPPLYTOTALENTITY
      : jsonData.Document.CST_STARTOFDAYENTITY;

  const updatedXmlData = await buildXmlData(cakeOrderProductionEntities, params, jsonData);

  logger.logDebug({
    correlationId: uniqueTransactionId,
    operationName,
    response: updatedXmlData,
    methodInfo: 'confirmStartOfDayCakeProductionTransformer > writeUpdatedXmlData',
  });

  return updateXmlPackageFolder(
    packageConfig,
    operationName,
    updatedXmlData,
    getFolderInfo,
    uniqueTransactionId,
  );
}

/**
 * Returns a list of cake production items in XML format
 * @author Fathima S <c_fs@costco.com>
 * @param {any} sodCakeProductionParam - Request params
 */
async function buildXmlCakeProductionList(sodCakeProductionParam) {
  const cakeProductionItemList = {};
  const backUpItemListUpdates = await buildXmlBackUpItemList(sodCakeProductionParam);

  cakeProductionItemList.CST_CAKEORDERBACKUP2WEEKSSUPPLYTOTALENTITY = backUpItemListUpdates;

  const freezerItemListUpdates = await buildXmlFrezeerItemList(sodCakeProductionParam);

  cakeProductionItemList.CST_STARTOFDAYENTITY = freezerItemListUpdates;

  return cakeProductionItemList;
}
/**
 * Returns a list of freezerItemList
 * @author Fathima S <c_fs@costco.com>
 * @param {any} sodCakeProductionParam - Request params
 */
async function buildXmlFrezeerItemList(sodCakeProductionParam) {
  const freezerItemList = [];
  for (const item of sodCakeProductionParam.freezerItemList) {
    freezerItemList.push({
      DAY: sodCakeProductionParam.day,
      ITEMID: item.itemNo,
      SITE: sodCakeProductionParam.warehouseId,
      WAREHOUSE: userFunctions.getCombinedValue(
        sodCakeProductionParam.warehouseId,
        sodCakeProductionParam.departmentId,
        '-',
      ),
      TRANSDATE: sodCakeProductionParam.date,
      MIXANDMATCH: MESSAGES.FREEZER_ITEM_STATUS.NO,
      FLAVOR: MESSAGES.FREEZER_ITEM_STATUS.NO,
      PRODUCEQTY: item.produce,
      MINUNITS: item.minUnits,
      MIXANDMATCHITEMID: '',
    });
  }
  return freezerItemList;
}
/**
 * Returns a list of backUpItemList
 * @author Fathima S <c_fs@costco.com>
 * @param {any} sodCakeProductionParam - Request params
 */
async function buildXmlBackUpItemList(sodCakeProductionParam) {
  return sodCakeProductionParam.backUpItemList
    .map(item => {
      const {itemNo: whiteItemNo = '', total: whiteTotal = 0} = item?.totalProductionWhite || {};
      const {itemNo: chocItemNo = '', total: chocTotal = 0} = item?.totalProductionChoc || {};
      const {itemNo: ordersWhiteItemNo = '', total: ordersWhiteTotal = 0} = item?.ordersWhite || {};
      const {itemNo: ordersChocItemNo = '', total: ordersChocTotal = 0} = item?.ordersChoc || {};

      return [
        backUpXmlItems(sodCakeProductionParam, whiteItemNo, whiteTotal, 0, 0, 0),
        backUpXmlItems(sodCakeProductionParam, chocItemNo, 0, chocTotal, 0, 0),
        backUpXmlItems(sodCakeProductionParam, ordersWhiteItemNo, 0, 0, ordersWhiteTotal, 0),
        backUpXmlItems(sodCakeProductionParam, ordersChocItemNo, 0, 0, 0, ordersChocTotal),
      ];
    })
    .flat();
}

/**
 * Returns back up item with appropriate values
 * @author Fathima S <c_fs@costco.com>
 * @param {any} sodCakeProductionParam - Request params
 * @param {any} itemNo - item number
 * @param {any} totalProdTotalWhite - total white
 * @param {any} totalProdTotalChoc - total choc
 * @param {any} totalOrderWhite - order white
 * @param {any} totalOrderChoc - order choc
 */
const backUpXmlItems = (
  sodCakeProductionParam,
  itemNo,
  totalProdTotalWhite,
  totalProdTotalChoc,
  totalOrderWhite,
  totalOrderChoc,
) => {
  return {
    DATECALCULATED: sodCakeProductionParam.date.concat('T00:00:00'),
    ITEMNUMBER: itemNo,
    SITE: sodCakeProductionParam.warehouseId,
    TOTALPRODTOTALWHITE: totalProdTotalWhite,
    TOTALPRODTOTALCHOC: totalProdTotalChoc,
    TOTALORDERWHITE: totalOrderWhite,
    TOTALORDERCHOC: totalOrderChoc,
    WAREHOUSE: userFunctions.getCombinedValue(
      sodCakeProductionParam.warehouseId,
      sodCakeProductionParam.departmentId,
      '-',
    ),
  };
};

export default startOfDayCakeProductionUpdateXmlData;
