import express from 'express';
const app=express();
app.disable('x-powered-by');
app.use(express.json({limit:'12kb'}));
app.post('/api/voice/speak',async(req,res)=>{
  const text=req.body?.text;
  if(typeof text!=='string'||!text.trim()||text.length>1500)return res.status(400).json({error:'Invalid text'});
  if(!process.env.OPENAI_API_KEY)return res.status(503).json({error:'Voice service not configured'});
  try{
    const response=await fetch('https://api.openai.com/v1/audio/speech',{
      method:'POST',headers:{Authorization:'Bearer '+process.env.OPENAI_API_KEY,'Content-Type':'application/json'},
      body:JSON.stringify({model:'tts-1',voice:'onyx',input:text,response_format:'mp3'}),signal:AbortSignal.timeout(20000)
    });
    if(!response.ok)return res.status(502).json({error:'Speech provider failed'});
    res.set('Content-Type','audio/mpeg');res.set('Cache-Control','no-store');
    res.send(Buffer.from(await response.arrayBuffer()));
  }catch{res.status(504).json({error:'Voice request timed out or failed'});}
});
app.listen(Number(process.env.PORT||8787),'127.0.0.1');
