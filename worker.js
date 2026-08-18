const page = `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>ذكاء بالعربي</title>
<style>
body{font-family:Arial;margin:0;background:#f6f7fb;color:#182033}
header{background:linear-gradient(135deg,#111827,#312e81);color:white;padding:35px 20px}
.wrap{max-width:900px;margin:auto}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:14px}
.card{background:white;padding:18px;border-radius:15px;margin:14px 0}
.btn{background:#312e81;color:#fff;border:0;border-radius:10px;padding:12px 18px;cursor:pointer}
.btn.selected{background:#16a34a}
input,textarea{width:100%;padding:12px;margin:7px 0;border:1px solid #ddd;border-radius:9px;box-sizing:border-box}
.out{white-space:pre-wrap;background:#f0f1f5;padding:15px;border-radius:10px;line-height:1.8}
.selected-tool{margin-top:12px;padding:12px;background:#eef2ff;border-radius:10px;color:#312e81}
</style>
</head>

<body>

<header>
<div class="wrap">
<h1>🤖 ذكاء بالعربي</h1>
<p>أدوات ذكاء اصطناعي عربية لصناعة المحتوى.</p>
</div>
</header>

<main class="wrap">

<div class="grid">

<div class="card">
💡 أفكار TikTok
<button class="btn" data-tool="ideas" onclick="selectTool('ideas',this)">اختيار</button>
</div>

<div class="card">
🪝 Hooks
<button class="btn" data-tool="hook" onclick="selectTool('hook',this)">اختيار</button>
</div>

<div class="card">
🎬 سيناريو
<button class="btn" data-tool="script" onclick="selectTool('script',this)">اختيار</button>
</div>

<div class="card">
📌 عناوين YouTube
<button class="btn" data-tool="title" onclick="selectTool('title',this)">اختيار</button>
</div>

<div class="card">
🖼️ Prompt صور
<button class="btn" data-tool="prompt" onclick="selectTool('prompt',this)">اختيار</button>
</div>

</div>

<div class="card">

<h2>أداة AI</h2>

<div id="selectedTool" class="selected-tool">
الأداة المختارة: أفكار TikTok
</div>

<input id="topic" placeholder="اكتب موضوعك هنا">

<button class="btn" onclick="generate()">
توليد بالذكاء الاصطناعي
</button>

<p id="status"></p>

<div class="out" id="out">
ستظهر النتيجة هنا.
</div>

</div>

</main>

<script>

let tool='ideas';

const toolNames={
ideas:'أفكار TikTok',
hook:'Hooks',
script:'سيناريو',
title:'عناوين YouTube',
prompt:'Prompt صور'
};

function selectTool(name,button){

tool=name;

document.querySelectorAll('.btn[data-tool]').forEach(function(btn){
btn.classList.remove('selected');
btn.textContent='اختيار';
});

button.classList.add('selected');
button.textContent='✓ تم الاختيار';

document.getElementById('selectedTool').textContent=
'الأداة المختارة: '+toolNames[name];
}

async function generate(){

let s=document.getElementById('status');
let o=document.getElementById('out');
let topic=document.getElementById('topic').value.trim();

if(!topic){
s.textContent='اكتب الموضوع أولاً.';
return;
}

s.textContent='جاري التوليد...';
o.textContent='';

try{

let r=await fetch('/api/generate',{
method:'POST',
headers:{'Content-Type':'application/json'},
body:JSON.stringify({
tool:tool,
topic:topic
})
});

let d=await r.json();

if(!r.ok){
throw Error(d.error||'حدث خطأ');
}

o.textContent=d.text||'لم يتم استلام نتيجة.';
s.textContent='تم بنجاح.';

}catch(e){

s.textContent=e.message;
o.textContent='تأكد من إعداد OPENAI_API_KEY في Cloudflare.';

}

}

</script>

</body>
</html>`;

const prompts={
ideas:"أنشئ 10 أفكار TikTok بالعربية لموضوع المستخدم، ولكل فكرة عنوان وHook وطريقة تنفيذ وCTA.",
hook:"أنشئ 12 Hook عربيًا قويًا لموضوع المستخدم، متنوعة بين الفضول والسؤال والصدمة والخطأ الشائع.",
script:"اكتب سيناريو فيديو عربي قصير لموضوع المستخدم: Hook ثم مقدمة ثم 3 نقاط ثم CTA.",
title:"أنشئ 15 عنوان YouTube عربيًا جذابًا لموضوع المستخدم دون تضليل.",
prompt:"اكتب Prompt احترافيًا بالعربية والإنجليزية لإنشاء صورة AI عن موضوع المستخدم، مع الإضاءة والتكوين والأسلوب والتفاصيل ونسبة الأبعاد."
};

const headers={
"Content-Type":"application/json",
"Access-Control-Allow-Origin":"*",
"Access-Control-Allow-Headers":"Content-Type",
"Access-Control-Allow-Methods":"POST,OPTIONS"
};

const json=(x,s=200)=>new Response(
JSON.stringify(x),
{status:s,headers}
);

export default{
async fetch(req,env){

let u=new URL(req.url);

if(req.method==="OPTIONS"){
return new Response(null,{headers});
}

if(u.pathname==="/api/health"){
return json({ok:true});
}

if(u.pathname==="/api/generate"&&req.method==="POST"){

if(!env.OPENAI_API_KEY){
return json({
error:"OPENAI_API_KEY غير مضبوط في Cloudflare."
},500);
}

let b=await req.json();

if(!prompts[b.tool]){
return json({error:"أداة غير معروفة"},400);
}

if(!b.topic?.trim()){
return json({error:"اكتب الموضوع أولاً"},400);
}

let r=await fetch(
"https://api.openai.com/v1/responses",
{
method:"POST",
headers:{
"Content-Type":"application/json",
"Authorization":"Bearer "+env.OPENAI_API_KEY
},
body:JSON.stringify({
model:env.OPENAI_MODEL||"gpt-5.6",
instructions:"أنت مساعد عربي لصناعة المحتوى. اكتب بوضوح وباختصار.",
input:prompts[b.tool]+"\nالموضوع: "+b.topic,
store:false
})
}
);

let d=await r.json();

if(!r.ok){
return json({
error:d?.error?.message||"فشل AI"
},r.status);
}

return json({
text:d.output_text||""
});

}

if(req.method==="GET"){
return new Response(page,{
headers:{
"Content-Type":"text/html;charset=UTF-8"
}
});
}

return new Response("Not found",{status:404});

}
};
