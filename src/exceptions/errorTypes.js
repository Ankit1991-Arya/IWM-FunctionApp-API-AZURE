/**
 * File defines all the common error type
 * @author Aman Jain <c_amanjain@costco.com>
 */
const ErrorTypes = {
  INVALID_TOKEN: {
    errorCode: 'INVALID_TOKEN',
    errorStatus: 401,
  },
  BAD_REQUEST: {
    errorCode: 'BAD_REQUEST',
    errorStatus: 400,
  },
  NOT_FOUND: {
    errorCode: 'NOT_FOUND',
    errorStatus: 404,
  },
  ALREADY_EXISTS: {
    errorCode: 'ALREADY_EXISTS',
    errorStatus: 400,
  },
  INTERNAL_SERVER_ERROR: {
    errorCode: 'INTERNAL_SERVER_ERROR',
    errorStatus: 500,
  },
  FORBIDDEN: {
    errorCode: 'FORBIDDEN',
    errorStatus: 403,
  },
  UNAUTHORIZED: {
    errorCode: 'UNAUTHORIZED',
    errorStatus: 401,
  },
  INVALID_LOG_TYPE: {
    errorCode: 'INVALID_LOG_TYPE',
    errorStatus: 500,
  },
  METHOD_NOT_ALLOWED: {
    errorCode: 'METHOD_NOT_ALLOWED',
    errorStatus: 405,
  },
  SERVICE_BUS_ERROR: {
    GeneralError: {
      errorCode: 'GeneralError',
      errorStatus: 404,
    },
    MessageNotFound: {
      errorCode: 'MessageNotFound',
      errorStatus: 404,
    },
    MessagingEntityNotFound: {
      errorCode: 'MessagingEntityNotFound',
      errorStatus: 404,
    },
    MessageSizeExceeded: {
      errorCode: 'MessageSizeExceeded',
      errorStatus: 413,
    },
    ServiceTimeout: {
      errorCode: 'ServiceTimeout',
      errorStatus: 408,
    },
    UnauthorizedAccess: {
      errorCode: 'UnauthorizedAccess',
      errorStatus: 401,
    },
  },
  AXIOS_ERROR: {
    ERR_FR_TOO_MANY_REDIRECTS: {
      errorCode: 'ERR_FR_TOO_MANY_REDIRECTS',
      errorStatus: 429,
    },
    ERR_BAD_OPTION_VALUE: {
      errorCode: 'ERR_BAD_OPTION_VALUE',
      errorStatus: 400,
    },
    ERR_BAD_OPTION: {
      errorCode: 'ERR_BAD_OPTION',
      errorStatus: 400,
    },
    ERR_NETWORK: {
      errorCode: 'ERR_NETWORK',
      errorStatus: 500,
    },
    ERR_DEPRECATED: {
      errorCode: 'ERR_DEPRECATED',
      errorStatus: 500,
    },
    ERR_BAD_RESPONSE: {
      errorCode: 'ERR_BAD_RESPONSE',
      errorStatus: 400,
    },
    ERR_BAD_REQUEST: {
      errorCode: 'ERR_BAD_REQUEST',
      errorStatus: 400,
    },
    ERR_NOT_SUPPORT: {
      errorCode: 'ERR_NOT_SUPPORT',
      errorStatus: 500,
    },
    ERR_INVALID_URL: {
      errorCode: 'ERR_INVALID_URL',
      errorStatus: 400,
    },
    ERR_CANCELED: {
      errorCode: 'ERR_CANCELED',
      errorStatus: 500,
    },
    ECONNABORTED: {
      errorCode: 'ECONNABORTED',
      errorStatus: 500,
    },
    ETIMEDOUT: {
      errorCode: 'ETIMEDOUT',
      errorStatus: 408,
    },
  },
};

export default ErrorTypes;
