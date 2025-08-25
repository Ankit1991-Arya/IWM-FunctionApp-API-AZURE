import ASB_CONFIG from './azureServiceBusConfig.js';
import D365_CONFIG from './d365ConnectConfig.js';
import DMF_ENTITY_MAPPING from '../constants/DMFEntityMappingConstants.js';
import COSMOS_SCREEN_TO_API from '../constants/screenNameToApiNameConstants.js';
/**
 * Configuration file for the application.
 * @author Aman Jain <c_amanjain@costco.com>
 * @description Set Configuration related application insights,logging,node environment.
 */
export default {
  D365_CONFIG: D365_CONFIG,
  ASB_CONFIG: ASB_CONFIG,
  APPINSIGHTS_LOGGING: true,
  DEBUG_LOGGING: true,
  LOCAL_LOGGING: false,
  COSMOS_SCREEN_TO_API: COSMOS_SCREEN_TO_API,
  DMF_ENTITY_MAPPING: DMF_ENTITY_MAPPING,
  TIMEZONE: process.env['TZ'] || 'America/Los_Angeles',
};
