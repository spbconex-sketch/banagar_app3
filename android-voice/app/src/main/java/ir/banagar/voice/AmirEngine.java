package ir.banagar.voice;

import android.content.Context;
import ai.onnxruntime.*;
import java.io.*;
import java.nio.*;
import java.nio.charset.StandardCharsets;
import java.util.*;

/** QA candidate: exact existing Hadi Piper voice, ORT inference + MIT Persian G2P.
 * No eSpeak/Piper phonemize/Sherpa native library. Local user data are untouched.
 */
final class AmirEngine {
    private static VoiceBackend engine;
    private static volatile boolean verified;
    private AmirEngine() {}
    static boolean isVerified(){return verified;}
    static synchronized HadiAudio generate(Context ctx,String text)throws IOException{return generate(ctx,text,1f);}
    static synchronized HadiAudio generate(Context ctx,String text,float rate)throws IOException{
        try{
            if(engine==null)engine=new VoiceBackend(ctx.getApplicationContext());
            HadiAudio result=engine.generate(text,Math.max(.85f,Math.min(1.15f,rate)));
            if(result.getSamples().length==0)throw new IOException("Empty audio");
            verified=true;return result;
        }catch(OrtException e){throw new IOException("Hadi ONNX inference failed",e);}
    }

    private static final class VoiceBackend {
        final OrtEnvironment env=OrtEnvironment.getEnvironment();
        final OrtSession encoder,decoder,voice;
        final Map<String,Integer> tokens;
        VoiceBackend(Context ctx)throws IOException,OrtException{
            File dir=new File(ctx.getFilesDir(),"hadi-ort-g2p-qa-v1");
            if(!dir.isDirectory()&&!dir.mkdirs())throw new IOException("Cannot create Hadi model directory");
            try(OrtSession.SessionOptions opts=new OrtSession.SessionOptions()){
                opts.setIntraOpNumThreads(2);opts.setInterOpNumThreads(1);
                encoder=env.createSession(asset(ctx,dir,"g2p_encoder.onnx").getPath(),opts);
                decoder=env.createSession(asset(ctx,dir,"g2p_decoder.onnx").getPath(),opts);
                voice=env.createSession(asset(ctx,dir,"model.onnx").getPath(),opts);
            }
            tokens=HadiPhonemes.readTokens(ctx.getAssets().open("amir/tokens.txt"));
        }
        private static Map<String,OnnxTensor> inputs(Object... pairs){
            Map<String,OnnxTensor> m=new HashMap<>();
            for(int i=0;i<pairs.length;i+=2)m.put((String)pairs[i],(OnnxTensor)pairs[i+1]);
            return m;
        }
        private File asset(Context ctx,File root,String name)throws IOException{
            File dst=new File(root,name),tmp=new File(root,name+".tmp");
            // Copy once from the exact versioned, build-verified APK assets; never touch old model directories.
            if(dst.isFile()&&dst.length()>0)return dst;
            try(InputStream in=ctx.getAssets().open("amir/"+name);OutputStream out=new FileOutputStream(tmp)){
                byte[] b=new byte[65536];for(int n;(n=in.read(b))!=-1;)out.write(b,0,n);
            }
            if(!tmp.renameTo(dst))throw new IOException("Cannot finalize Hadi model");return dst;
        }
        String phonemize(String text)throws OrtException,IOException{
            long[] input=HadiPhonemes.encode(text),mask=new long[input.length];Arrays.fill(mask,1);
            ByteArrayOutputStream bytes=new ByteArrayOutputStream(); List<Long> generated=new ArrayList<>();generated.add(0L);
            try(OnnxTensor ids=OnnxTensor.createTensor(env,LongBuffer.wrap(input),new long[]{1,input.length});
                OnnxTensor attn=OnnxTensor.createTensor(env,LongBuffer.wrap(mask),new long[]{1,mask.length});
                OrtSession.Result enc=encoder.run(inputs("input_ids",ids,"attention_mask",attn))){
                OnnxTensor hidden=(OnnxTensor)enc.get(0);
                for(int step=0;step<256;step++){
                    long[] seq=new long[generated.size()];for(int i=0;i<seq.length;i++)seq[i]=generated.get(i);
                    try(OnnxTensor decIds=OnnxTensor.createTensor(env,LongBuffer.wrap(seq),new long[]{1,seq.length});
                        OrtSession.Result dec=decoder.run(inputs("decoder_input_ids",decIds,"encoder_hidden_states",hidden,"encoder_attention_mask",attn))){
                        OnnxTensor logits=(OnnxTensor)dec.get(0);
                        int vocab=(int)logits.getInfo().getShape()[2];FloatBuffer buf=logits.getFloatBuffer();
                        int best=0;float max=Float.NEGATIVE_INFINITY;int pos=(seq.length-1)*vocab;
                        for(int v=0;v<vocab;v++){float f=buf.get(pos+v);if(f>max){best=v;max=f;}}
                        if(best==1)return new String(bytes.toByteArray(),StandardCharsets.UTF_8).trim();
                        if(best<3||best>258)throw new IOException("Unsupported G2P token");
                        bytes.write(best-3);generated.add((long)best);
                    }
                }
            }
            throw new IOException("G2P did not terminate");
        }
        HadiAudio generate(String text,float rate)throws IOException,OrtException{
            List<float[]> segments=new ArrayList<>();int total=0;
            for(String clause:HadiPhonemes.clauses(text)){
                long[] ids=HadiPhonemes.ids(phonemize(clause),tokens);
                if(ids.length>600)throw new IOException("Too many phonemes");
                try(OnnxTensor input=OnnxTensor.createTensor(env,LongBuffer.wrap(ids),new long[]{1,ids.length});
                    OnnxTensor length=OnnxTensor.createTensor(env,LongBuffer.wrap(new long[]{ids.length}),new long[]{1});
                    OnnxTensor scales=OnnxTensor.createTensor(env,FloatBuffer.wrap(new float[]{.667f,1f/rate,.8f}),new long[]{3});
                    OrtSession.Result result=voice.run(inputs("input",input,"input_lengths",length,"scales",scales))){
                    FloatBuffer audio=((OnnxTensor)result.get(0)).getFloatBuffer();float[] segment=new float[audio.remaining()];audio.get(segment);
                    if(segment.length==0||segment.length>22050*90)throw new IOException("Invalid Hadi segment");
                    for(float sample:segment)if((Float.isNaN(sample)||Float.isInfinite(sample)))throw new IOException("Invalid audio sample");
                    total=total+segment.length+2205;
                    if(total>22050*180)throw new IOException("Audio duration too long");segments.add(segment);
                }
            }
            float[] combined=new float[total];int offset=0;
            for(float[] item:segments){System.arraycopy(item,0,combined,offset,item.length);offset+=item.length+2205;}
            return new HadiAudio(combined,22050);
        }
    }
}
