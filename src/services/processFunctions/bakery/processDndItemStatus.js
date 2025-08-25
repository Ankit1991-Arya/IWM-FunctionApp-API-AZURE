import {getFolderDetails} from '../../../dmfDataManager/fileOperationMethods.js';
import {copyStaticFilesInDynamicBlobStorage} from '../../../dmfDataManager/blobStorageFileManager.js';
import d365ConfigConstants from '../../../utils/constantsConfig.js';
import updateDNDStatusUpdateXmlData from '../../../dmfDataManager/dmfDataTransformers/bakery/updateDandDTransformer.js';
import processDMFOperations from '../../../dmfDataManager/d365Calls/d365DMFCalls.js';
import commonOperations from '../../common/commonOperations.js';
import path from 'path';
import QUEUE_TRIGGER_FUNCTION_NAMES from '../../../constants/azureFunctionConstant.js';
import userFunctions from '../../../utils/userFunctions.js';

/**
 *  Bakery process update DND Api.
 * @author Shishir Katiyar <c_skatiyar@costco.com>
 * @description Starting point for dmf calls where all dmf related activity happens.
 * @param {any} task - queue message
 * @returns {Promise<{executionId: any;status: string;} | {status: string;error: any;}>}
 */

async function processDndItemStatus(task) {
  const operationName = task.operationName ?? QUEUE_TRIGGER_FUNCTION_NAMES.BAKERY_DAILY_FORECAST;

  const updateDNDParams = task.data;

  const accessToken = task.accessToken;

  const uniqueTransactionId = task.correlationId;

  const updateDNDConfig = d365ConfigConstants.updateDNDBakeryConfig();

  const getFolderInfo = await getFolderDetails(
    updateDNDConfig.uniqueFileName,
    updateDNDConfig.rootFolderPath,
    updateDNDParams,
  );

  const filePaths = [
    ...getFolderInfo.staticFilePaths,
    `${path.join(getFolderInfo.sourcePath, updateDNDConfig.headerXmlFileName)}`,
    `${path.join(getFolderInfo.sourcePath, updateDNDConfig.itemListXmlFileName)}`,
  ];

  await copyStaticFilesInDynamicBlobStorage(
    updateDNDConfig.rootFolderPath,
    operationName,
    getFolderInfo,
    uniqueTransactionId,
  );

  const journalNumber = userFunctions.generateAlphanumericString();

  commonOperations.updateJournalIdInCosmos(task, journalNumber);

  await updateDNDStatusUpdateXmlData(
    updateDNDParams,
    operationName,
    updateDNDConfig,
    getFolderInfo,
    journalNumber,
    uniqueTransactionId,
  );

  return processDMFOperations(
    operationName,
    accessToken,
    updateDNDParams.site,
    filePaths,
    updateDNDConfig.uniqueFileName,
    getFolderInfo.destinationZipPath,
    uniqueTransactionId,
  );
}

export default processDndItemStatus;
