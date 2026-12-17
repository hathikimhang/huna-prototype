// Local CMS authentication service. Configure credentials through environment variables.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const root = path.resolve(__dirname, '..');
const staticRoot = path.join(root, 'dist');
const port = Number(process.env.HUNA_ADMIN_PORT || 4174);
const email = (process.env.HUNA_ADMIN_EMAIL || '').trim().toLowerCase();
const passwordHash = process.env.HUNA_ADMIN_PASSWORD_SCRYPT || '';
const sessions = new Map();
const attempts = new Map();
const maxAge = 8 * 60 * 60 * 1000;
const mime = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.ttf':'font/ttf'};
const send = (res, status, value, headers={}) => {res.writeHead(status, {'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store',...headers});res.end(JSON.stringify(value));};
const cookie = req => (req.headers.cookie||'').split(';').map(x=>x.trim()).find(x=>x.startsWith('huna_admin_session='))?.slice(19);
const session = req => {const id=cookie(req), s=id&&sessions.get(id);if(!s)return null;if(s.expires<Date.now()){sessions.delete(id);return null;}return s;};
const body = req => new Promise((resolve,reject)=>{let text='';req.on('data',c=>{text+=c;if(text.length>8192){reject(Error('Too large'));req.destroy();}});req.on('end',()=>{try{resolve(JSON.parse(text||'{}'));}catch{reject(Error('Invalid JSON'));}});});
const validEmail = v => typeof v==='string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
const validPassword = v => typeof v==='string' && v.length>=8 && /[A-Za-z]/.test(v) && /[0-9]/.test(v) && !/^\s+$/.test(v);
const verify = value => {const [salt,hex]=passwordHash.split(':');if(!salt||!hex||!/^[a-f\d]+$/i.test(hex))return false;const expected=Buffer.from(hex,'hex');const actual=crypto.scryptSync(value,salt,expected.length);return crypto.timingSafeEqual(expected,actual);};
const limit = (key,max=5) => {const now=Date.now();const old=attempts.get(key)||{n:0,until:now+15*60*1000};const item=old.until<now?{n:0,until:now+15*60*1000}:old;item.n++;attempts.set(key,item);return item.n<=max;};
http.createServer(async(req,res)=>{
  const url=new URL(req.url,'http://localhost');
  const sameOrigin=req.headers.origin===undefined||req.headers.origin===`http://127.0.0.1:${port}`||req.headers.origin===`http://localhost:${port}`;
  if(url.pathname.startsWith('/api/admin/')){
    if(!sameOrigin)return send(res,403,{error:'Forbidden'});
    if(url.pathname==='/api/admin/session'&&req.method==='GET')return send(res,session(req)?200:401,{authenticated:!!session(req)});
    if(url.pathname==='/api/admin/login'&&req.method==='POST'){
      if(!limit(req.socket.remoteAddress||'local'))return send(res,429,{error:'Thử lại sau 15 phút.'});
      let input;try{input=await body(req);}catch{return send(res,400,{error:'Dữ liệu không hợp lệ.'});}
      const candidate=typeof input.email==='string'?input.email.trim().toLowerCase():'';
      if(!validEmail(candidate)||!validPassword(input.password))return send(res,400,{error:'Email hoặc mật khẩu không hợp lệ.'});
      if(!email||!passwordHash||candidate!==email||!verify(input.password))return send(res,401,{error:'Email hoặc mật khẩu không chính xác.'});
      const id=crypto.randomBytes(32).toString('hex');sessions.set(id,{email,expires:Date.now()+maxAge});
      return send(res,200,{authenticated:true,email},{'Set-Cookie':`huna_admin_session=${id}; HttpOnly; SameSite=Strict; Path=/; Max-Age=28800`});
    }
    if(url.pathname==='/api/admin/logout'&&req.method==='POST'){const id=cookie(req);if(id)sessions.delete(id);return send(res,200,{ok:true},{'Set-Cookie':'huna_admin_session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0'});}
    if(url.pathname==='/api/admin/change-password'&&req.method==='POST')return send(res,501,{error:'Cần kho tài khoản bền vững trước khi đổi mật khẩu.'});
    if(url.pathname==='/api/admin/forgot-password'&&req.method==='POST')return send(res,503,{error:'Dịch vụ email chưa được cấu hình; chưa gửi liên kết.'});
    if(url.pathname==='/api/admin/reset-password'&&req.method==='POST')return send(res,503,{error:'Đặt lại mật khẩu chưa được cấu hình.'});
    if(url.pathname==='/api/admin/google'&&req.method==='POST')return send(res,503,{error:'Google OAuth chưa được cấu hình.'});
    return send(res,404,{error:'Not found'});
  }
  const relPath=(url.pathname==='/dist'||url.pathname.startsWith('/dist/'))?(url.pathname.slice(5)||'/'):url.pathname;
  if(relPath.startsWith('/pages/09-admin/')&&!session(req)){
    // Login is rendered by the same Admin HTML shell; its protected routes are guarded in app.js.
    if(relPath!=='/pages/09-admin/index.html'&&relPath!=='/pages/09-admin/')return send(res,401,{error:'Unauthorized'});
  }
  const file=path.resolve(staticRoot,'.'+decodeURIComponent(relPath==='/'?'/index.html':relPath));
  if(!file.startsWith(staticRoot+path.sep))return send(res,403,{error:'Forbidden'});
  try{const stat=fs.statSync(file);if(!stat.isFile())throw Error();res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});fs.createReadStream(file).pipe(res);}catch{send(res,404,{error:'Not found'});}
}).listen(port,'127.0.0.1',()=>console.log(`HUNA CMS auth: http://127.0.0.1:${port}/pages/09-admin/index.html`));
