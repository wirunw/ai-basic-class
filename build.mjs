// สร้าง index.html และ files/*.enc จากไฟล์ต้นฉบับในโฟลเดอร์แม่
// ใช้: STUDENT_PW=... TEACHER_PW=... node build.mjs   (อย่าเขียนรหัสลงในไฟล์ใด ๆ ใน repo)
import {readFileSync as rd,writeFileSync as wr,readdirSync,unlinkSync} from 'node:fs';
const {STUDENT_PW:sp,TEACHER_PW:tp}=process.env;if(!sp||!tp||sp===tp)throw Error('ต้องตั้ง STUDENT_PW และ TEACHER_PW ให้ต่างกัน');
const here=new URL('.',import.meta.url),src=new URL('../',here),C=crypto.subtle,rnd=n=>crypto.getRandomValues(new Uint8Array(n)),b64=u=>Buffer.from(u).toString('base64');
const D='Basic_25Dec/',G='Basic_ใช้ทั่วไป/',W='application/vnd.openxmlformats-officedocument.wordprocessingml.document',P='application/pdf';
const H='Handout_Basic_เมื่อคนไข้มี_AI_อยู่ในกระเป๋า',K='คู่มือ_AI_4แพลตฟอร์ม_Harness';
// [id, ไฟล์ต้นฉบับ, ชื่อ, คำอธิบาย, ชนิด, หน้าตาการ์ด]
const slides=['slides',G+'สไลด์_Basic_เมื่อคนไข้มี_AI.html','สไลด์ประกอบคลาส','73 หน้า เปิดดูในเบราว์เซอร์','text/html',{look:'',big:'เมื่อคนไข้มี AI|อยู่ในกระเป๋า'}];
const tslides=['tslides',G+'สไลด์_Basic_ฉบับผู้สอน_มีบทพูด.html','สไลด์ฉบับวิทยากร','76 หน้า มีบทพูดและเฉลย','text/html',{look:'n',big:'ฉบับวิทยากร|กด N ดูบทพูด'}];
const lab=['lab',G+'lab.html','แบบฝึกหัด 21 การ์ด','เลือกเงื่อนไข คัดลอก แล้วไปวางใน AI','text/html',{look:'g'}];
const practice=['ไฟล์ฝึกในห้อง (ข้อมูลสมมติ)',[
 ['f1',D+'01_บันทึกประชุม_OPD_สมมติ.docx','01 บันทึกประชุม OPD','Word',W],
 ['f2',D+'02_แนวทางจัดการข้อร้องเรียน_สมมติ.docx','02 แนวทางจัดการข้อร้องเรียน','Word',W],
 ['f3',D+'03_ข้อร้องเรียน_OPD_สมมติ.csv','03 ข้อร้องเรียน OPD','CSV เปิดด้วย Google Sheets หรือ Excel','text/csv'],
 ['f4',D+'04_ข้อมูลบริการ_OPD_สมมติ.csv','04 ข้อมูลบริการ OPD','CSV สำหรับทำ dashboard','text/csv'],
 ['f5',D+'05_เนื้อหาตั้งต้นทำแอป_สมมติ.docx','05 เนื้อหาตั้งต้นทำแอป','Word สำหรับทำแอปด้วย Canvas',W]]];
// เอกสารที่เปิดดูในเว็บได้: view บอกชนิดหน้าอ่าน, alt คือไฟล์อีกรูปแบบสำหรับดาวน์โหลด
const pdf=(id,path,title,desc)=>[id,path+'.pdf',title,desc,P,{view:'pdf',kind:'PDF',alt:[id+'w',path+'.docx',title,'',W,{kind:'Word'}]}];
const tdocs=['เอกสารเฉพาะวิทยากร',[
 pdf('plan',D+'แผนการสอน_คลาส_Basic','แผนการสอน','ลำดับการสอน พร้อมเฉลย'),
 ['cmd',D+'ชุดคำสั่ง_Basic.txt','ชุดคำสั่ง 17 ข้อ','ข้อความสำหรับคัดลอก','text/plain',{view:'text',kind:'TXT'}],
 pdf('handout',H,'Handout','เอกสารประกอบการบรรยาย'),
 pdf('guide',K,'คู่มือ AI 4 แพลตฟอร์ม','Gemini Notebook, Gemini, ChatGPT, Claude')]];
const X=D+'ตัวอย่างสำเร็จ_',demos=['ตัวอย่างสำเร็จ (สำรองตอนสาธิต)',[
 ['xapp',X+'แอปงดอาหาร.html','แอปงดอาหารก่อนเจาะเลือด','ผลจากไฟล์ 05','text/html',{view:'html',kind:'HTML'}],
 ['xcode',X+'แอปงดอาหาร.html','โค้ดของแอปงดอาหาร','คัดลอกไปวางใน Google Sites','text/plain',{view:'text',kind:'HTML'}],
 ['xdash',X+'dashboard_เวลารอ.html','Dashboard เวลารอ','ผลจากไฟล์ 04','text/html',{view:'html',kind:'HTML'}]]];
for(const f of readdirSync(new URL('files/',here)))if(f.endsWith('.enc'))unlinkSync(new URL('files/'+f,here));
const enc=async(key,data)=>{const iv=rnd(12);return[iv,new Uint8Array(await C.encrypt({name:'AES-GCM',iv},key,data))]};
const one=async([id,path,title,desc,mime,x={}])=>{
 const raw=rnd(32),k=await C.importKey('raw',raw,'AES-GCM',false,['encrypt']),[iv,ct]=await enc(k,rd(new URL(path.split('/').map(encodeURIComponent).join('/'),src))),file=Buffer.from(rnd(8)).toString('hex')+'.enc';
 wr(new URL('files/'+file,here),Buffer.concat([iv,ct]));return{id,title,desc,mime,name:path.split('/').pop(),file,key:b64(raw),...x,...(x.alt?{alt:await one(x.alt)}:{})}};
const pack=async([title,its])=>({title,items:await Promise.all(its.map(one))});
const [s1,t1,l1,pr,td,xd]=await Promise.all([one(slides),one(tslides),one(lab),pack(practice),pack(tdocs),pack(demos)]),salt=rnd(16),iter=1000000;
const slot=async(pw,m)=>{const b=await C.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveKey']),k=await C.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:iter},b,{name:'AES-GCM',length:256},false,['encrypt']),[iv,ct]=await enc(k,new TextEncoder().encode(JSON.stringify(m)));return{iv:b64(iv),ct:b64(ct)}};
const lock={salt:b64(salt),iter,slots:[
 await slot(sp,{role:'ผู้เรียน',hello:'ยินดีต้อนรับครับ เริ่มจากสไลด์ก่อน แล้วค่อยลงมือทำแบบฝึกหัด',tiles:[s1,l1],groups:[pr]}),
 await slot(tp,{role:'วิทยากร',hello:'พร้อมสอนแล้วครับ ฉบับวิทยากรอยู่การ์ดแรก',tiles:[t1,s1,l1],groups:[td,xd,pr]})]};
const tpl=rd(new URL('template.html',here),'utf8');if(!tpl.includes('/*LOCK*/null'))throw Error('template');
wr(new URL('index.html',here),tpl.replace('/*LOCK*/null',()=>JSON.stringify(lock)));
console.log('files',readdirSync(new URL('files/',here)).length);
