/**
 * This is file which contains the unit test cases for exception handling.
 * @author Aman Jain <c_amanjain@costco.com>
 */
import chai from 'chai';
import {describe, it} from 'mocha';
import {ServiceBusError} from '@azure/service-bus';
import {AxiosError} from 'axios';
import expectedResponse from '../mockData/commonMethodUtcMockData.js';
import errorHandlingFunctions from '../../src/exceptions/exceptionHandling.js';

const expect = chai.expect;

describe('Common exception handling unit test case', () => {
  describe('Get error type', () => {
    it('Should throw error type object', () => {
      for (const code of Object.keys(expectedResponse.ERROR_TYPES)) {
        const errorType = expectedResponse.ERROR_TYPES[code];
        const err = {
          response: {
            status: errorType.errorStatus,
          },
        };
        const result = errorHandlingFunctions.getErrorType(err);
        expect(result.errorCode).to.be.equal(errorType.errorCode);
        expect(result.errorStatus).to.be.equal(errorType.errorStatus);
      }
    });
  });

  describe('Get error specific code block', () => {
    it('Should throw error object when it is instance of serviceBus error', async () => {
      const err = new ServiceBusError('ServiceBus', 'GeneralError');
      const response = errorHandlingFunctions.getSpecificErrorCodeBlock(err);
      expect(response).to.have.all.keys('errorCode', 'errorStatus');
    });

    it('Should throw error object when it is instance of axios error', async () => {
      const err = new AxiosError('Axios Error', 200, 'config', {
        statusMessage: 'Axios Status message',
        statusCode: '401',
      });
      const response = errorHandlingFunctions.getSpecificErrorCodeBlock(err);
      expect(response).to.have.all.keys('errorCode', 'errorStatus');
    });

    it('Should throw error object when code is ENOENT', async () => {
      const err = {code: 'ENOENT'};
      const response = errorHandlingFunctions.getSpecificErrorCodeBlock(err);
      expect(response).to.have.all.keys('errorCode', 'errorStatus');
    });

    it('Should throw error object when it is instance of type error', async () => {
      const err = new TypeError('Type Error');
      const response = errorHandlingFunctions.getSpecificErrorCodeBlock(err);
      expect(response).to.have.all.keys('errorCode', 'errorStatus');
    });

    it('Should throw error object when it is instance of reference error', async () => {
      const err = new ReferenceError('ReferenceError');
      const response = errorHandlingFunctions.getSpecificErrorCodeBlock(err);
      expect(response).to.have.all.keys('errorCode', 'errorStatus');
    });

    it('Should throw error object when it is instance of syntax error', async () => {
      const err = new SyntaxError('SyntaxError');
      const response = errorHandlingFunctions.getSpecificErrorCodeBlock(err);
      expect(response).to.have.all.keys('errorCode', 'errorStatus');
    });

    it('Should throw error object', async () => {
      const err = {response: {status: 401}};
      const response = errorHandlingFunctions.getSpecificErrorCodeBlock(err);
      expect(response).to.have.all.keys('errorCode', 'errorStatus');
    });
  });
});
