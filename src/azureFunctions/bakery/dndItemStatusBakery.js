import {app} from '@azure/functions';
import config from '../../config/config.js';
import handleQueueMessage from '../common/messageHandler.js';
import QUEUE_TRIGGER_FUNCTION_NAMES from '../../constants/azureFunctionConstant.js';

const ASB_CONFIG = config.ASB_CONFIG;

/**
 * Azure service bus queue trigger function.
 * @author Shishir Katiyar <c_skatiyar@costco.com>
 * @description Function app picks the message and pass it to executeService function.
 * @param {string} name - dndItemStatusBakery.
 * @param {ServiceBusQueueFunctionOptions} options - Configuration options describing the inputs, outputs, and handler for this function.
 */

app.serviceBusQueue(QUEUE_TRIGGER_FUNCTION_NAMES.BAKERY_UPDATE_DND, {
  connection: ASB_CONFIG.CONNECTION_NAME,
  queueName: ASB_CONFIG.QUEUE_NAMES.ASB_UPDATEDND_BAKERY,
  handler: async (message, context) => {
    message.isExecutionIdAtItemLevel = true;
    message.isUpdateDND = true;
    await handleQueueMessage(message, context);
  },
});
