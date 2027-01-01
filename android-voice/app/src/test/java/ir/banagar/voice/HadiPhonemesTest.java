package ir.banagar.voice;
import org.junit.Test;
import static org.junit.Assert.*;
import java.util.*;
import java.io.*;
public class HadiPhonemesTest {
    @Test public void byt5() { assertArrayEquals(new long[]{68,1},HadiPhonemes.encode("A")); }
    @Test public void mapping() throws Exception {
        Map<String,Integer> m=new HashMap<>();
        m.put("^",1);m.put("_",0);m.put("$",2);m.put(" ",3);m.put("s",31);m.put("ɑ",51);m.put("l",24);
        assertArrayEquals(new long[]{1,0,31,0,51,0,24,0,2},HadiPhonemes.ids("sAl",m));
    }
    @Test public void normalization() { assertEquals("یک کی",HadiPhonemes.normalize("۱ كي")); }
    @Test public void clauses() throws Exception { assertEquals(Arrays.asList("سلام","بناگر"),HadiPhonemes.clauses("سلام، بناگر")); }
    @Test public void naturalNumbers() {
        assertEquals("دوازده متر",HadiPhonemes.normalize("۱۲ متر"));
        assertEquals("صفر نه یک دو سه چهار پنج شش هفت هشت نه",HadiPhonemes.normalize("09123456789"));
        assertEquals("صد و بیست",HadiPhonemes.normalize("۱۲۰"));
    }
    @Test public void punctuationPauses() throws Exception {
        List<HadiPhonemes.Clause> plan=HadiPhonemes.plan("سلام، بناگر. آماده‌ای؟");
        assertEquals(3,plan.size());assertTrue(plan.get(0).pauseMs<plan.get(1).pauseMs);
        assertEquals("سلام",plan.get(0).text);
    }
    @Test public void wav() throws Exception {
        File f=File.createTempFile("hadi-audio",".wav");
        try { new HadiAudio(new float[]{0f,1f,-1f},22050).save(f.getPath()); assertEquals(50,f.length()); }
        finally {f.delete();}
    }
}
