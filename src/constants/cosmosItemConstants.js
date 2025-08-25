/**
 * Constant file to keep all the constants related to cosmos itemlist
 * @author B Govinda Narendra <c_bnarendra@costco.com>
 */
const dataItemListItemNo = 'data.itemList';
export const taskPaths = {
  //Bakery
  processUpdateAdhocProductionPlanBakery: 'inputParams.itemList',
  processDailyCakeProductionBakery: 'data.backUpItemList',
  processDailyCakeProductionFreezerBakery: 'data.freezerItemList',
  processApprovePickListBakery: dataItemListItemNo,
  processDailyNextDayProductionBakery: dataItemListItemNo,
  processDailyProductionPlanBakery: 'data.itemNo',
  processDndItemStatusBakery: dataItemListItemNo,
  //ServiceDeli
  processDailyProductionPlanServiceDeli: dataItemListItemNo,
  processApproveSupplyPickListServiceDeli: dataItemListItemNo,
  processAdHocProductionPlanServiceDeli: dataItemListItemNo,
  //FoodCourt
  processApprovePickListFoodCourt: dataItemListItemNo,
  processDailyProductionFoodCourt: 'data.itemList[0].itemNo',
};

export const cosmosItemConstantsFilter = [
  'itemId',
  'ItemId',
  'itemNo',
  'ItemNumber',
  'RMItemID',
  'ItemID',
  'lineItemId',
];

export const cosmosItemListConstantsFilter = [
  'itemList',
  'ItemList',
  'nextDayProdItemList',
  'backUpItemList',
  'freezerItemList',
];

export const pullScheduleMap = new Map([
  ['eightAMPull', 'Pull8AM'],
  ['onePMPull', 'Pull1PM'],
  ['threePMRack', 'Rack3PM'],
  ['npPull', 'PullNP'],
  ['exception', 'Exception'],
]);
