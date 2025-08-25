import {getFolderDetails} from '../../../dmfDataManager/fileOperationMethods.js';
import {copyStaticFilesInDynamicBlobStorage} from '../../../dmfDataManager/blobStorageFileManager.js';
import d365ConfigConstants from '../../../utils/constantsConfig.js';
import mixAndMatchFlavorUpdateXmlData from '../../../dmfDataManager/dmfDataTransformers/bakery/updateMixAndMatchFlavorTransformer.js';
import processDMFOperations from '../../../dmfDataManager/d365Calls/d365DMFCalls.js';
import QUEUE_TRIGGER_FUNCTION_NAMES from '../../../constants/azureFunctionConstant.js';
import path from 'path';

/**
 *  Bakery process mix and match flavor Api.
 * @author Fathima S <c_fs@costco.com>
 * @description Starting point where all dmf activities like update packages, copy packages files in blob storage and DMF enpoint calls are performed.
 * @param {any} task - queue message
 * @returns {Promise<{executionId: any;status: string;} | {status: string;error: any;}>}
 */
async function processMixAndMatchFlavor(task) {
  const operationName =
    task.operationName ?? QUEUE_TRIGGER_FUNCTION_NAMES.BAKERY_MIX_AND_MATCH_FLAVOR;
  const mixAndMatchParams = task.data;
  const accessToken = task.accessToken;
  const uniqueTransactionId = task.correlationId;
  const mixAndMatchFlavorConfig = d365ConfigConstants.mixAndMatchFlavorBakeryConfig();
  const getFolderInfo = await getFolderDetails(
    mixAndMatchFlavorConfig.uniqueFileName,
    mixAndMatchFlavorConfig.mixAndMatchFlavorFolderPath,
    mixAndMatchParams,
  );

  const filePaths = [
    ...getFolderInfo.staticFilePaths,
    `${path.join(getFolderInfo.sourcePath, mixAndMatchFlavorConfig.mixAndMatchFlavorXmlFileName)}`,
  ];

  await copyStaticFilesInDynamicBlobStorage(
    mixAndMatchFlavorConfig.mixAndMatchFlavorFolderPath,
    operationName,
    getFolderInfo,
    uniqueTransactionId,
  );

  await mixAndMatchFlavorUpdateXmlData(
    mixAndMatchParams,
    operationName,
    mixAndMatchFlavorConfig,
    getFolderInfo,
    uniqueTransactionId,
  );

  return processDMFOperations(
    operationName,
    accessToken,
    mixAndMatchParams.site,
    filePaths,
    mixAndMatchFlavorConfig.uniqueFileName,
    getFolderInfo.destinationZipPath,
    uniqueTransactionId,
  );
}

export default processMixAndMatchFlavor;
