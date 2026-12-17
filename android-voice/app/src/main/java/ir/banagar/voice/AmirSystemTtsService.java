package ir.banagar.voice;

import android.media.AudioFormat;
import android.speech.tts.SynthesisCallback;
import android.speech.tts.SynthesisRequest;
import android.speech.tts.TextToSpeech;
import android.speech.tts.TextToSpeechService;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.util.Locale;
import java.util.concurrent.atomic.AtomicInteger;

/** Offline Persian system TTS. Does not intercept calls, music, or apps using their own TTS. */
public final class AmirSystemTtsService extends TextToSpeechService {
    private final AtomicInteger generation = new AtomicInteger();
    private com.k2fsa.sherpa.onnx.OfflineTts engine;

    private void copyAssetTree(String path, File dest) throws Exception {
        String[] children = getAssets().list(path);
        if (children != null && children.length > 0) {
            if (!dest.exists() && !dest.mkdirs()) throw new java.io.IOException("Cannot create model directory");
            for (String child : children) copyAssetTree(path + "/" + child, new File(dest, child));
        } else {
            File parent = dest.getParentFile();
            if (!parent.exists() && !parent.mkdirs()) throw new java.io.IOException("Cannot create model directory");
            try (InputStream in = getAssets().open(path); FileOutputStream out = new FileOutputStream(dest)) {
                byte[] buffer = new byte[65536]; int n;
                while ((n = in.read(buffer)) != -1) out.write(buffer, 0, n);
            }
        }
    }

    private synchronized void ensureEngine() throws Exception {
        if (engine != null) return;
        File dir = new File(getFilesDir(), "amir172");
        File imported = new File(getFilesDir(), "amir-imported");
        if (imported.isDirectory()) { PiperModelFiles.validate(imported); dir = imported; }
        else if (!new File(dir, "model.onnx").isFile()) copyAssetTree("amir", dir);
        com.k2fsa.sherpa.onnx.OfflineTtsVitsModelConfig v = new com.k2fsa.sherpa.onnx.OfflineTtsVitsModelConfig();
        v.setModel(new File(dir, dir.equals(imported) ? PiperModelFiles.MODEL : "model.onnx").getAbsolutePath());
        v.setTokens(new File(dir, "tokens.txt").getAbsolutePath());
        v.setDataDir(new File(dir, "espeak-ng-data").getAbsolutePath());
        com.k2fsa.sherpa.onnx.OfflineTtsModelConfig m = new com.k2fsa.sherpa.onnx.OfflineTtsModelConfig();
        m.setVits(v); m.setNumThreads(2);
        com.k2fsa.sherpa.onnx.OfflineTtsConfig c = new com.k2fsa.sherpa.onnx.OfflineTtsConfig();
        c.setModel(m);
        engine = new com.k2fsa.sherpa.onnx.OfflineTts(null, c);
    }

    @Override protected String[] onGetLanguage() { return new String[]{"fas", "IR", ""}; }
    @Override protected int onIsLanguageAvailable(String language, String country, String variant) {
        if (!"fas".equalsIgnoreCase(language) && !"per".equalsIgnoreCase(language) && !"fa".equalsIgnoreCase(language)) return TextToSpeech.LANG_NOT_SUPPORTED;
        return "IR".equalsIgnoreCase(country) ? TextToSpeech.LANG_COUNTRY_AVAILABLE : TextToSpeech.LANG_AVAILABLE;
    }
    @Override protected int onLoadLanguage(String language, String country, String variant) {
        return onIsLanguageAvailable(language, country, variant);
    }
    @Override protected void onStop() { generation.incrementAndGet(); }

    @Override protected void onSynthesizeText(SynthesisRequest request, SynthesisCallback callback) {
        final int token = generation.get();
        try {
            String text = request.getCharSequenceText().toString();
            if (text.trim().isEmpty()) { callback.start(22050, AudioFormat.ENCODING_PCM_16BIT, 1); callback.done(); return; }
            if (text.length() > 3500) { callback.error(); return; }
            ensureEngine();
            if (token != generation.get()) { callback.error(); return; }
            com.k2fsa.sherpa.onnx.GeneratedAudio audio = engine.generate(text, 0, 1.0f);
            float[] samples = audio.getSamples();
            if (samples == null || samples.length == 0 || token != generation.get()) { callback.error(); return; }
            int sampleRate = audio.getSampleRate();
            if (callback.start(sampleRate, AudioFormat.ENCODING_PCM_16BIT, 1) != TextToSpeech.SUCCESS) return;
            byte[] pcm = new byte[8192];
            int offset = 0;
            while (offset < samples.length) {
                if (token != generation.get()) { callback.error(); return; }
                int count = Math.min(samples.length - offset, pcm.length / 2);
                for (int i = 0; i < count; i++) {
                    int v = (int)(Math.max(-1f, Math.min(1f, samples[offset + i])) * 32767);
                    pcm[i * 2] = (byte)(v & 255);
                    pcm[i * 2 + 1] = (byte)((v >>> 8) & 255);
                }
                if (callback.audioAvailable(pcm, 0, count * 2) != TextToSpeech.SUCCESS) return;
                offset += count;
            }
            callback.done();
        } catch (Throwable e) {
            android.util.Log.e("BanagarAmirSystemTts", "Synthesis failed", e);
            callback.error();
        }
    }

    @Override public void onDestroy() {
        generation.incrementAndGet();
        synchronized (this) { if (engine != null) { engine.release(); engine = null; } }
        super.onDestroy();
    }
}
