import {APP_NAME} from '../constants/appConfigConstants.js';
import getAppConfigClient from '../config/appConfig.js';
import MESSAGES_FUNCTIONS from '../constants/messageFunctionConstants.js';

/**
 *  Utils file for app config to fetch the values.
 * @author Aman Jain <c_amanjain@costco.com>
 * @param {any} keyName - Represent the azure application configuration key
 * @returns {Promise<any>} - Return azure application configuration value
 */
const getAppConfigValue = async keyName => {
  try {
    const appConfigClient = await getAppConfigClient();

    const setting = await appConfigClient.getConfigurationSetting({
      key: `${APP_NAME}-${keyName}`,
    });

    return setting.value;
  } catch (error) {
    throw new Error(MESSAGES_FUNCTIONS.APP_CONFIG_FETCH_FAILED.message(APP_NAME, keyName, error));
  }
};

export default getAppConfigValue;
