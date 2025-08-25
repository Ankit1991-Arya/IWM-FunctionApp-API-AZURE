import axios from 'axios';
import logger from '../../utils/logger.js';
import MESSAGES from '../../constants/messagesConstants.js';
import ErrorTypes from '../../exceptions/errorTypes.js';
import errorHandlingFunctions from '../../exceptions/exceptionHandling.js';

/**
 * Makes axios call to import the package to d365
 * @author Aman Jain <c_amanjain@costco.com>
 * @param {any} accessToken
 * @param {any} blobUrl
 * @param {any} notifyUrl
 * @param {any} uniqueFileName
 * @param {any} site
 * @param {any} uniqueTransactionId
 * @returns {Promise<any>}
 */
export default async function importPackageToD365(
  accessToken,
  blobUrl,
  notifyUrl,
  uniqueFileName,
  site,
  operationName,
  uniqueTransactionId,
) {
  const methodName = 'notifyUploadPackageToD365 > importPackageToD365';
  const data = JSON.stringify({
    definitionGroupId: uniqueFileName,
    packageUrl: blobUrl,
    executionId: '',
    execute: 'True',
    overwrite: 'True',
    legalEntityId: site,
  });

  const config = {
    method: 'post',
    maxBodyLength: Infinity,
    url: notifyUrl,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    data: data,
  };

  logger.logInfo({
    correlationId: uniqueTransactionId,
    operationName,
    payload: data,
    message: MESSAGES.DMF_CLIENT.IMPORT_PACKAGE,
    methodInfo: methodName,
  });

  const responseData = await axios.request(config);

  if (!responseData?.data?.value) {
    const failedMessage = MESSAGES.DMF_CLIENT.IMPORT_PACKAGE_FAILED;
    errorHandlingFunctions.handleErrorResponse(
      operationName,
      '',
      failedMessage,
      methodName,
      ErrorTypes.AXIOS_ERROR.ERR_BAD_RESPONSE,
      uniqueTransactionId,
    );
    throw new Error(failedMessage);
  }

  return responseData.data?.value;
}
