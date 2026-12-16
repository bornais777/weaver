const vm=require('vm'),fs=require('fs'),assert=require('node:assert/strict');
const html=fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8'),code=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].at(-1)[1];
const elements=new Map(),store=new Map();
function el(id){if(!elements.has(id))elements.set(id,{innerHTML:"",hidden:true,textContent:"",value:"",dataset:{},classList:{toggle(){},add(){},remove(){}},addEventListener(){},querySelector(s){return el(id+s)},setAttribute(){},style:{},scrollIntoView(){}});return elements.get(id)}
const ctx={console,Map,Set,Date,URL,TextDecoder,TextEncoder,Intl,JSON,Math,Array,Promise,Blob,Response,AbortController,Uint8Array,DataView,atob,btoa,setTimeout,clearTimeout,requestAnimationFrame:f=>f(),window:{addEventListener(){},scrollTo(){}},document:{querySelector:el,querySelectorAll:()=>[],addEventListener(){},body:{scrollHeight:0}},localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)},navigator:{},location:{},confirm:()=>true,fetch:null};
vm.createContext(ctx);
const instrument=code.slice(0,code.indexOf('const boot=(async()=>'))+'globalThis.W={Store,AI,GH,st,render,renderChatHome,renderSession,renderMap,renderPrompts,renderShelf,normalizeSummary,resolvePrompt,defaultPrompts:DEFAULT_PROMPTS,apiURL,b64Encode,b64Decode,prompts,extractSummary,mergeSummaries,graphData,buildTurns,summaryDraftHTML,hierarchyHTML,generateReply,acceptSummary,manualSession,newManualCard,validRecord,docxText,topicRow,linkRow};})();';
vm.runInContext(instrument,ctx);
const W=ctx.W;
(async()=>{
 W.render();assert.match(el('#main').innerHTML,/我的知识结构/);assert.match(el('#main').innerHTML,/定位知识点/);
 W.st.tab='prompts';W.render();assert.match(el('#main').innerHTML,/社会议题/);
 W.st.tab='shelf';W.render();assert.match(el('#main').innerHTML,/资料库/);
 const s={id:'s1',kind:'session',mode:'locate',messages:[{role:'user',content:'神经递质种类',ts:1}],updatedAt:1};
 W.Store.put(s);W.st.view={type:'session',id:s.id};W.render();assert.match(el('#main').innerHTML,/手动归位/);assert.match(el('#main').innerHTML,/神经递质种类/);
 W.AI.saveCfg({base:"https://mock.test/v1",model:"mock",use:"custom",stream:true});
 assert.equal(W.apiURL("https://mock.test/v1/chat/completions","models"),"https://mock.test/v1/models");
 assert.equal(W.b64Decode(W.b64Encode("中文🧠")),"中文🧠");
 assert.equal(W.resolvePrompt(s).id,"knowledge");
 const summary={title:'神经递质',card:{understandings:['定义'],origins:['书籍']},topics:[{name:'多巴胺',area:'神经科学',parent:'神经递质',kind:'概念',order:1}],links:[]};
 ctx.fetch=async (url,opts)=>{
  const p=JSON.parse(opts.body);
  if(p.stream)return new Response('data: {"choices":[{"delta":{"content":"模拟回复"}}]}\n\ndata: [DONE]\n\n',{headers:{'content-type':'text/event-stream'}});
  return Response.json({choices:[{message:{content:JSON.stringify(summary)}}]});
 };
 await W.generateReply(s);assert.equal(s.messages.at(-1).content,"模拟回复");
 await W.generateReply(s,1);assert.equal(s.messages[1].versions.length,1);
 s.pendingSummary=await W.extractSummary(s,new AbortController().signal);assert.equal(s.pendingSummary.title,'神经递质');
 assert.match(W.summaryDraftHTML(s),/待审核/);
 W.acceptSummary();assert(s.summary);assert.equal(W.graphData().nodes.length,2);assert.equal(W.graphData().edges[0].type,"suggested");
 W.st.view=null;W.st.tab="map";W.render();assert.match(el('#main').innerHTML,/神经科学/);assert.match(el('#main').innerHTML,/多巴胺/);
 W.st.mapMode="graph";W.render();assert.match(el('#main').innerHTML,/<svg/);
 W.newManualCard();assert.match(el('#sheet').innerHTML,/编辑知识卡/);
 W.st.view=null;W.st.tab="chat";el('#sheet').hidden=true;
 const g={enabled:true,repo:'foo/private',branch:'main',token:'test'};store.set('weaver.github.v2',JSON.stringify(g));
 let writes=0,remote={app:"weaver",v:2,items:[{id:"remotePrompt",kind:"prompt",name:"已有",updatedAt:1}]},sha="old";
 ctx.fetch=async(url,opts={})=>{
 if(url.endsWith('/foo/private'))return Response.json({private:true,visibility:"private"});
 if(url.includes('/branches/'))return Response.json({});
 if(opts.method==="PUT"){writes++;const p=JSON.parse(opts.body);assert.equal(p.sha,sha);assert(!W.b64Decode(p.content).includes('test'));remote=JSON.parse(W.b64Decode(p.content));sha='new';return Response.json({content:{sha}});}
 if(url.includes('/contents/'))return Response.json({content:W.b64Encode(JSON.stringify(remote)),sha});
 throw Error(url);
 };
 await W.GH.sync(false);assert.equal(W.GH.state,'ok');assert.equal(writes,1);assert(W.Store.get('remotePrompt'));assert(remote.items.some(x=>x.id==='s1'));
 await W.GH.sync(false);assert.equal(writes,1);
 ctx.fetch=async()=>Response.json({private:false,visibility:'public'});await W.GH.sync(false);assert.equal(W.GH.state,'error');assert.equal(writes,1);
 console.log("PASS: template rendering, modes, API URL + SSE + retry, extraction/accept, graph, manual card, optional private sync, no repeat write, reject public repo");
})().catch(e=>{console.error(e);process.exit(1)});
