package ir.banagar.voice;

import java.io.*;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;

/** Import into a new private staging directory; never overwrite active model files. */
final class PiperModelFiles {
    static final String MODEL = "fa_IR-amir-medium.onnx";
    static final long MAX_BYTES = 512L * 1024 * 1024;
    static final int MAX_ENTRIES = 20000;

    static void validate(File root) throws IOException {
        if (!new File(root, MODEL).isFile() || new File(root, MODEL).length() == 0
                || !new File(root, "tokens.txt").isFile()
                || new File(root, "tokens.txt").length() == 0
                || !new File(root, "espeak-ng-data").isDirectory()
                || !new File(root, "espeak-ng-data/phondata").isFile())
            throw new IOException("Incomplete Amir model");
    }

    static File extractZip(InputStream input, File staging) throws IOException {
        if (!staging.mkdir()) throw new IOException("Staging directory must be new");
        String prefix = staging.getCanonicalPath() + File.separator;
        long total = 0;
        int count = 0;
        byte[] buffer = new byte[32768];
        try (ZipInputStream zip = new ZipInputStream(input)) {
            ZipEntry entry;
            while ((entry = zip.getNextEntry()) != null) {
                if (++count > MAX_ENTRIES) throw new IOException("Too many entries");
                File target = new File(staging, entry.getName());
                if (!target.getCanonicalPath().startsWith(prefix))
                    throw new IOException("Unsafe archive path");
                if (entry.isDirectory()) {
                    if (!target.isDirectory() && !target.mkdirs()) throw new IOException("mkdir failed");
                } else {
                    File parent = target.getParentFile();
                    if (!parent.isDirectory() && !parent.mkdirs()) throw new IOException("mkdir failed");
                    if (!target.createNewFile()) throw new IOException("Duplicate entry");
                    try (OutputStream out = new FileOutputStream(target)) {
                        int n;
                        while ((n = zip.read(buffer)) != -1) {
                            total += n;
                            if (total > MAX_BYTES) throw new IOException("Model archive too large");
                            out.write(buffer, 0, n);
                        }
                    }
                }
                zip.closeEntry();
            }
            File root = new File(staging, "vits-piper-fa_IR-amir-medium");
            if (!root.isDirectory()) root = staging;
            validate(root);
            return root;
        } catch (IOException | RuntimeException e) {
            remove(staging);
            throw e;
        }
    }

    private static void remove(File f) {
        File[] children = f.listFiles();
        if (children != null) for (File child : children) remove(child);
        f.delete();
    }
}
