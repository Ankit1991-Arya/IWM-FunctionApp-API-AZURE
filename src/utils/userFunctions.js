import randomUUID from 'crypto';
import {DateTime} from 'luxon';
import config from '../config/config.js';
import get from 'lodash/get.js';
import MESSAGES from '../constants/messagesConstants.js';
import {pullScheduleMap} from '../constants/cosmosItemConstants.js';

/**
 * User defined functions.
 * @author Aman Jain <c_amanjain@costco.com>
 */
const userFunctions = {
  /**
   * Function is mainly used to check for all the null/undefined scenarios.
   * @author Aman Jain <c_amanjain@costco.com>
   * @returns {boolean}
   */
  isEmpty: value => {
    if (value === null || value === undefined) {
      return true;
    }
    if (typeof value === 'string' && value.trim() === '') {
      return true;
    }
    if (Array.isArray(value) && value.length === 0) {
      return true;
    }
    return typeof value === 'object' && Object.keys(value).length === 0;
  },
  /**
   * Function is used to concatenate 2 variable as per required formats.
   * @author Aman Jain <c_amanjain@costco.com>
   * @param {any} value1 -First value
   * @param {any} value2 -Second value
   * @param {any} combineWith - Represent single character ex. -
   * @returns {string}
   */
  getCombinedValue: (value1, value2, combineWith) => {
    return value1.concat(combineWith).concat(value2);
  },
  /**
   * Function is used to generate random uuids for each logging statements.
   * @author Aman Jain <c_amanjain@costco.com>
   * @param {any} task -request message
   * @returns {string} Represent unique random uuid
   */
  generateCorrelationId: task => {
    if (
      !userFunctions.isEmpty(task) &&
      Object.hasOwn(task, 'correlationId') &&
      !userFunctions.isEmpty(task.correlationId)
    ) {
      return task.correlationId;
    }
    return randomUUID.randomUUID();
  },
  /**
   *  Mainly used to divide a string as per given delimiter.
   * @author Aman Jain <c_amanjain@costco.com>
   * @param {any} url
   * @param {any} searchString - Delimiter
   * @returns {object} Represent domain and endpoint of url
   */
  splitUrl: (url, searchString) => {
    const index = url.indexOf(searchString);
    const domain = url.substring(0, index + 4);
    const endPoint = url.substring(index + 4);
    return {domain, endPoint};
  },
  /**
   *  Function transforms a given boolean value to string.
   * @author Aman Jain <c_amanjain@costco.com>
   * @param {any} item
   * @returns {string} Represent transformed string value
   */
  transformBooleanToString: item => {
    if (userFunctions.isEmpty(item)) {
      return 'No';
    }
    return item.toUpperCase().trim() === 'TRUE' ? 'Yes' : 'No';
  },
  /**
   * Function extract the day component from a given data.
   * @author Shishir Katiyar <c_skatiyar@costco.com>
   * @param {any} value - date
   * @returns {string} Represent the day of a given date
   */
  extractDayFromDate: value => {
    const weekday = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const date = new Date(value);
    return weekday[date.getUTCDay()];
  },
  /**
   *  Function is designed to return the current date.
   * @author Shishir Katiyar <c_skatiyar@costco.com>
   * @returns {string} Represent current date
   */
  getCurrentDate: () => {
    return DateTime.local().setZone(config.TIMEZONE).toFormat('yyyy-MM-dd').concat('T00:00:00');
  },
  /**
   * This function returns the item number from the task.
   * @author B Govinda Narendra <c_bnarendra@costco.com>
   * @description This function returns the itemNo from the provided task
   * @param {any} task
   * @param {any} path
   * @returns {string} Represent transformed string value
   */
  getItemNosFromTask: (task, paths, constantFilter) => {
    const propertyPath = paths[task.executeFunctionName];
    const items = get(task, propertyPath, []);
    if (Array.isArray(items)) {
      for (const prop of constantFilter) {
        const itemNos = items.map(item => get(item, prop)).filter(Boolean);
        if (itemNos.length > 0) {
          return itemNos;
        }
      }
    }
    return [];
  },
  /**
   * This functino returns the object according to the given serachValue.
   * @author B Govinda Narendra <c_bnarendra@costco.com>
   * @description This function returns the object based upon the given itemNo in the comsosDB
   * @param {any} task
   * @param {any} propertyNames,
   * @param {any} searchValue
   * @returns {object} Required object
   */
  findItemWithDynamicProperty: (itemList, constantFilter, searchValue) => {
    return itemList.filter(item =>
      searchValue.some(val => constantFilter.some(prop => item[prop] === val)),
    );
  },
  /**
   * This function returns the item list from the given object.
   * @author B Govinda Narendra <c_bnarendra@costco.com>
   * @description This function returns the item list in comsosDB
   * @param {any} cosmosDoc
   * @param {any} itemListFilter,
   * @returns {object} Required object
   */
  getItemList: (cosmosDoc, itemListFilter) => {
    const foundProperty = itemListFilter.find(prop => cosmosDoc?.[prop] !== undefined);
    return cosmosDoc[foundProperty];
  },
  /**
   * This functions returns the request channel type.
   * @author B Govinda Narendra <c_bnarendra@costco.com>
   * @description This function returns the request channel in task
   * @param {any} task
   * @returns {string} Required object
   */
  getReqChannel: task => {
    if (!task?.reqChannel) {
      return MESSAGES.SUBSCRIPTION_CHANNEL_DEFAULT_VALUE;
    } else {
      return task.reqChannel;
    }
  },
  /**
   * This function returns the object according to the given serachValue.
   * @author Aman Bharadwaj <c_amanbharadwaj@costco.com>
   * @description This function returns the object based upon the given itemId and pull type in the comsosDB
   * @param {any} itemList
   * @param {any} searchValue,
   * @param {any} pullType
   * @returns {object} Required object
   */
  findItemWithDynamicPropertyProductionPlan: (itemList, searchValue, pullType) => {
    let list;
    itemList.forEach(item => {
      if (item['ItemId'] === searchValue && Object.prototype.hasOwnProperty.call(item, pullType)) {
        list = item;
      }
    });
    return list;
  },
  /**
   *  Function return item No from task.
   * @author B Govinda Narendra <c_bnarendra@costco.com>
   * @description This function returns the itemNo from the provided task
   * @param {any} task
   * @param {any} path
   * @returns {string} Represent transformed string value
   */
  getItemNoFromTask: (task, paths) => {
    const propertyPath = paths[task.executeFunctionName];
    return get(task, propertyPath);
  },
  /**
   *  Function to fetch date.
   * @author Fathima S <c_fs@costco.com>
   * @returns {string} Represent transformed date
   */
  getFormattedTransactionDate: () => {
    return DateTime.local().setZone(config.TIMEZONE).toFormat('yyyy-MM-dd').concat('T00:00:00');
  },
  /**
   *  Function to get cosmos pull key from map.
   * @author Fathima S <c_fs@costco.com>
   * @description This function returns pull key
   * @param {any} scheduleKey
   * @returns {string} Required string
   */
  getPullKey: scheduleKey => {
    return pullScheduleMap.get(scheduleKey) || 'Unknown';
  },
  /**
   *  Function to fetch the index position of update item from cosmos
   * @author Fathima S <c_fs@costco.com>
   * @description This function returns index position of update item from cosmos item list
   * @param {any} cosmosItems
   * @param {any} updateItem
   * @param {any} pullKey
   * @returns {number} - The index position.
   */
  findItemIndexFromCosmos: (cosmosItems, updateItem, pullKey) => {
    return cosmosItems.itemList.findIndex(item => {
      return item.ItemId === updateItem.itemNo && Object.hasOwn(item, pullKey);
    });
  },
  /**
   *  Function to generate the journal id for the update DND
   * @author Shishir Katiyar<c_skatiyar@costco.com>
   * @description This function generates the journal id for the update DND
   * @returns {number} - Journal Number.
   */
  generateAlphanumericString: () => {
    const alphabet = String.fromCharCode(Math.floor(randomUUID.randomInt(1, 26)) + 65);
    const numbers = Math.floor(randomUUID.randomInt(1, 90000)) + 9999;
    return alphabet + numbers.toString().padStart(5, '0');
  },
};

export default userFunctions;
