import logger from '../../../utils/logger.js';
import MESSAGES from '../../../constants/messagesConstants.js';
import userFunctions from '../../../utils/userFunctions.js';
import {parseXmlData, updateXmlPackageFolder, buildXmlData} from '../../fileOperationMethods.js';
import {getXmlFileDataFromBlobStorage} from '../../blobStorageFileManager.js';

/**
 * Creating daily cake production updated data list with the request data,updating into xml file and storing into blob storage.
 * @author Aman Bhardwaj <c_amanbhardwaj@costco.com>
 * @param {any} adjustDailyParams - daily cake production params
 * @param {any} operationName -  For logging
 * @param {any} dailyCakeProductionConfig -Config constants
 * @param {any} getFolderInfo - Package template information
 * @param {any} uniqueTransactionId
 * @returns {Promise<void>} - Represent zip file buffer content.
 */

async function dailyCakeProductionUpdateXmlData(
  adjustDailyParams,
  operationName,
  dailyCakeProductionConfig,
  getFolderInfo,
  dmfFileObjects,
  uniqueTransactionId,
) {
  const packageConfig = {
    uniqueFileName: dailyCakeProductionConfig.uniqueFileName,
    xmlFileName: dailyCakeProductionConfig.xmlFileName,
    folderPath: dmfFileObjects.extractedCakeOrderDailyProductionFolderPath,
  };

  const dailyCakeProductionParams = await buildXmlList(
    adjustDailyParams,
    dailyCakeProductionConfig,
  );

  const filePath = dmfFileObjects.filePath;

  const params = dailyCakeProductionParams;

  const xmlData = await getXmlFileDataFromBlobStorage(filePath, operationName, uniqueTransactionId);

  const cakeProductionJsonData = await parseXmlData(xmlData);

  const writeResponse = await writeUpdatedXmlData(
    cakeProductionJsonData,
    params,
    operationName,
    packageConfig,
    getFolderInfo,
    uniqueTransactionId,
  );

  logger.logInfo({
    correlationId: uniqueTransactionId,
    operationName,
    message: `${MESSAGES.DMF_CLIENT.XML_DATA_WRITE_SUCCESS}`,
    response: writeResponse,
    methodInfo: 'updateDailyCakeProductionTransformer > dailyCakeProductionUpdateXmlData',
  });
}

async function writeUpdatedXmlData(
  jsonData,
  dailyCakeProductionParams,
  operationName,
  packageConfig,
  getFolderInfo,
  uniqueTransactionId,
) {
  const dailyCakeProductionEntities = jsonData.Document.CST_DAILYPRODUCTIONCAKEPULLUPDATEENTITY;

  const updatedXmlData = await buildXmlData(
    dailyCakeProductionEntities,
    dailyCakeProductionParams,
    jsonData,
  );

  return updateXmlPackageFolder(
    packageConfig,
    operationName,
    updatedXmlData,
    getFolderInfo,
    uniqueTransactionId,
  );
}

async function buildXmlList(bakeryCakeOrderDailyProductionUpdateParams, dailyCakeProductionConfig) {
  const updates = [];

  if (bakeryCakeOrderDailyProductionUpdateParams.itemListFlags.isFreezerItemList) {
    const freezerItems = await buildFreezerItemsList(
      bakeryCakeOrderDailyProductionUpdateParams,
      dailyCakeProductionConfig,
    );

    if (freezerItems === undefined) {
      logger.logRequest({
        operationName: context.functionName,
        queueName: context.options.trigger.queueName,
        messageBody: MESSAGES.DMF_CLIENT.XML_DATA_WRITE_FAILED,
      });
      throw new Error(MESSAGES.DMF_CLIENT.XML_DATA_WRITE_FAILED);
    }

    updates.push(freezerItems);
  } else {
    const backupItems = await buildBackupItemList(
      bakeryCakeOrderDailyProductionUpdateParams,
      dailyCakeProductionConfig,
    );

    if (userFunctions.isEmpty(backupItems)) {
      logger.logRequest({
        operationName: context.functionName,
        queueName: context.options.trigger.queueName,
        messageBody: MESSAGES.DMF_CLIENT.XML_DATA_WRITE_FAILED,
      });
      throw new Error(MESSAGES.DMF_CLIENT.XML_DATA_WRITE_FAILED);
    }

    updates.push(backupItems);
  }

  if (userFunctions.isEmpty(updates)) {
    logger.logRequest({
      operationName: context.functionName,
      queueName: context.options.trigger.queueName,
      messageBody: MESSAGES.DMF_CLIENT.XML_DATA_WRITE_FAILED,
    });
    throw new Error(MESSAGES.DMF_CLIENT.XML_DATA_WRITE_FAILED);
  }

  return updates;
}

async function buildFreezerItemsList(
  bakeryCakeOrderDailyProductionUpdateParams,
  dailyCakeProductionConfig,
) {
  const confirmActionText = dailyCakeProductionConfig.confirmActionText;

  const freezerItems = {
    PRODID: bakeryCakeOrderDailyProductionUpdateParams.freezerItemList[0].prodId,
    PULLSTATUS: bakeryCakeOrderDailyProductionUpdateParams.freezerItemList[0].action,
  };

  if (freezerItems.PULLSTATUS === confirmActionText) {
    freezerItems.PRODUCEQUANTITY =
      bakeryCakeOrderDailyProductionUpdateParams.freezerItemList[0].produce;
  }

  return freezerItems;
}

async function buildBackupItemList(
  bakeryCakeOrderDailyProductionUpdateParams,
  dailyCakeProductionConfig,
) {
  const confirmActionText = dailyCakeProductionConfig.confirmActionText;

  const actionStatus = bakeryCakeOrderDailyProductionUpdateParams.backUpItemList[0].action;

  const quantity = bakeryCakeOrderDailyProductionUpdateParams.backUpItemList[0].produce;

  const backupItems = {
    PRODID: bakeryCakeOrderDailyProductionUpdateParams.backUpItemList[0].prodId,
  };
  backupItems.CAKEPULLSTATUS = actionStatus;
  if (actionStatus === confirmActionText) {
    backupItems.CAKEPULLQUANTITY = quantity;
  }

  return backupItems;
}

export default dailyCakeProductionUpdateXmlData;
