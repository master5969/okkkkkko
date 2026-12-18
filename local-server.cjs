// Serve the site locally and connect to an already running Ollama instance.
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'public'),ollama='http://127.0.0.1:11434';
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.jpg':'image/jpeg','.png':'image/png','.mp3':'audio/mpeg','.json':'application/json'};
function json(res,status,obj){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8'});res.end(JSON.stringify(obj))}
http.createServer(async(req,res)=>{
 const url=new URL(req.url,'http://127.0.0.1');
 try{
  if(url.pathname==='/api/reading/status'&&req.method==='GET'){
   let r=await fetch(ollama+'/api/tags',{signal:AbortSignal.timeout(3000)});
   let data=await r.json();return json(res,200,{models:(data.models||[]).map(m=>m.name)});
  }
  if(url.pathname==='/api/reading/ask'&&req.method==='POST'){
   let body='';for await(const chunk of req){body+=chunk;if(body.length>60000)return json(res,413,{error:'内容过长'})}
   let {model,prompt}=JSON.parse(body);
   let r=await fetch(ollama+'/api/generate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({model,prompt,stream:false}),signal:AbortSignal.timeout(120000)});
   if(!r.ok)return json(res,502,{error:'本地模型请求失败'});
   let data=await r.json();return json(res,200,{response:data.response||''});
  }
  let relative=decodeURIComponent(url.pathname==='/'?'/index.html':url.pathname);
  let file=path.resolve(root,'.'+relative);
  if(!file.startsWith(root+path.sep)||!mime[path.extname(file)]||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);return res.end()}
  res.writeHead(200,{'Content-Type':mime[path.extname(file)]});fs.createReadStream(file).pipe(res);
 }catch{json(res,503,{error:'本地服务或模型暂不可用'})}
}).listen(4173,'127.0.0.1',()=>console.log('http://127.0.0.1:4173'));
