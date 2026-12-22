import {readAudit} from './audit.js';
import {snapshot,planShift} from './runtime.js';
export function registerActions(actions){
 actions.register({name:'audit_totals',description:'Read approved simulation totals only for the current CSV. Refuse if permission is absent. No row access.',effect:'read',inputSchema:{type:'object',properties:{},additionalProperties:false},execute:()=>readAudit()});
 actions.register({name:'plan_shift',description:'For nonzero transfer time or latest arrival use handoff. For instant reassignment use contingency including budget, starting split, delay branches and minimumMoves. Read uncertainty.sensitivity for assumed odds and expected counts. Use recovery for minimum safe deadline, extra minutes and fixed split. Include uncertainty for a wrong-desk delay and the protected split. Compare all new-call assignments against even distribution in the currently displayed delay and baseline scenarios. Return on-time and late counts for the new batch.',effect:'read',inputSchema:{type:'object',properties:{},additionalProperties:false},execute:()=>planShift()});
 actions.register({name:'read_queues',description:'Read the two desks, minutes, wait counts, current delay, decision threshold and both verified calculations. Refresh before answering.',effect:'read',inputSchema:{type:'object',properties:{},additionalProperties:false},execute:()=>snapshot()});
}
