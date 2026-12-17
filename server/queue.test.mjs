import test from 'node:test';
import assert from 'node:assert/strict';
import {selectQueue,runQueue} from '../src/lib/autoQueue.mjs';
const task=(id,priority='medium',status='pending',project_id='p',assignee='developer')=>({id,priority,status,project_id,assignee,created_at:'2026-12-17'});
test('only pending tasks of selected project; priority; limit',()=>{assert.deepEqual(selectQueue([task('a'),task('b','high'),task('c','high','completed'),task('d','low','pending','x'),task('e','high','pending','p','ceo')],'p'),['b','a']);assert.equal(selectQueue(Array.from({length:20},(_,i)=>task(String(i)))).length,10)});
test('sequential execution stops on first failed draft',async()=>{const started=[];const result=await runQueue({ids:['a','b','c'],shouldStop:()=>false,eligible:()=>true,execute:async id=>{started.push(id)},outcome:id=>id==='a'?'waiting_approval':'blocked',onStep:()=>{},delay:async()=>{}});assert.deepEqual(started,['a','b']);assert.equal(result.ready,1);assert.equal(result.blocked,1)});
test('stop finishes current draft only',async()=>{let stop=false;const started=[];const result=await runQueue({ids:['a','b'],shouldStop:()=>stop,eligible:()=>true,execute:async id=>{started.push(id);stop=true;},outcome:()=> 'waiting_approval',onStep:()=>{},delay:async()=>{}});assert.deepEqual(started,['a']);assert.equal(result.stopped,true);assert.equal(result.ready,1)});
