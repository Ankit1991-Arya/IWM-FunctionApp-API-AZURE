/**
 * This is file which contains the unit test cases for the user functions.
 * @author Aman Jain <c_amanjain@costco.com>
 */
import {describe, it} from 'mocha';
import chai from 'chai';
import userFunctions from '../../src/utils/userFunctions.js';
import {DateTime} from 'luxon';
import {
  taskPaths,
  cosmosItemListConstantsFilter,
  cosmosItemConstantsFilter,
} from '../../src/constants/cosmosItemConstants.js';
import config from '../../src/config/config.js';

const expect = chai.expect;

describe('User functions unit test case', () => {
  describe('isEmpty function', () => {
    it('Should return true for null value', async () => {
      const response = userFunctions.isEmpty(null);
      expect(response).to.be.true;
    });

    it('Should return true for undefined value', async () => {
      const response = userFunctions.isEmpty(undefined);
      expect(response).to.be.true;
    });

    it('Should return true for empty string', async () => {
      const response = userFunctions.isEmpty('');
      expect(response).to.be.true;
    });

    it('Should return true for empty array', async () => {
      const response = userFunctions.isEmpty([]);
      expect(response).to.be.true;
    });

    it('Should return true for empty object', async () => {
      const response = userFunctions.isEmpty({});
      expect(response).to.be.true;
    });

    it('Should return false for a non empty value', async () => {
      const response = userFunctions.isEmpty('FG');
      expect(response).to.be.false;
    });
  });

  describe('getCombinedValue function', () => {
    it('Should concatenate 2 variable as per required format', async () => {
      const expectedResponse = '460-62';
      const actualResponse = userFunctions.getCombinedValue('460', '62', '-');
      expect(actualResponse).to.be.equal(expectedResponse);
    });
  });

  describe('generateCorrelationId function', () => {
    it('Should generate unique UUIds', async () => {
      const uuid1 = userFunctions.generateCorrelationId();
      const uuid2 = userFunctions.generateCorrelationId();
      expect(uuid1).to.not.equal(uuid2);
    });
  });

  describe('splitUrl function', () => {
    it('Should split the url and given domain and endpoint', async () => {
      const d365Config = config.D365_CONFIG;
      const baseD365Url = d365Config.BASEURL;
      const dmfClient = d365Config.DMF_CLIENT;
      const notifyUrl = baseD365Url.concat(dmfClient.NOTIFY_URL);
      const response = userFunctions.splitUrl(notifyUrl, '.com');
      const domainUrl = `${response.domain}/`;
      expect(response).to.not.be.empty;
      expect(domainUrl).to.equal(baseD365Url);
    });
  });

  describe('transformBooleanToString function', () => {
    it('Should return string No if passing parameter is empty', async () => {
      const response = userFunctions.transformBooleanToString('');
      expect(response).to.not.be.empty;
      expect(response).to.equal('No');
    });

    it('Should return string Yes', async () => {
      const response = userFunctions.transformBooleanToString('True');
      expect(response).to.not.be.empty;
      expect(response).to.equal('Yes');
    });

    it('Should return string No', async () => {
      const response = userFunctions.transformBooleanToString('False');
      expect(response).to.not.be.empty;
      expect(response).to.equal('No');
    });
  });

  describe('extractDayFromDate function', () => {
    it('should return the correct day of the week', () => {
      expect(userFunctions.extractDayFromDate('2023-07-11')).to.equal('Tuesday');
      expect(userFunctions.extractDayFromDate('2024-01-01')).to.equal('Monday');
      expect(userFunctions.extractDayFromDate('2022-12-31')).to.equal('Saturday');
    });
  });

  describe('getCurrentDate function', () => {
    it('should return the current date in the expected format', () => {
      const originalDateTimeLocal = DateTime.local;
      DateTime.local = () => DateTime.fromISO('2024-07-11T00:00:00').setZone(config.TIMEZONE);

      const currentDate = userFunctions.getCurrentDate();
      expect(currentDate).to.equal('2024-07-10T00:00:00');

      DateTime.local = originalDateTimeLocal;
    });
  });

  describe('getItemNoFromTask function', () => {
    it('Should return itemNo when the function is called', async () => {
      const task = {
        executeFunctionName: 'processUpdateAdhocProductionPlanBakery',
        inputParams: {
          itemList: [
            {
              itemNo: '4000',
            },
          ],
        },
      };
      const result = userFunctions.getItemNosFromTask(task, taskPaths, cosmosItemConstantsFilter);
      expect(result).to.be.a('array');
    });

    it('Should return itemNo when the function is called for daily cake production', async () => {
      const task = {
        executeFunctionName: 'processDailyCakeProductionBakery',
        inputParams: {
          itemList: [
            {
              itemNo: '4000',
            },
          ],
        },
      };
      const result = userFunctions.getItemNosFromTask(task, taskPaths, cosmosItemConstantsFilter);
      expect(result).to.be.a('array');
    });
  });

  describe('getItemList function', () => {
    it('Should return itemList when the function is called', async () => {
      const cosmosDoc = {
        isSynced: false,
        itemList: [
          {
            itemNo: '123',
          },
        ],
      };
      const result = userFunctions.getItemList(cosmosDoc, cosmosItemListConstantsFilter);
      expect(result).to.be.a('array');
    });

    it('Should return undefined if itemList not found', async () => {
      const cosmosDoc = {
        isSynced: false,
        ITEMLIST: [
          {
            itemNo: '123',
          },
        ],
      };
      const result = userFunctions.getItemList(cosmosDoc, cosmosItemListConstantsFilter);
      expect(result).to.be.undefined;
    });
  });

  describe('getItemObject from cosmos function', () => {
    it('Should return item object with specified itemNo and pull type', async () => {
      const itemList = [
        {
          ItemId: 'US-000620',
          PULL1STATUS: 5,
          PULL1STATUSAction: 'Confirm',
          inProgressPULL1STATUS: true,
          d365StatusPULL1STATUS: false,
          reasonPULL1STATUS: '',
        },
      ];
      const result = userFunctions.findItemWithDynamicPropertyProductionPlan(
        itemList,
        'US-000620',
        'PULL1STATUS',
      );
      expect(result).to.be.a('object');
    });
  });

  describe('getReqChannel function', () => {
    it('Should return appropriate string value when the function is called', async () => {
      const task = {
        reqChannel: 'web',
      };
      const result = userFunctions.getReqChannel(task.reqChannel);
      expect(result).to.be.a('string');
    });

    it('Should return unkown string value when the function is called', async () => {
      const task = {
        data: 'req1',
      };
      const result = userFunctions.getReqChannel(task.reqChannel);
      expect(result).to.equal('unknown');
    });
  });

  describe('Extract day from date', () => {
    it('should return the correct day for a given date', () => {
      const sampleDates = [
        {value: '2024-04-29', expected: 'Monday'},
        {value: '2024-05-01', expected: 'Wednesday'},
        {value: '2024-02-29', expected: 'Thursday'},
      ];

      sampleDates.forEach(date => {
        expect(userFunctions.extractDayFromDate(date.value)).to.equal(date.expected);
      });
    });
  });

  describe('getFormattedTransactionDate', () => {
    it('should return a string in the correct format', () => {
      const formattedDate = userFunctions.getFormattedTransactionDate();
      expect(formattedDate).to.be.a('string');
      expect(formattedDate).to.match(/^\d{4}-\d{2}-\d{2}T00:00:00$/);
    });
  });

  describe('getPullKey', () => {
    it('should return the correct pull key if it exists in the map', () => {
      const scheduleKey = 'exception';
      const expectedPullKey = 'Exception';
      const result = userFunctions.getPullKey(scheduleKey);
      expect(result).to.equal(expectedPullKey);
    });
  });

  describe('findItemIndexFromCosmos', () => {
    it('should return the index position of the item if it exists with the specified itemNo and pullKey', () => {
      const cosmosItems = {
        itemList: [
          {ItemId: '1', Pull8AM: 90},
          {ItemId: '2', Pull1PM: 23},
        ],
      };
      const updateItem = {itemNo: '2'};
      const pullKey = 'Pull1PM';
      const expectedIndex = 1;
      const result = userFunctions.findItemIndexFromCosmos(cosmosItems, updateItem, pullKey);
      expect(result).to.equal(expectedIndex);
    });

    it('should return -1 if the item does not exist with the specified itemNo and pullKey', () => {
      const cosmosItems = {
        itemList: [
          {ItemId: '1', Pull8AM: 9},
          {ItemId: '3', RACK3PM: 8},
        ],
      };
      const updateItem = {itemNo: '2'};
      const pullKey = 'Pull1PM';
      const expectedIndex = -1;
      const result = userFunctions.findItemIndexFromCosmos(cosmosItems, updateItem, pullKey);
      expect(result).to.equal(expectedIndex);
    });
  });

  describe('generateAlphanumericString', () => {
    it('should return a 6-character string', () => {
      const result = userFunctions.generateAlphanumericString();
      expect(result).to.have.lengthOf(6);
    });

    it('should start with an uppercase alphabet', () => {
      const result = userFunctions.generateAlphanumericString();
      expect(result).to.match(/^[A-Z]/);
    });

    it('should have the last 5 characters as numbers', () => {
      const result = userFunctions.generateAlphanumericString();
      expect(result.substring(1)).to.match(/^[0-9]{5}/);
    });

    it('should generate a value with the expected format', () => {
      const result = userFunctions.generateAlphanumericString();
      expect(result).to.have.lengthOf(6);
      expect(result).to.match(/^[A-Z][0-9]{5}/);
    });
  });
});
