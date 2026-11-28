/* pekerja latar belakang: mengenali suara dengan model Whisper di dalam browser (tanpa mikrofon, tanpa server) */
let asr=null,loadedId=null,tf=null;
const post=m=>self.postMessage(m);
self.onmessage=async e=>{
  const m=e.data;
  try{
    if(m.cmd==='load'){
      if(!tf){tf=await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1');tf.env.allowLocalModels=false}
      if(!asr||loadedId!==m.model){
        asr=null;
        asr=await tf.pipeline('automatic-speech-recognition',m.model,{dtype:'q8',device:'wasm',progress_callback:p=>post({type:'progress',p})});
        loadedId=m.model;
      }
      post({type:'ready'});
    }else if(m.cmd==='run'){
      const base={language:'indonesian',task:'transcribe',chunk_length_s:29,stride_length_s:5};
      let out=null,words=false;
      if(!m.seg){try{out=await asr(m.audio,{...base,return_timestamps:'word'});words=true}catch(e){out=null}}
      if(!out)out=await asr(m.audio,{...base,return_timestamps:true});
      post({type:'result',out,words});
    }
  }catch(err){post({type:'error',msg:String((err&&err.message)||err)})}
};
