/**
 * This is file which contains the common operatio unit test cases.
 * @author Aman Jain <c_amanjain@costco.com>
 */
import {describe, it} from 'mocha';
import chai from 'chai';
import commonOperations from '../../../src/services/common/commonOperations.js';
import expectedResponse from '../../mockData/commonMethodUtcMockData.js';
import MESSAGES from '../../../src/constants/messagesConstants.js';

const operationName = 'CommonOperationUnitTesting';
const expect = chai.expect;

describe('Common operations unit test case', () => {
  describe('validateResponse function', () => {
    it('Should return true if processing response is valid', async () => {
      const processResponse = expectedResponse.PROCESS_METHOD_RESPONSE;
      const response = commonOperations.validateResponse(processResponse, operationName);
      expect(response).to.be.true;
    });

    it('Should return false if processing response is empty', async () => {
      const processResponse = '';
      const response = commonOperations.validateResponse(processResponse, operationName);
      expect(response).to.be.false;
    });

    it('Should throw error if processing response contains error status', async () => {
      const processResponse = expectedResponse.PROCESS_METHOD_RESPONSE;
      const failedMessage = MESSAGES.COMMON.FETCH_EXECUTION_STATUS_FAILED;
      processResponse.status = 'Error';
      processResponse.error = failedMessage;
      try {
        commonOperations.validateResponse(processResponse, operationName);
      } catch (err) {
        expect(err.message).not.to.be.empty;
        expect(err.message).to.equal(failedMessage);
      }
    });
  });
});
