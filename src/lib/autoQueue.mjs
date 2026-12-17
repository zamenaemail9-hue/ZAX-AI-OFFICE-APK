// One batch, sequential requests. No external actions or automatic approval.
export function selectQueue(tasks, projectId = 'all', max = 10) {
  const weight = {high: 0, medium: 1, low: 2};
  return tasks.filter(t=>t.status==='pending' && t.assignee!=='ceo' && (projectId==='all'||t.project_id===projectId))
    .sort((a,b)=>(weight[a.priority]??1)-(weight[b.priority]??1)||a.created_at.localeCompare(b.created_at)).slice(0,max).map(t=>t.id);
}
export async function runQueue({ids, shouldStop, eligible, execute, outcome, onStep, delay}) {
  let attempted=0, ready=0, blocked=0, skipped=0;
  for(const id of ids){
    if(shouldStop()) break;
    if(!eligible(id)){skipped++;continue;}
    attempted++;onStep(id,attempted);
    await execute(id);
    const result=outcome(id);
    if(result==='waiting_approval') ready++;
    else {blocked++;break;} // stop on any error or unexpected state, no retries
    if(shouldStop()) break;
    if(id!==ids.at(-1)) await delay();
  }
  return {attempted,ready,blocked,skipped,stopped:shouldStop()};
}
