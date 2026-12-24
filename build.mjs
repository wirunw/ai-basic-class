// สร้าง index.html และ files/*.enc จากไฟล์ต้นฉบับในโฟลเดอร์แม่
// ใช้: STUDENT_PW=... TEACHER_PW=... node build.mjs   (อย่าเขียนรหัสลงในไฟล์ใด ๆ ใน repo)
import {readFileSync as rd,writeFileSync as wr,readdirSync,unlinkSync} from 'node:fs';
const {STUDENT_PW:sp,TEACHER_PW:tp}=process.env;if(!sp||!tp||sp===tp)throw Error('ต้องตั้ง STUDENT_PW และ TEACHER_PW ให้ต่างกัน');
const here=new URL('.',import.meta.url),src=new URL('../',here),C=crypto.subtle,rnd=n=>crypto.getRandomValues(new Uint8Array(n)),b64=u=>Buffer.from(u).toString('base64');
const D='Basic_25Dec/',W='application/vnd.openxmlformats-officedocument.wordprocessingml.document',P='application/pdf';
const H='Handout_Basic_เมื่อคนไข้มี_AI_อยู่ในกระเป๋า',K='คู่มือ_AI_4แพลตฟอร์ม_Harness';
const student=[['เอกสารในห้องเรียน',[
 ['slides',D+'สไลด์_Basic_เมื่อคนไข้มี_AI.html','สไลด์','เปิดดูในเบราว์เซอร์','text/html','view'],
 ['cmd',D+'ชุดคำสั่ง_Basic.txt','ชุดคำสั่ง 14 ข้อ','ข้อความสำหรับคัดลอกไปวาง','text/plain'],
 ['hpdf',H+'.pdf','Handout','PDF อ่านบนมือถือได้',P],
 ['hdoc',H+'.docx','Handout','Word',W],
 ['kpdf',K+'.pdf','คู่มือ AI 4 แพลตฟอร์ม','PDF อ่านบนมือถือได้',P],
 ['kdoc',K+'.docx','คู่มือ AI 4 แพลตฟอร์ม','Word',W]]],
 ['ไฟล์ฝึก (ข้อมูลสมมติ)',[
 ['f1',D+'01_บันทึกประชุม_OPD_สมมติ.docx','01 บันทึกประชุม OPD','Word',W],
 ['f2',D+'02_แนวทางจัดการข้อร้องเรียน_สมมติ.docx','02 แนวทางจัดการข้อร้องเรียน','Word',W],
 ['f3',D+'03_ข้อร้องเรียน_OPD_สมมติ.csv','03 ข้อร้องเรียน OPD','CSV เปิดด้วย Google Sheets หรือ Excel','text/csv']]]];
const teacher=[['สำหรับวิทยากร',[
 ['tslides',D+'สไลด์_Basic_ฉบับผู้สอน_มีบทพูด.html','สไลด์ฉบับผู้สอน','มีบทพูดและเฉลย','text/html','view'],
 ['plan',D+'แผนการสอน_คลาส_Basic.docx','แผนการสอน','Word มีเฉลย',W]]]];
for(const f of readdirSync(new URL('files/',here)))if(f.endsWith('.enc'))unlinkSync(new URL('files/'+f,here));
const enc=async(key,data)=>{const iv=rnd(12);return[iv,new Uint8Array(await C.encrypt({name:'AES-GCM',iv},key,data))]};
const pack=async gs=>Promise.all(gs.map(async([title,its])=>({title,items:await Promise.all(its.map(async([id,path,title,desc,mime,kind='save'])=>{
 const raw=rnd(32),k=await C.importKey('raw',raw,'AES-GCM',false,['encrypt']),[iv,ct]=await enc(k,rd(new URL(path.split('/').map(encodeURIComponent).join('/'),src))),file=Buffer.from(rnd(8)).toString('hex')+'.enc';
 wr(new URL('files/'+file,here),Buffer.concat([iv,ct]));return{id,title,desc,mime,kind,name:path.split('/').pop(),file,key:b64(raw)}}))})));
const s=await pack(student),t=await pack(teacher),salt=rnd(16),iter=1000000;
const slot=async(pw,m)=>{const b=await C.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveKey']),k=await C.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:iter},b,{name:'AES-GCM',length:256},false,['encrypt']),[iv,ct]=await enc(k,new TextEncoder().encode(JSON.stringify(m)));return{iv:b64(iv),ct:b64(ct)}};
const lock={salt:b64(salt),iter,slots:[await slot(sp,{role:'เอกสารสำหรับผู้เรียน',groups:s}),await slot(tp,{role:'ฉบับวิทยากร',groups:[...t,...s]})]};
const tpl=rd(new URL('template.html',here),'utf8');if(!tpl.includes('/*LOCK*/null'))throw Error('template');
wr(new URL('index.html',here),tpl.replace('/*LOCK*/null',()=>JSON.stringify(lock)));
console.log('files',readdirSync(new URL('files/',here)).length);
