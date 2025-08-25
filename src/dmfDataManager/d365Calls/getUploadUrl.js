import axios from 'axios';
import logger from '../../utils/logger.js';
import MESSAGES from '../../constants/messagesConstants.js';
import ErrorTypes from '../../exceptions/errorTypes.js';
import errorHandlingFunctions from '../../exceptions/exceptionHandling.js';

/**
 * Makes axios call to get Upload BlobUrl
 * @author Aman Jain <c_amanjain@costco.com>
 * @param {any} accessToken
 * @param {any} azureWriteUrl
 * @param {any} fileName
 * @param {any} operationName
 * @param {any} uniqueTransactionId
 * @returns {Promise<any>}
 */
export default async function getUploadUrl(
  accessToken,
  azureWriteUrl,
  fileName,
  operationName,
  uniqueTransactionId,
) {
  const data = JSON.stringify({
    uniqueFileName: fileName,
  });
  const methodName = 'getUploadUrl';
  const config = {
    method: 'post',
    maxBodyLength: Infinity,
    url: azureWriteUrl,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    data: data,
  };

  const responseData = await axios.request(config);

  if (!responseData?.data?.value) {
    const failedMessage = MESSAGES.DMF_CLIENT.BLOB_URL_FETCH_FAILED;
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

  const blobResponse = JSON.parse(responseData.data.value)?.BlobUrl;

  logger.logInfo({
    correlationId: uniqueTransactionId,
    operationName,
    response: blobResponse,
    methodInfo: methodName,
  });

  return blobResponse;
}
