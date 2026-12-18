package ir.banagar.voice;

import android.media.AudioFormat;
import android.speech.tts.*;
import java.util.concurrent.atomic.AtomicInteger;

/** Persian Android TTS service. It does not intercept unrelated phone audio. */
public final class AmirSystemTtsService extends TextToSpeechService {
    private final AtomicInteger generation = new AtomicInteger();

    @Override protected String[] onGetLanguage() { return new String[]{"fas", "IR", ""}; }
    @Override protected int onIsLanguageAvailable(String language, String country, String variant) {
        if (!"fas".equalsIgnoreCase(language) && !"per".equalsIgnoreCase(language) && !"fa".equalsIgnoreCase(language))
            return TextToSpeech.LANG_NOT_SUPPORTED;
        return "IR".equalsIgnoreCase(country) || "IRN".equalsIgnoreCase(country)
            ? TextToSpeech.LANG_COUNTRY_AVAILABLE : TextToSpeech.LANG_AVAILABLE;
    }
    @Override protected int onLoadLanguage(String language, String country, String variant) {
        return onIsLanguageAvailable(language, country, variant);
    }
    @Override protected void onStop() { generation.incrementAndGet(); }

    @Override protected void onSynthesizeText(SynthesisRequest request, SynthesisCallback callback) {
        final int token = generation.get();
        try {
            if (onIsLanguageAvailable(request.getLanguage(),request.getCountry(),request.getVariant()) < 0) { callback.error(); return; }
            String text = request.getCharSequenceText().toString();
            if (text.trim().isEmpty() || text.length() > 3500) { callback.error(); return; }
            com.k2fsa.sherpa.onnx.GeneratedAudio audio = AmirEngine.generate(this,text,request.getSpeechRate()/100f);
            float[] samples = audio.getSamples();
            if (token != generation.get()) { callback.error(); return; }
            if (callback.start(audio.getSampleRate(), AudioFormat.ENCODING_PCM_16BIT, 1) != TextToSpeech.SUCCESS) return;
            int size = Math.min(8192,callback.getMaxBufferSize()); size -= size % 2;
            if (size < 2) { callback.error(); return; }
            byte[] pcm = new byte[size];
            for (int offset=0;offset<samples.length;) {
                if (token != generation.get()) { callback.error(); return; }
                int count=Math.min(samples.length-offset,pcm.length/2);
                for (int i=0;i<count;i++) {
                    int v=(int)(Math.max(-1f,Math.min(1f,samples[offset+i]))*32767);
                    pcm[2*i]=(byte)v; pcm[2*i+1]=(byte)(v>>>8);
                }
                if (callback.audioAvailable(pcm,0,count*2)!=TextToSpeech.SUCCESS) return;
                offset+=count;
            }
            callback.done();
        } catch (Exception | LinkageError e) { callback.error(); }
    }
}
