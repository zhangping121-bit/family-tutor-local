// Node-only, no network, no real learner records.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
for (const file of ['math7-core.js','math7.js']) {
  assert.deepEqual(fs.readFileSync(path.join(__dirname,file)),fs.readFileSync(path.join(__dirname,'workbuddy/src',file)))
}
require('./math7-core.js')
const {nodes,plan,match,correct,status} = globalThis.MathTrail7
const sections = new Set()
const seen = new Set()
let checks=0,links=0
function verify(id,parents=new Set()) {
  assert.ok(nodes.has(id),id)
  assert.ok(!parents.has(id),'cycle '+id)
  if (seen.has(id))return
  const node=nodes.get(id)
  assert.ok(node.title && node.tip && node.forms.length>=2,id)
  assert.equal(new Set(node.forms.map(f=>f.text)).size,node.forms.length)
  assert.equal(new Set(node.pre).size,node.pre.length)
  for(const pre of node.pre) {
    verify(pre,new Set([...parents,id]))
    links++
  }
  for(const form of node.forms) {
    const {text,answer,why,choices}=form
    assert.ok(text.length>=5&&why.length>=4,text)
    assert.ok(correct(answer,answer),text)
    if(choices) {
      assert.equal(new Set(choices).size,3,text)
      assert.equal(choices.filter(x=>correct(x,answer)).length,1,text)
    } else {
      assert.match(answer,/^-?\d+([./]\d+)?$/,text)
      for(const bad of ['', '1/0','1+1','Infinity','abc','<b>'])assert.ok(!correct(bad,answer))
    }
    checks++
  }
  seen.add(id);sections.add(node.sec)
  const weak=()=>[{result:'miss'}]
  for(const history of [weak,()=>[],()=>[{result:'solo'}]]){
    const ids=plan(id,history)
    assert.equal(ids.at(-1),id)
    assert.equal(new Set(ids).size,ids.length)
  }
}
for(const id of nodes.keys())verify(id)
for(const [i,n] of [0,14,4,6,2,3,4,4,3,5].entries())for(let j=1;j<=n;j++)assert.ok(sections.has(i+'.'+j))
assert.equal(match('解方程 2x＋4＝12。'),'linear')
assert.equal(MathTrail7.nextForm('linear',undefined,undefined,'解方程 2x＋4＝12。'),1)
assert.equal(MathTrail7.nextForm('linear',0,undefined,'解方程 3x-6=15'),2)
assert.equal(MathTrail7.nextForm('sub',undefined,undefined,'计算 −3 − (−7)。'),1)
assert.equal(MathTrail7.nextForm('sub',0,1),2)
assert.equal(match('计算 −3 − (−7)。'),'sub')
assert.equal(match('一对同旁内角的和',''),'position')
assert.equal(match('图中第 3 题'),'')
assert.ok(correct('−０.５０','-1/2'))
assert.ok(correct('３ / ６','1/2'))
const at=new Date(2026,8,1,16).getTime()
const a={at,form:0,result:'solo'}
const b={at:at+86400000,form:1,result:'solo'}
assert.equal(status([a,b]),'隔天也会')
assert.equal(status([a,{...b,at:at+1000}]),'独立答对')
assert.equal(status([a,{...b,form:0}]),'独立答对')
assert.equal(status([a,{...a,result:'help'},b]),'独立答对')
assert.equal(status([a,b,{...b,result:'miss'}]),'需要再练')
assert.equal(status([a,b,{...b,result:'help'}]),'提示后答对')
assert.deepEqual(plan('linear',()=>[]),['balance','move','coef','linear'])
assert.deepEqual(plan('linear',id=>id==='move'?[a]:[]),['balance','coef','linear'])
console.log('PASS',nodes.size,'topics',sections.size-1,'sections',links,'links',checks,'items, DAG, exact answers, date & assistance rules')
