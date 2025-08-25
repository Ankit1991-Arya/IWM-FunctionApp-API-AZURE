import {createLogger, transports, format} from 'winston';

/**
 * Configuration file for local logs.
 * @author Aman Jain <c_amanjain@costco.com>
 * @description Configuration file for local log to capture all the logs locally.
 */
const winstonLogger = createLogger({
  format: format.combine(format.timestamp(), format.json()),
  transports: [
    new transports.File({
      filename: 'logs.log',
    }),
  ],
});

export default winstonLogger;
