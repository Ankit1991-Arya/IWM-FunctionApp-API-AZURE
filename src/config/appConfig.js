import {AppConfigurationClient} from '@azure/app-configuration';
import {APP_CONFIG_CONNECTIONSTRING} from '../constants/appConfigConstants.js';
import MESSAGES from '../constants/messagesConstants.js';
import userFunctions from '../utils/userFunctions.js';
import {fileURLToPath} from 'url';
import path, {dirname} from 'path';
import fs from 'fs';

//It is for execution of unit testing
const currDir = dirname(fileURLToPath(import.meta.url));
const settingsPath = path.join(currDir, '../../local.settings.json');
if (fs.existsSync(settingsPath)) {
  const settings = JSON.parse(fs.readFileSync(settingsPath, 'utf-8')).Values;
  Object.keys(settings).forEach(key => {
    process.env[key] = settings[key];
  });
}

let appConfigClient = null;

/**
 * Setup file for app config.
 * @author Aman Jain <c_amanjain@costco.com>
 * @description App config to create the client and help fetch the values.
 * @returns {Promise<any>} Promise object represents config client.
 */
const getAppConfigClient = async () => {
  if (!userFunctions.isEmpty(appConfigClient)) {
    return appConfigClient;
  }

  if (userFunctions.isEmpty(APP_CONFIG_CONNECTIONSTRING)) {
    throw new Error(MESSAGES.COMMON.CONNECTIONSTRING_ERROR);
  }

  const env = process.env['NODE_ENV'] || 'ADT';

  appConfigClient = new AppConfigurationClient(APP_CONFIG_CONNECTIONSTRING[env]);

  return appConfigClient;
};

export default getAppConfigClient;
