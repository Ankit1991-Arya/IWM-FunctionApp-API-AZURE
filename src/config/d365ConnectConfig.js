import MESSAGES from '../constants/messagesConstants.js';
import getAppConfigValue from '../utils/appConfigUtils.js';
import userFunctions from '../utils/userFunctions.js';

const D365_BASEURL = await getAppConfigValue('D365-baseUrl');
const D365_AZURE_WRITE_URL = await getAppConfigValue('azureWriteUrl');
const D365_NOTIFY_URL = await getAppConfigValue('notifyUrl');
const ERROR_URL = await getAppConfigValue('ERROR_URL');
/**
 * Config file to keep all the configuration related to D365 connection.
 * @author Aman Jain <c_amanjain@costco.com>
 */
const getD365Config = async () => {
  if (
    userFunctions.isEmpty(D365_BASEURL) ||
    userFunctions.isEmpty(D365_AZURE_WRITE_URL) ||
    userFunctions.isEmpty(D365_NOTIFY_URL) ||
    userFunctions.isEmpty(ERROR_URL)
  ) {
    throw new Error(MESSAGES.COMMON.D365_CONFIGURATION_FETCH_FAILED);
  }
  return {
    BASEURL: D365_BASEURL,
    DMF_CLIENT: {
      AZURE_WRITE_URL: D365_AZURE_WRITE_URL,
      NOTIFY_URL: D365_NOTIFY_URL,
      ERROR_URL: ERROR_URL,
    },
  };
};

const D365_CONFIG = await getD365Config();

export default D365_CONFIG;
