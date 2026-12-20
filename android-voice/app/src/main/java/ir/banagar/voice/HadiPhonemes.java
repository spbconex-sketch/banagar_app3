package ir.banagar.voice;

import java.io.*;
import java.util.*;
import java.nio.charset.StandardCharsets;

/** Persian G2P Repr1 to Piper model's IPA IDs; independent of eSpeak.
 * Mapping is a candidate: listening tests must verify pronunciation and stress.
 */
final class HadiPhonemes {
    private static final String FROM="aAeoiupbtdkgq?fvszSZ;xhCjmnlry";
    private static final String[] TO={"a","ɑ","e","o","i","u","p","b","t","d","k","ɡ","q","ʔ","f","v","s","z","ʃ","ʒ","ʒ","x","h","tʃ","dʒ","m","n","l","r","j"};
    private static final String[] DIGITS={"صفر","یک","دو","سه","چهار","پنج","شش","هفت","هشت","نه"};
    static String normalize(String text){
        StringBuilder b=new StringBuilder();
        for(char c:text.toCharArray()){
            if(c=='ي'||c=='ى')c='ی'; else if(c=='ك')c='ک'; else if(c=='ة'||c=='ۀ')c='ه';
            int d=Character.digit(c,10);
            if(d>=0) b.append(' ').append(DIGITS[d]).append(' ');
            else if(c=='\u200c'||c=='\u200d') b.append(' ');
            else b.append(c);
        }
        return b.toString().trim().replaceAll("\\s+"," ");
    }
    static long[] encode(String text){
        byte[] bytes=text.getBytes(StandardCharsets.UTF_8);
        long[] out=new long[bytes.length+1];
        for(int i=0;i<bytes.length;i++)out[i]=(bytes[i]&255)+3L;
        out[bytes.length]=1; return out;
    }
    static Map<String,Integer> readTokens(InputStream in)throws IOException{
        Map<String,Integer> m=new HashMap<>();
        try(BufferedReader r=new BufferedReader(new InputStreamReader(in,StandardCharsets.UTF_8))){
            for(String line;(line=r.readLine())!=null;){
                int n=line.lastIndexOf(' ');
                if(n>0)m.put(line.substring(0,n),Integer.parseInt(line.substring(n+1)));
            }
        }
        for(String k:new String[]{"^","_","$"," "})if(!m.containsKey(k))throw new IOException("Missing Piper token: "+k);
        return m;
    }
    static long[] ids(String repr,Map<String,Integer> map)throws IOException{
        List<Long> out=new ArrayList<>(); out.add((long)map.get("^"));out.add((long)map.get("_"));
        int phones=0;
        for(int i=0;i<repr.length();i++){
            char c=repr.charAt(i); String ipa;
            if(c=='-'||c=='\u200c')continue;
            if(Character.isWhitespace(c))ipa=" ";
            else if(c=='z'&&i+1<repr.length()&&repr.charAt(i+1)=='h'){ipa="ʒ";i++;}
            else {int pos=FROM.indexOf(c); if(pos<0)throw new IOException("Unexpected G2P symbol: "+c); ipa=TO[pos];phones++;}
            for(int j=0;j<ipa.length();j++){
                Integer id=map.get(String.valueOf(ipa.charAt(j)));
                if(id==null)throw new IOException("Missing mapped Piper token");
                out.add((long)id);out.add((long)map.get("_"));
            }
        }
        if(phones==0)throw new IOException("Empty phonemes");
        out.add((long)map.get("$")); long[] result=new long[out.size()];
        for(int i=0;i<result.length;i++)result[i]=out.get(i);return result;
    }
    static List<String> clauses(String text)throws IOException{
        List<String> chunks=new ArrayList<>();
        for(String sentence:normalize(text).split("[،؛؟.!?,;:\\n]+")){
            StringBuilder part=new StringBuilder();
            for(String word:sentence.trim().split("\\s+")){
                if(word.isEmpty())continue;
                if(word.getBytes(StandardCharsets.UTF_8).length>120)throw new IOException("Word too long");
                String next=part.length()==0?word:part+" "+word;
                if(next.getBytes(StandardCharsets.UTF_8).length>150){chunks.add(part.toString());part.setLength(0);}
                if(part.length()>0)part.append(' ');part.append(word);
            }
            if(part.length()>0)chunks.add(part.toString());
        }
        if(chunks.isEmpty()||chunks.size()>100)throw new IOException("Unsupported speech length");return chunks;
    }
}
