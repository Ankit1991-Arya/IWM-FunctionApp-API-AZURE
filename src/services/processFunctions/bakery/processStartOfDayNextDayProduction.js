import {getFolderDetails} from '../../../dmfDataManager/fileOperationMethods.js';
import {copyStaticFilesInDynamicBlobStorage} from '../../../dmfDataManager/blobStorageFileManager.js';
import d365ConfigConstants from '../../../utils/constantsConfig.js';
import processDMFOperations from '../../../dmfDataManager/d365Calls/d365DMFCalls.js';
import startOfDayNextDayProductionUpdateXmlData from '../../../dmfDataManager/dmfDataTransformers/bakery/confirmStartOfDayNextDayProductionTransformer.js';
import path from 'path';
import QUEUE_TRIGGER_FUNCTION_NAMES from '../../../constants/azureFunctionConstant.js';

/**
 *  Bakery process confirm SOD Next Day Production Api.
 * @author B Govinda Narendra <c_bnarendra@costco.com>
 * @description This file is a starting point for dmfClientServices calls and for updating the packages, it copies files in blob and respective DMF enpoint calls are performed.
 * @param {any} task - queue message
 * @returns {Promise<{executionId: any;status: string;} | {status: string;error: any;}>}
 */
async function processStartOfDayNextDayProduction(task) {
  const operationName =
    task.operationName ?? QUEUE_TRIGGER_FUNCTION_NAMES.BAKERY_STARTOFDAYNEXTDAYPRODUCTION;

  const inputParams = task.data;

  const accessToken = task.accessToken;

  const uniqueTransactionId = task.correlationId;

  const startOfDayNextDayProductionConfig =
    d365ConfigConstants.startOfDayNextDayProductionBakeryConfig();

  const getFolderInfo = await getFolderDetails(
    startOfDayNextDayProductionConfig.uniqueFileName,
    startOfDayNextDayProductionConfig.extractedStartOfDayNextDayProductionFolderPath,
    inputParams,
  );
  const filePath = [
    ...getFolderInfo.staticFilePaths,
    `${path.join(getFolderInfo.sourcePath, startOfDayNextDayProductionConfig.startOfDayNextDayProductionXmlFileName)}`,
  ];

  await copyStaticFilesInDynamicBlobStorage(
    startOfDayNextDayProductionConfig.extractedStartOfDayNextDayProductionFolderPath,
    operationName,
    getFolderInfo,
    uniqueTransactionId,
  );

  await startOfDayNextDayProductionUpdateXmlData(
    inputParams,
    operationName,
    startOfDayNextDayProductionConfig,
    getFolderInfo,
    uniqueTransactionId,
  );
  return processDMFOperations(
    operationName,
    accessToken,
    inputParams.site,
    filePath,
    startOfDayNextDayProductionConfig.uniqueFileName,
    getFolderInfo.destinationZipPath,
    uniqueTransactionId,
  );
}
export default processStartOfDayNextDayProduction;
