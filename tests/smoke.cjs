const vm=require('vm'),fs=require('fs'),assert=require('node:assert/strict');
const html=fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8'),code=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].at(-1)[1];
const elements=new Map(),store=new Map();
function el(id){if(!elements.has(id))elements.set(id,{innerHTML:"",hidden:true,textContent:"",value:"",dataset:{},classList:{toggle(){},add(){},remove(){}},addEventListener(){},querySelector(s){return el(id+s)},setAttribute(){},style:{},scrollIntoView(){}});return elements.get(id)}
const ctx={console,Map,Set,Date,URL,TextDecoder,TextEncoder,Intl,JSON,Math,Array,Promise,Blob,Response,AbortController,Uint8Array,DataView,atob,btoa,setTimeout,clearTimeout,requestAnimationFrame:f=>f(),window:{addEventListener(){},scrollTo(){}},document:{querySelector:el,querySelectorAll:()=>[],addEventListener(){},body:{scrollHeight:0}},localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)},navigator:{},location:{},confirm:()=>true,fetch:null};
vm.createContext(ctx);
const instrument=code.slice(0,code.indexOf('const boot=(async()=>'))+'globalThis.W={Store,AI,GH,st,render,renderChatHome,renderSession,renderMap,renderPrompts,renderShelf,normalizeSummary,resolvePrompt,defaultPrompts:DEFAULT_PROMPTS,apiURL,b64Encode,b64Decode,prompts,extractSummary,mergeSummaries,graphData,buildTurns,summaryDraftHTML,hierarchyHTML,generateReply,acceptSummary,manualSession,newManualCard,validRecord,docxText,topicRow,linkRow,docOpen,setDocOpen,ensureDoc,pendingDocParts,staleDocRefs,docText,patchDocument,syncDocument,extractDocGraph,graphFilter,diagramSVG,edgeKey,noteFor,annotationID,recRecord,recommendationContext,runRecommendations,addRecommendation,startTodo,renderTodos,shelfDocuments,effectiveRule,reduceRecContext};})();';
vm.runInContext(instrument,ctx);
const W=ctx.W;
(async()=>{
 W.render();assert.match(el('#main').innerHTML,/我的知识结构/);assert.match(el('#main').innerHTML,/定位知识点/);
 W.st.tab='prompts';W.render();assert.match(el('#main').innerHTML,/社会议题/);
 W.st.tab='shelf';W.render();assert.match(el('#main').innerHTML,/资料库/);
 const s={id:'s1',kind:'session',mode:'locate',messages:[{role:'user',content:'神经递质种类',ts:1}],updatedAt:1};
 W.Store.put(s);W.st.view={type:'session',id:s.id};W.render();assert.match(el('#main').innerHTML,/整理文档/);assert.match(el('#main').innerHTML,/神经递质种类/);
 W.AI.saveCfg({base:"https://mock.test/v1",model:"mock",use:"custom",stream:true});
 assert.equal(W.apiURL("https://mock.test/v1/chat/completions","models"),"https://mock.test/v1/models");
 assert.equal(W.b64Decode(W.b64Encode("中文🧠")),"中文🧠");
 assert.equal(W.resolvePrompt(s).id,"knowledge");
 const summary={title:'神经递质',card:{understandings:['定义'],origins:['书籍']},topics:[{name:'多巴胺',area:'神经科学',parent:'神经递质',kind:'概念',order:1}],links:[]};
 ctx.fetch=async (url,opts)=>{
  const p=JSON.parse(opts.body);
  const t=JSON.stringify(p.messages);
  if(t.includes("独立、持续续写"))return Response.json({choices:[{message:{content:JSON.stringify({title:"神经递质整理",sections:[{sectionId:"",heading:"定义",markdown:"多巴胺属于神经递质"}]})}}]});
  if(p.stream)return new Response('data: {"choices":[{"delta":{"content":"模拟回复"}}]}\n\ndata: [DONE]\n\n',{headers:{'content-type':'text/event-stream'}});
  return Response.json({choices:[{message:{content:JSON.stringify(summary)}}]});
 };
 await W.generateReply(s);assert.equal(s.messages.at(-1).content,"模拟回复");
 await W.generateReply(s,1);assert.equal(s.messages[1].versions.length,1);
 // Rolling summary: old content is retained, only new source is handled, no graph change until confirmation.
 await W.syncDocument(s);assert.match(W.docText(s.weaveDoc),/多巴胺属于神经递质/);
 assert.equal(W.pendingDocParts(s).length,0);assert.equal(W.graphData().nodes.length,0);
 const initialRev=s.weaveDoc.revision,initialText=W.docText(s.weaveDoc);s.messages.push({id:"new-user",role:"user",content:"它和奖励机制有何关联？"});W.Store.put(s);
 assert.equal(W.pendingDocParts(s).length,1);await W.syncDocument(s);assert(W.docText(s.weaveDoc).includes(initialText));assert(s.weaveDoc.revision>initialRev);assert.equal(W.pendingDocParts(s).length,0);
 await W.extractDocGraph();assert(s.pendingSummary);assert.equal(s.pendingSummary.title,'神经递质整理');
 assert.match(W.summaryDraftHTML(s),/待审核/);assert.equal(W.graphData().nodes.length,0);
 W.acceptSummary();assert(s.summary);assert(!s.endedAt);assert.equal(W.graphData().nodes.length,2);assert.equal(W.graphData().edges[0].type,"suggested");
 const extra={id:"extra",kind:"session",mode:"locate",messages:[],summary:{title:"社会",card:{},topics:[{name:"权力",area:"社会结构",parent:"主体性"}],links:[]}};W.Store.put(extra);
 W.st.view=null;W.st.tab="map";W.render();assert.match(el('#main').innerHTML,/神经科学/);assert.match(el('#main').innerHTML,/多巴胺/);
 W.st.areaFocus="社会结构";assert.equal(W.graphFilter(W.graphData()).nodes.length,2);assert(W.graphFilter(W.graphData()).nodes.every(n=>n.area==="社会结构"));
 for(const mode of ["index","graph","tree","mind","logic"]){W.st.mapMode=mode;W.render();assert.match(el('#main').innerHTML,/社会结构/);assert.match(el('#main').innerHTML,/显示全部/);if(mode!=="index")assert.match(el('#main').innerHTML,/<svg/);}
 W.st.areaFocus=null;const e=W.graphData().edges[0];W.Store.put({id:W.annotationID("edge",W.edgeKey(e)),kind:"annotation",text:"我的关系标注"});assert.equal(W.noteFor("edge",W.edgeKey(e)),"我的关系标注");W.st.mapMode="graph";W.render();assert.match(el('#main').innerHTML,/<title>[^<]*我的关系标注/);
 // large material splits and can resume from a completed range
 const long={id:"long",kind:"session",mode:"locate",messages:[{id:"long1",role:"user",type:"document",sourceName:"测试",content:"文字".repeat(17000)}],docChunkSize:4000};
 const parts=W.pendingDocParts(long);assert(parts.length>4);const d=W.ensureDoc(long);W.patchDocument(d,{sections:[{heading:"第一节",markdown:"内容"}]},parts[0]);assert.equal(W.pendingDocParts(long).length,parts.length-1);
 long.messages[0].content+="更改";assert.equal(W.staleDocRefs(long).length,1);
 // global recommendations include all organized/confirmed areas
 const all=W.recommendationContext("all");assert.match(all,/神经递质/);assert.match(all,/社会结构/);assert.match(all,/我的关系标注/);
 W.st.recScope="all";el("#rec-focus").value="关注社会与女性主义";let recRequest="";
 ctx.fetch=async(url,opts)=>{const payload=JSON.parse(opts.body);recRequest=payload.messages[0].content;return Response.json({choices:[{message:{content:JSON.stringify({items:[{type:"book",title:"学习测试书",author:"作者",reason:"测试"},{type:"learn",title:"社会议题",reason:"学习"}]})}}]});};
 await W.runRecommendations();const rec=W.recRecord("all");assert.equal(rec.items.length,2);assert.match(recRequest,/关注社会与女性主义/);assert.match(recRequest,/社会结构/);assert.match(recRequest,/神经递质/);W.addRecommendation("all",0);W.addRecommendation("all",0);assert.equal(W.Store.all("todo").length,1);
 const todo=W.Store.all("todo")[0];W.startTodo(todo.id);assert(W.Store.get(todo.id).done);assert(W.Store.get(todo.bookId));W.st.view=null;W.st.tab="todo";W.render();assert.match(el('#main').innerHTML,/todo-done/);
 // Persist custom rule with backup/GitHub-compatible record type.
 W.Store.put({id:"rule:base",kind:"prompt",systemRule:true,value:"自定义公共规则"});assert.equal(W.effectiveRule("base"),"自定义公共规则");
 W.newManualCard();assert.match(el('#sheet').innerHTML,/编辑知识卡/);
 W.st.view=null;W.st.tab="chat";el('#sheet').hidden=true;
 const g={enabled:true,repo:'foo/private',branch:'main',token:'test'};store.set('weaver.github.v2',JSON.stringify(g));
 let writes=0,remote={app:"weaver",v:2,items:[{id:"remotePrompt",kind:"prompt",name:"已有",updatedAt:1}]},sha="old";
 ctx.fetch=async(url,opts={})=>{
 if(url.endsWith('/foo/private'))return Response.json({private:true,visibility:"private"});
 if(url.includes('/branches/'))return Response.json({});
 if(opts.method==="PUT"){writes++;const p=JSON.parse(opts.body);assert.equal(p.sha,sha);assert(!W.b64Decode(p.content).includes('"token":"test"'));remote=JSON.parse(W.b64Decode(p.content));sha='new';return Response.json({content:{sha}});}
 if(url.includes('/contents/'))return Response.json({content:W.b64Encode(JSON.stringify(remote)),sha});
 throw Error(url);
 };
 await W.GH.sync(false);assert.equal(W.GH.state,'ok');assert.equal(writes,1);assert(W.Store.get('remotePrompt'));assert(remote.items.some(x=>x.id==='s1'&&x.weaveDoc));assert(remote.items.some(x=>x.kind==="annotation"));assert(remote.items.some(x=>x.kind==="todo"));
 await W.GH.sync(false);assert.equal(writes,1);
 ctx.fetch=async()=>Response.json({private:false,visibility:'public'});await W.GH.sync(false);assert.equal(W.GH.state,'error');assert.equal(writes,1);
 console.log("PASS: rolling source-aware document, batched coverage and resume, document-to-graph review, five views + area filter, notes, global recommendation context, reading todo and shelf, custom rules, sync");
})().catch(e=>{console.error(e);process.exit(1)});
