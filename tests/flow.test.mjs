import test from 'node:test';
import assert from 'node:assert/strict';
import * as f from '../lib/flow.mjs';
import { initialHomeMarkup } from '../lib/landing.mjs';
test('all 54 questions exist exactly once',()=>assert.deepEqual(f.questions?.map(q=>q.id),Array.from({length:54},(_,i)=>i+1)));
test('representative route only includes representative questions when needed',()=>{assert.equal(f.activeQuestions({1:'member'}).some(q=>q.id===2),false);assert.equal(f.activeQuestions({1:'caregiver'}).some(q=>q.id===2),true)});
test('all applicant types can complete using fictional sample data',()=>{for(const role of ['member','caregiver','relative']){const d=f.sampleData(role);for(const s of f.stepsFor(d))assert.deepEqual(f.errorsFor(s,d),{},`${role} ${s}`)}});
test('missing answer and declined declaration block submission',()=>{let d=f.sampleData('member');d[8]='';assert.ok(f.errorsFor('profile',d)[8]);d[54]='disagree';assert.ok(f.errorsFor('consent',d)[54])});
test('date validation rejects impossible, future, and out-of-range dates', () => {
  const d = f.sampleData('member');

  for (const date of ['2026-02-30', '2026-04-31', '2099-01-01', '1899-12-31', '2026/02/28']) {
    d[13] = date;
    assert.ok(f.errorsFor('profile', d)[13], `Expected ${date} to be rejected`);
  }

  for (const date of ['2026-02-28', '2024-02-29', '1900-01-01']) {
    d[13] = date;
    assert.equal(f.errorsFor('profile', d)[13], undefined, `Expected ${date} to be accepted`);
  }
});
test('conditional therapy and other choices are correctly validated',()=>{let d=f.sampleData('member');d[37]='Yes';d[38]='Other';assert.ok(f.errorsFor('health',d)['38-other']);d['38-other']='Sample';assert.deepEqual(f.errorsFor('health',d),{});d[37]='No';assert.equal(f.activeQuestions(d).some(q=>q.id===38),false)});
test('phone accepts local and international format; no phone demo exception is explicit',()=>{assert.equal(f.normalizePhone('+63 912 345 6789'),'09123456789');let d=f.sampleData('member');d[16]='';assert.ok(f.errorsFor('contact',d)[16]);d[16]='none';assert.deepEqual(f.errorsFor('contact',d),{})});

test('school, therapy and association follow-ups require affirmative answers',()=>{
 for(const [parent,child] of [[28,29],[37,38],[48,49]]){
  for(const answer of [undefined,'No'])assert.ok(!f.activeQuestions({[parent]:answer}).some(q=>q.id===child),`${child} hidden for ${answer}`);
  assert.ok(f.activeQuestions({[parent]:'Yes'}).some(q=>q.id===child));
 }
});
test('current work details skip non-working statuses without hiding household income',()=>{
 for(const status of ['Unemployed','Retired']){const ids=f.activeQuestions({30:status}).map(q=>q.id);assert.ok(!ids.includes(31)&&!ids.includes(32));assert.ok(ids.includes(33));}
 for(const status of ['Employed (Regular)','Self-employed','Student','Homemaker','Others'])assert.ok(f.activeQuestions({30:status}).some(q=>q.id===31));
});
test('inapplicable answers and obsolete Other text are discarded',()=>{
 const d={1:'member',2:'Former representative',28:'No',29:'Former school',30:'Unemployed',31:'Former job',32:'Former employer',37:'No',38:'Other','38-other':'Former therapy',48:'No',49:'Former association',23:['Visual Disability'],'23-other':'Former detail',33:'Prefer not to answer'};
 f.pruneInactive(d);for(const k of [2,29,31,32,38,'38-other',49,'23-other'])assert.ok(!(k in d),String(k));assert.equal(d[33],'Prefer not to answer');
});
test('optional contact and open-ended details can be left blank',()=>{
 let d=f.sampleData('caregiver');for(const id of [5,6,17,18,31,32,34,46,53])delete d[id];for(const s of f.stepsFor(d))assert.deepEqual(f.errorsFor(s,d),{},s);
});
test('all 37 Dumanjug barangays are preserved in Q20',()=>{
 const q20=f.questions.find(q=>q.id===20);
 assert.equal(q20.options.length,37);
 assert.ok(q20.options.some(o=>o.value==='Tangil'));
 assert.ok(q20.options.some(o=>o.value==='Poblacion Central'));
});
test('initial landing HTML shows the homepage before the registration app loads',()=>{
 const html=initialHomeMarkup();
 assert.match(html,/<h1 id="heading"/);
 assert.match(html,/Mag-uban ta\./);
 assert.match(html,/data-action="start"/);
 assert.match(html,/data-action="walk"/);
 assert.doesNotMatch(html,/Loading registration/);
});
test('escapeHTML neutralizes HTML injection characters',()=>{
 assert.equal(f.escapeHTML('<script>"x"&\'</script>'),'&lt;script&gt;&quot;x&quot;&amp;&#39;&lt;/script&gt;');
});
