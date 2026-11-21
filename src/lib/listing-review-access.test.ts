import { test } from 'node:test';
import assert from 'node:assert/strict';
const url=process.env['SUPABASE_URL'];
const key=process.env['SUPABASE_PUBLISHABLE_KEY'];
if(!url||!key) throw new Error('Public database configuration is required for listing review access tests.');
const headers={apikey:key,'Content-Type':'application/json'};
const listing='00000000-0000-4000-8000-000000000001';
for(const [name,args] of [
  ['admin_review_listing',{_listing:listing,_status:'approved',_reason:'Attempted unauthenticated approval'}],
  ['admin_record_listing_check',{_listing:listing,_check:'identity',_completed:true,_reason:'Attempted unauthenticated verification'}],
  ['submit_listing_for_review',{_listing:listing}],
  ['listing_review_feedback',{_listing:listing}],
] as const) {
  test(`signed-out visitors cannot call ${name}`,async()=>{
    const response=await fetch(`${url}/rest/v1/rpc/${name}`,{method:'POST',headers,body:JSON.stringify(args)});
    assert.equal(response.status,401);
  });
}
test('private administrative actions are not public',async()=>{
  const response=await fetch(`${url}/rest/v1/audit_log?select=id,action,after_data`,{headers});
  assert.equal(response.status,401);
});