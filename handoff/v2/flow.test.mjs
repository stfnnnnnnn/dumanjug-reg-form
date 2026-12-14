import test from 'node:test';
import assert from 'node:assert/strict';
import {initial, stepsFor, validate, normalizePhone, escapeHTML, displayContact} from '../lib/demo.mjs';
test('three roles and representative step',()=>{assert.deepEqual(stepsFor('member'),['role','member','contact','location','review']);for(const role of ['caregiver','relative']) assert.deepEqual(stepsFor(role),['role','member','representative','contact','location','review']);});
test('phone validation handles shared or no phone',()=>{let d={...initial(),owner:'shared',phone:'0912 345 6789',permission:true};assert.equal(validate('contact',d),null);assert.equal(validate('contact',{...d,permission:false}),'permission');assert.equal(validate('contact',{...d,phone:'123'}),'phone');assert.equal(validate('contact',{...d,owner:'none',phone:''}),null);assert.equal(displayContact({...d,owner:'none'}),'');});
test('phone normalization',()=>{assert.equal(normalizePhone('+63 912 345 6789'),'09123456789');assert.equal(normalizePhone('0912-345-6789'),'09123456789');assert.equal(normalizePhone('09abc123456789'),'');});
test('required values and consent',()=>{const d=initial();assert.equal(validate('role',d),'role');assert.equal(validate('member',d),'first');assert.equal(validate('representative',d),'rep');assert.equal(validate('location',d),'barangay');assert.equal(validate('review',d),'agree');assert.equal(validate('contact',{...d,owner:'none',email:'bad'}),'email');});
test('html escaping',()=>assert.equal(escapeHTML('<img src=x onerror="x">'),'&lt;img src=x onerror=&quot;x&quot;&gt;'));
