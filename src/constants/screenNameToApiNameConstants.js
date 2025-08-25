/**
 * @author Subramanyam <c_vsubramanyam@costco.com>
 * @description gives the API name for the screen name
 * @returns { getApiName: () => Promise<{ DND: string; cwf: string; cdf: string; asp: string;
 * sod: string; bsodndp: string; cscp: string; cdp: string; cnp: string; bcodpu: string; mmf:
 * string; ahpp: string; sdcdf: string; updateSDP: string; fcpli: string;}>}
 */
const getApiName = () => {
  return {
    DND: 'UPDATE_DND_BAKERY',
    cwf: 'WEEKLY_FORECASTING_BAKERY',
    cdf: 'DAILY_FORECASTING_BAKERY',
    asp: 'APPROVE_PICK_LIST_BAKERY',
    sod: 'UPDATE_SOD_BAKERY',
    bsodndp: 'SOD_NEXT_DAY_BAKERY',
    cscp: 'SOD_CAKE_PRODUCTION_BAKERY',
    cdp: 'CONFIRM_DAILY_PRODUCTION_BAKERY',
    cnp: 'CONFIRM_DAILY_NEXT_DAY_BAKERY',
    bcodpu: 'CONFIRM_DAILY_CAKE_BAKERY',
    mmf: 'UPDATE_MIX_MATCH_BAKERY',
    ahpp: 'UPDATE_ADHOC_PRODUCTION_PLAN_BAKERY',
    sdcdf: 'CONFIRM_DAILY_FORECASTING_SERVICE_DELI',
    updateSDP: 'SAVE_DAY_PLAN_SERVICE_DELI',
    sdasp: 'APPROVE_PICK_LIST_SERVICE_DELI',
    udp: 'UPDATE_DAILY_PRODUCTION_PLAN_SERVICE_DELI',
    sdahpp: 'UPDATE_ADHOC_PRODUCTION_PLAN_SERVICE_DELI',
    fcdf: 'CONFIRM_DAILY_FORECASTING_FOOD_COURT',
    udpfc: 'UPDATE_DAILY_PRODUCTION_PLAN_FOOD_COURT',
    fcsod: 'SAVE_DAY_PLAN_FOOD_COURT',
    fcpli: 'APPROVE_PICK_LIST_FOOD_COURT',
  };
};

const COSMOS_SCREEN_TO_API = getApiName();

export default COSMOS_SCREEN_TO_API;
