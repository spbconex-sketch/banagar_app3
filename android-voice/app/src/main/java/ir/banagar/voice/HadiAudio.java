package ir.banagar.voice;

import java.io.*;

/** PCM result shared by the app player and Android TTS service. */
final class HadiAudio {
    private final float[] samples;
    private final int sampleRate;
    HadiAudio(float[] samples, int sampleRate) { this.samples = samples; this.sampleRate = sampleRate; }
    float[] getSamples() { return samples; }
    int getSampleRate() { return sampleRate; }
    private static void le16(DataOutputStream out,int v)throws IOException { out.writeByte(v); out.writeByte(v>>>8); }
    private static void le32(DataOutputStream out,int v)throws IOException { le16(out,v); le16(out,v>>>16); }
    boolean save(String path) throws IOException {
        try(DataOutputStream out = new DataOutputStream(new BufferedOutputStream(new FileOutputStream(path)))) {
            int bytes = samples.length*2;
            out.writeBytes("RIFF"); le32(out,36+bytes); out.writeBytes("WAVEfmt "); le32(out,16);
            le16(out,1); le16(out,1); le32(out,sampleRate); le32(out,sampleRate*2);
            le16(out,2); le16(out,16); out.writeBytes("data"); le32(out,bytes);
            for(float s:samples) le16(out,Math.round(Math.max(-1f,Math.min(1f,s))*32767));
        }
        return true;
    }
}
