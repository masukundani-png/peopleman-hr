import { PGlite } from '@electric-sql/pglite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
// Runs the suite migrations on an in-memory Postgres with stand-ins for Supabase's auth schema, then tries to break the rules.

const OWN='11111111-1111-1111-1111-111111111111',MGR='22222222-2222-2222-2222-222222222222',MGR2='44444444-4444-4444-4444-444444444444',NOBODY='33333333-3333-3333-3333-333333333333';
let pass=0,fail=0;
const db=new PGlite();
async function as(uid){await db.exec('reset role');if(uid){await db.query("select set_config('request.jwt.claim.sub',$1,false)",[uid]);await db.exec('set role authenticated');}else{await db.query("select set_config('request.jwt.claim.sub','',false)");await db.exec('set role anon');}}
async function ok(name,fn){try{await fn();pass++;console.log('  ok  ',name)}catch(e){fail++;console.log('  FAIL',name,'-',e.message)}}
async function rejects(name,sql,params,re){await ok(name,async()=>{let err=null;try{await db.query(sql,params||[])}catch(e){err=e}if(!err)throw new Error('expected an error');if(re&&!re.test(err.message))throw new Error('wrong error: '+err.message)})}
async function zero(name,sql,params){await ok(name,async()=>{const r=await db.query(sql,params||[]);if((r.affectedRows??r.rows.length)!==0)throw new Error('expected 0 rows, got '+(r.affectedRows??r.rows.length))})}
(async()=>{
await db.exec(`
create role anon nologin; create role authenticated nologin;
grant usage on schema public to anon, authenticated;
create schema auth;
grant usage on schema auth to anon, authenticated;
create table auth.users(id uuid primary key, email text, raw_user_meta_data jsonb default '{}');
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true),'')::uuid $$;
grant execute on function auth.uid() to anon, authenticated;
`);
for (const f of ['0001_profiles.sql', '0002_hr_suite.sql', '0001_profiles.sql', '0002_hr_suite.sql']) await db.exec(fs.readFileSync(path.join(dir, f), 'utf8'));
await db.exec(`insert into auth.users(id,email,raw_user_meta_data) values ('${OWN}','owner@x.co','{"name":"Olivia Owner"}'),('${MGR}','mgr@x.co','{"name":"Mo Manager"}'),('${MGR2}','mgr2@x.co','{"name":"Mia Manager"}'),('${NOBODY}','none@x.co','{}');`);
await db.exec(`delete from public.profiles where id='${NOBODY}'; update public.profiles set role='Owner' where id='${OWN}';`);

let e1, e2, e3, vac, cand, lr;
console.log('\nemployees');
await as(MGR);
await rejects('manager cannot add an employee',"insert into public.hr_employees(name,title,department,location,start_date,email) values ('A B','T','Sales','Durban','2024-01-01','a.b@x.co')",[],/row-level security/);
await as(NOBODY);
await ok('user without a profile sees nothing',async()=>{if((await db.query('select * from public.hr_employees')).rows.length)throw new Error('saw rows')});
await as(OWN);
await ok('owner adds employee: status forced to Probation, author set',async()=>{
  const r=(await db.query("insert into public.hr_employees(name,title,department,location,start_date,email,status,created_by) values ('  Thandi Mokoena ','Head','Operations','Johannesburg','2024-01-01','thandim@x.co','Active',$1) returning *",[MGR])).rows[0];
  e1=r.id; if(r.status!=='Probation')throw new Error('status '+r.status); if(r.created_by!==OWN)throw new Error('author'); if(r.name!=='Thandi Mokoena')throw new Error('name not trimmed')});
await rejects('duplicate work email refused',"insert into public.hr_employees(name,title,department,location,start_date,email) values ('Other','T','Sales','Durban','2024-01-01','ThandiM@x.co')",[],/duplicate key/);
await rejects('bad email refused',"insert into public.hr_employees(name,title,department,location,start_date,email) values ('Other','T','Sales','Durban','2024-01-01','nope')",[],/check constraint/);
await ok('work email cannot be changed afterwards',async()=>{const r=(await db.query(`update public.hr_employees set email='x@x.co', title='Head of Ops' where id='${e1}' returning email,title`)).rows[0];if(r.email!=='thandim@x.co'||r.title!=='Head of Ops')throw new Error(JSON.stringify(r))});
await ok('more employees (one linked to the manager sign-in)',async()=>{
  e2=(await db.query(`insert into public.hr_employees(name,title,department,location,start_date,email,user_id) values ('Mo Manager','Lead','Sales','Durban','2023-01-01','mo@x.co','${MGR}') returning id`)).rows[0].id;
  e3=(await db.query("insert into public.hr_employees(name,title,department,location,start_date,email) values ('Zed','Dev','Engineering','Cape Town','2022-01-01','zed@x.co') returning id")).rows[0].id});
await as(MGR);
await ok('manager can read employees',async()=>{if((await db.query('select * from public.hr_employees')).rows.length!==3)throw new Error('rows')});
await zero('manager cannot edit an employee',`update public.hr_employees set title='x' where id='${e3}'`);
await rejects('nobody can delete an employee',`delete from public.hr_employees where id='${e3}'`,[],/permission denied/);

console.log('\nleave');
await as(MGR2);
await ok('manager submits leave: status forced to Pending',async()=>{
  const r=(await db.query(`insert into public.hr_leave_requests(employee_id,type,start_date,days,status,decided_by) values ('${e3}','Annual','2026-12-20',5,'Approved','${OWN}') returning *`)).rows[0];
  lr=r.id; if(r.status!=='Pending'||r.decided_by||r.requested_by!==MGR2)throw new Error(JSON.stringify(r))});
await rejects('days out of range refused',`insert into public.hr_leave_requests(employee_id,type,start_date,days) values ('${e3}','Annual','2026-12-20',0)`,[],/check constraint/);
await rejects('cannot rewrite the dates of a request',`update public.hr_leave_requests set days=1 where id='${lr}'`,[],/Only the decision/);
await ok('manager approves a colleague\'s leave: decider and time set, audit written',async()=>{
  const r=(await db.query(`update public.hr_leave_requests set status='Approved', decided_by='${OWN}' where id='${lr}' returning *`)).rows[0];
  if(r.status!=='Approved'||r.decided_by!==MGR2||!r.decided_at)throw new Error(JSON.stringify(r))});
await rejects('a decided request cannot be flipped',`update public.hr_leave_requests set status='Declined' where id='${lr}'`,[],/already been decided/);
await as(MGR);
let own;
await ok('manager files own leave',async()=>{own=(await db.query(`insert into public.hr_leave_requests(employee_id,type,start_date,days) values ('${e2}','Sick','2026-12-01',2) returning id`)).rows[0].id});
await rejects('manager cannot decide own leave',`update public.hr_leave_requests set status='Approved' where id='${own}'`,[],/your own leave/);
await as(OWN);
await ok('owner decides the manager\'s leave',async()=>{const r=(await db.query(`update public.hr_leave_requests set status='Declined' where id='${own}' returning status`)).rows[0];if(r.status!=='Declined')throw new Error('x')});
await as(NOBODY);
await rejects('outsider cannot file leave',`insert into public.hr_leave_requests(employee_id,type,start_date,days) values ('${e3}','Annual','2026-12-20',1)`,[],/row-level security/);

console.log('\nrecruitment');
await as(MGR);
await rejects('manager cannot open a vacancy',"insert into public.hr_vacancies(title,department,location) values ('Dev','Engineering','Cape Town')",[],/row-level security/);
await as(OWN);
await ok('owner opens a vacancy',async()=>{vac=(await db.query("insert into public.hr_vacancies(title,department,location) values ('Dev','Engineering','Cape Town') returning id")).rows[0].id});
await as(MGR);
await ok('manager adds a candidate (stage forced to Applied)',async()=>{const r=(await db.query(`insert into public.hr_candidates(vacancy_id,name,stage,source,rating) values ('${vac}','Mpho','Offer','LinkedIn',4) returning *`)).rows[0];cand=r.id;if(r.stage!=='Applied')throw new Error(r.stage)});
await rejects('cannot skip a stage',`update public.hr_candidates set stage='Interview' where id='${cand}'`,[],/one stage at a time/);
await ok('moves forward one stage',async()=>{const r=(await db.query(`update public.hr_candidates set stage='Screening' where id='${cand}' returning stage`)).rows[0];if(r.stage!=='Screening')throw new Error('x')});
await rejects('cannot move backwards',`update public.hr_candidates set stage='Applied' where id='${cand}'`,[],/one stage at a time/);
await rejects('cannot move to another vacancy or rename',`update public.hr_candidates set name='X' where id='${cand}'`,[],/Only the stage/);

console.log('\nperformance');
await as(MGR);
await rejects('manager cannot create a cycle',"insert into public.hr_review_cycles(name,due_on) values ('H2','2026-12-31')",[],/row-level security/);
await as(OWN);
let cy;
await ok('owner creates cycle, reviews and goals',async()=>{
  cy=(await db.query("insert into public.hr_review_cycles(name,due_on) values ('H2','2026-12-31') returning id")).rows[0].id;
  await db.query(`insert into public.hr_reviews(cycle_id,employee_id,stage) values ('${cy}','${e3}','Manager review')`);
  await db.query(`insert into public.hr_goals(employee_id,title,due_on) values ('${e3}','Ship it','2026-12-31')`)});
await rejects('completed review needs a rating',`update public.hr_reviews set stage='Completed' where employee_id='${e3}'`,[],/check constraint/);
await rejects('rating needs completed stage',`update public.hr_reviews set rating=4 where employee_id='${e3}'`,[],/check constraint/);
await rejects('goal progress above 100 refused',`update public.hr_goals set progress=101`,[],/check constraint/);
await as(MGR);
await ok('manager can read reviews and goals',async()=>{if(!(await db.query('select * from public.hr_reviews')).rows.length||!(await db.query('select * from public.hr_goals')).rows.length)throw new Error('none')});

console.log('\naudit');
await as(MGR);
await rejects('manager cannot log an export',"select public.hr_log_export()",[],/Only the Owner/);
await as(OWN);
await ok('owner export is logged',async()=>{await db.query('select public.hr_log_export()')});
await as(MGR);
await ok('manager cannot read the audit log',async()=>{if((await db.query('select * from public.hr_audit')).rows.length)throw new Error('saw rows')});
await rejects('manager cannot write the audit log',"insert into public.hr_audit(actor,action,entity_type) values ('x','y','z')",[],/permission denied/);
await as(OWN);
await ok('owner reads audit entries written by the database',async()=>{
  const r=(await db.query('select action, actor, detail from public.hr_audit order by id')).rows;
  const acts=r.map(x=>x.action).join(',');
  if(acts!=='employee_created,employee_created,employee_created,leave_request_approved,leave_request_rejected,candidate_stage_changed,report_exported')throw new Error(acts);
  if(r[0].actor!=='Olivia Owner')throw new Error('actor '+r[0].actor);
  if(!/Added Thandi Mokoena \(Operations\)/.test(r[0].detail))throw new Error(r[0].detail)});
await rejects('owner cannot edit audit entries',"update public.hr_audit set detail='x'",[],/permission denied/);
await rejects('owner cannot delete audit entries',"delete from public.hr_audit",[],/permission denied/);
await as(null);
await rejects('anonymous cannot read employees','select * from public.hr_employees',[],/permission denied/);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail?1:0);
})();
