import dailyCakeProductionUpdateXmlData from '../../../dmfDataManager/dmfDataTransformers/bakery/updateDailyCakeProductionTransformer.js';
import processDMFOperations from '../../../dmfDataManager/d365Calls/d365DMFCalls.js';
import d365ConfigConstants from '../../../utils/constantsConfig.js';
import messages from '../../../constants/messagesConstants.js';
import logger from '../../../utils/logger.js';
import userFunctions from '../../../utils/userFunctions.js';
import {getFolderDetails} from '../../../dmfDataManager/fileOperationMethods.js';
import {copyStaticFilesInDynamicBlobStorage} from '../../../dmfDataManager/blobStorageFileManager.js';
import path from 'path';
import QUEUE_TRIGGER_FUNCTION_NAMES from '../../../constants/azureFunctionConstant.js';

/**
 *  Bakery process daily forecast Api.
 * @author Aman Bhardwaj <c_amanbhardwaj@costco.com>
 * @description Starting point for dmf calls where all dmf operation update
 * copy files in blob and DMF enpoint calls are performed.
 * @param {any} task - queue message
 * @returns {Promise<{executionId: any;status: string;} | {status: string;error: any;}>}
 */

async function processDailyCakeProduction(task) {
  const adjustDailyParams = task.data;

  const accessToken = task.accessToken;

  const operationName =
    task.operationName ?? QUEUE_TRIGGER_FUNCTION_NAMES.BAKERY_DAILY_CAKE_PRODUCTION;

  const uniqueTransactionId = task.correlationId;

  const dailyCakeProductionConfig = d365ConfigConstants.dailyCakeProductionBakeryConfig();

  const dmfFileObjects = await getDmfFileObject(adjustDailyParams);

  const getFolderInfo = await getFolderDetails(
    dailyCakeProductionConfig.uniqueFileName,
    dmfFileObjects.extractedCakeOrderDailyProductionFolderPath,
    adjustDailyParams,
  );

  const filePaths = [
    ...getFolderInfo.staticFilePaths,
    `${path.join(getFolderInfo.sourcePath, dailyCakeProductionConfig.xmlFileName)}`,
  ];

  await copyStaticFilesInDynamicBlobStorage(
    dmfFileObjects.extractedCakeOrderDailyProductionFolderPath,
    operationName,
    getFolderInfo,
    uniqueTransactionId,
  );

  await dailyCakeProductionUpdateXmlData(
    adjustDailyParams,
    operationName,
    dailyCakeProductionConfig,
    getFolderInfo,
    dmfFileObjects,
    uniqueTransactionId,
  );

  return processDMFOperations(
    operationName,
    accessToken,
    adjustDailyParams.site,
    filePaths,
    dailyCakeProductionConfig.uniqueFileName,
    getFolderInfo.destinationZipPath,
    uniqueTransactionId,
  );
}

async function getDmfFileObject(bakeryCakeOrderDailyProductionUpdateParams) {
  const descriptionStatus = await getCakeOrderSectionDescriptionInfo(
    bakeryCakeOrderDailyProductionUpdateParams,
  );

  const dailyCakeProductionConfig = d365ConfigConstants.dailyCakeProductionBakeryConfig();

  return {
    uniqueFileName: dailyCakeProductionConfig.uniqueFileName,
    extractedCakeOrderDailyProductionFolderPath:
      dailyCakeProductionConfig.folderPath.rootFolderPath(descriptionStatus.suffixPath),
    filePath: dailyCakeProductionConfig.filePath.rootFilePath(
      dailyCakeProductionConfig.folderPath.rootFolderPath(descriptionStatus.suffixPath),
    ),
    xmlFileName: dailyCakeProductionConfig.xmlFileName,
  };
}

async function getCakeOrderSectionDescriptionInfo(bakeryCakeOrderDailyProductionUpdateParams) {
  const dailyCakeProductionConfig = d365ConfigConstants.dailyCakeProductionBakeryConfig();

  if (bakeryCakeOrderDailyProductionUpdateParams.itemListFlags.isBackupItemList) {
    const description = dailyCakeProductionConfig.descriptionSequenceArray.backup;

    if (userFunctions.isEmpty(description)) {
      logger.logRequest({
        operationName: context.functionName,
        queueName: context.options.trigger.queueName,
        messageBody: messages.COMMON.UPDATE_SECTION_DESCRIPTION_FAILED,
      });
      throw new Error(messages.COMMON.UPDATE_SECTION_DESCRIPTION_FAILED);
    }

    return {
      suffixPath: description
        .toString()
        .concat(bakeryCakeOrderDailyProductionUpdateParams.backUpItemList[0].action)
        .toString()
        .trim(),
      description: '',
    };
  } else {
    return {
      suffixPath: bakeryCakeOrderDailyProductionUpdateParams.freezerItemList[0].action
        .toString()
        .trim(),
      description: '',
    };
  }
}

export default processDailyCakeProduction;
