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
    private static final String[] SMALL={"صفر","یک","دو","سه","چهار","پنج","شش","هفت","هشت","نه","ده","یازده","دوازده","سیزده","چهارده","پانزده","شانزده","هفده","هجده","نوزده"};
    private static final String[] TENS={"","","بیست","سی","چهل","پنجاه","شصت","هفتاد","هشتاد","نود"};
    private static final String[] HUNDREDS={"","صد","دویست","سیصد","چهارصد","پانصد","ششصد","هفتصد","هشتصد","نهصد"};
    private static String cardinal(int n){
        if(n<20)return SMALL[n];
        if(n<100)return TENS[n/10]+(n%10==0?"":" و "+cardinal(n%10));
        if(n<1000)return HUNDREDS[n/100]+(n%100==0?"":" و "+cardinal(n%100));
        return (n/1000==1?"هزار":cardinal(n/1000)+" هزار")+(n%1000==0?"":" و "+cardinal(n%1000));
    }
    static String normalize(String text){
        StringBuilder b=new StringBuilder();
        for(int i=0;i<text.length();){
            char c=text.charAt(i);
            if(Character.digit(c,10)>=0){
                int start=i;StringBuilder digits=new StringBuilder();
                while(i<text.length()&&Character.digit(text.charAt(i),10)>=0)digits.append(Character.digit(text.charAt(i++),10));
                // Small ordinary numbers are read naturally. Long identifiers, leading zeroes,
                // or separated code/date/decimal groups retain digit-by-digit precision.
                boolean code=(start>1&&"-/.:٫".indexOf(text.charAt(start-1))>=0&&Character.digit(text.charAt(start-2),10)>=0)||(i+1<text.length()&&"-/.:٫".indexOf(text.charAt(i))>=0&&Character.digit(text.charAt(i+1),10)>=0);
                b.append(' ');
                if(!code&&digits.length()<=4&&(digits.length()==1||digits.charAt(0)!='0'))b.append(cardinal(Integer.parseInt(digits.toString())));
                else for(int j=0;j<digits.length();j++)b.append(DIGITS[digits.charAt(j)-'0']).append(' ');
                b.append(' ');continue;
            }
            i++;
            if(c=='ي'||c=='ى')c='ی'; else if(c=='ك')c='ک'; else if(c=='ة'||c=='ۀ')c='ه';
            if(c=='\u200c'||c=='\u200d')b.append(' ');
            else if(c=='٫')b.append(" ممیز ");
            else if(c=='\n'||c=='\r')b.append('؛');
            else if(!Character.isISOControl(c))b.append(c);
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
    static final class Clause {
        final String text;
        final int pauseMs;
        Clause(String text,int pauseMs){this.text=text;this.pauseMs=pauseMs;}
    }
    static List<Clause> plan(String text)throws IOException{
        List<Clause> chunks=new ArrayList<>();
        String normalized=normalize(text);
        // Keep pause hierarchy instead of imposing one identical delay on every clause.
        java.util.regex.Matcher m=java.util.regex.Pattern.compile("([^،؛؟.!?,;:]+)([،؛؟.!?,;:]*)").matcher(normalized);
        while(m.find()){
            String punctuation=m.group(2);
            int pause=punctuation.matches(".*[؟.!?].*")?190:punctuation.matches(".*[؛;:].*")?130:punctuation.isEmpty()?60:90;
            StringBuilder part=new StringBuilder();
            for(String word:m.group(1).trim().split("\\s+")){
                if(word.isEmpty())continue;
                int bytes=word.getBytes(StandardCharsets.UTF_8).length;
                if(bytes>120)throw new IOException("Word too long");
                String next=part.length()==0?word:part+" "+word;
                // Start speaking after a shorter first phrase; subsequent pieces are longer.
                int limit=chunks.isEmpty()?105:150;
                if(part.length()>0&&next.getBytes(StandardCharsets.UTF_8).length>limit){
                    chunks.add(new Clause(part.toString(),45));part.setLength(0);
                }
                if(part.length()>0)part.append(' ');part.append(word);
            }
            if(part.length()>0)chunks.add(new Clause(part.toString(),pause));
        }
        if(chunks.isEmpty()||chunks.size()>100)throw new IOException("Unsupported speech length");
        return chunks;
    }
    static List<String> clauses(String text)throws IOException{
        List<String> result=new ArrayList<>();
        for(Clause part:plan(text))result.add(part.text);
        return result;
    }
}
