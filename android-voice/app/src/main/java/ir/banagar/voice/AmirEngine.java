package ir.banagar.voice;

import android.content.Context;
import com.k2fsa.sherpa.onnx.*;
import java.io.*;

/** Shared, lazily initialized Persian voice engine. All model operations run off the UI thread. */
final class AmirEngine {
    private static OfflineTts engine;
    private static volatile boolean verified;
    private static final String DIR = "amir-bundled-11214-fa-medium-v1";
    private AmirEngine() {}

    static boolean isVerified() { return verified; }
    private static void copy(Context ctx, String asset, File dest) throws IOException {
        String[] children = ctx.getAssets().list(asset);
        if (children != null && children.length > 0) {
            if (!dest.isDirectory() && !dest.mkdirs()) throw new IOException("Cannot create asset directory");
            for (String child : children) copy(ctx, asset + "/" + child, new File(dest, child));
        } else {
            File parent = dest.getParentFile();
            if (!parent.isDirectory() && !parent.mkdirs()) throw new IOException("Cannot create parent");
            try (InputStream in = ctx.getAssets().open(asset); FileOutputStream out = new FileOutputStream(dest)) {
                byte[] buffer = new byte[65536]; int n;
                while ((n = in.read(buffer)) != -1) out.write(buffer, 0, n);
            }
        }
    }
    private static void validate(File dir) throws IOException {
        if (!new File(dir,"model.onnx").isFile() || new File(dir,"model.onnx").length() == 0
                || !new File(dir,"tokens.txt").isFile() || new File(dir,"tokens.txt").length() == 0
                || !new File(dir,"espeak-ng-data/phondata").isFile())
            throw new IOException("Bundled Amir model incomplete");
    }
    private static void ensure(Context ctx) throws IOException {
        if (engine != null) return;
        File dir = new File(ctx.getFilesDir(), DIR);
        if (!dir.exists()) {
            File staging = new File(ctx.getFilesDir(), DIR + "-" + java.util.UUID.randomUUID());
            copy(ctx,"amir",staging);
            validate(staging);
            if (!staging.renameTo(dir)) throw new IOException("Cannot finalize bundled model");
        }
        validate(dir);
        OfflineTtsVitsModelConfig v = new OfflineTtsVitsModelConfig();
        v.setModel(new File(dir,"model.onnx").getAbsolutePath());
        v.setTokens(new File(dir,"tokens.txt").getAbsolutePath());
        v.setDataDir(new File(dir,"espeak-ng-data").getAbsolutePath());
        OfflineTtsModelConfig m = new OfflineTtsModelConfig(); m.setVits(v); m.setNumThreads(2);
        OfflineTtsConfig c = new OfflineTtsConfig(); c.setModel(m);
        engine = new OfflineTts(null,c);
    }
    static synchronized GeneratedAudio generate(Context ctx, String text) throws IOException {
        return generate(ctx,text,1.0f);
    }
    static synchronized GeneratedAudio generate(Context ctx,String text,float rate)throws IOException{
        ensure(ctx.getApplicationContext());
        GeneratedAudio result = engine.generate(text,0,Math.max(.85f,Math.min(1.15f,rate)));
        if (result.getSamples() == null || result.getSamples().length == 0) throw new IOException("Empty audio");
        verified = true;
        return result;
    }
}
