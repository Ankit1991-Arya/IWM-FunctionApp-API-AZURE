/**
 * Generate Access Token.
 * @author Aman Jain <c_amanjain@costco.com>
 * @description This file contains the function to generate access token from D365 in our middleware.
 * @returns {Promise<any>} access_token
 */
import getAppConfigValue from '../utils/appConfigUtils.js';
import axios from 'axios';
import https from 'https';
import MESSAGES from '../constants/messagesConstants.js';
import ErrorTypes from '../exceptions/errorTypes.js';
import userFunctions from './userFunctions.js';
import errorHandlingFunctions from '../exceptions/exceptionHandling.js';

const tokenURL = await getAppConfigValue('tokenUrl');
const resourceUrl = await getAppConfigValue('D365-baseUrl');
const clientSecret = await getAppConfigValue('clientSecret');
const grantType = await getAppConfigValue('grantType');
const clientId = await getAppConfigValue('clientId');

const generateAccessToken = async (uniqueTransactionId, operationName) => {
  const agent = new https.Agent({
    rejectUnauthorized: false,
  });
  const headerconfig = {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  };
  const formData = new FormData();
  formData.append('client_id', clientId);
  formData.append('grant_type', grantType);
  formData.append('client_secret', clientSecret);
  formData.append('resource', resourceUrl);

  const response = await axios.post(tokenURL, formData, {
    httpsAgent: agent,
    headers: headerconfig,
  });
  if (
    !response ||
    !response.data ||
    !response.data.access_token ||
    userFunctions.isEmpty(response.data.access_token)
  ) {
    const failedMessage = MESSAGES.COMMON.ACCESSTOKEN_NOT_PROVIDED;
    errorHandlingFunctions.handleErrorResponse(
      operationName,
      '',
      failedMessage,
      'generateAccessTokenD365 > generateAccessToken',
      ErrorTypes.UNAUTHORIZED,
      uniqueTransactionId,
    );
    throw new Error(failedMessage);
  }
  return response.data.access_token;
};
export default generateAccessToken;
