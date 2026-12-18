package ir.banagar.voice;

import android.app.Activity;
import android.hardware.biometrics.BiometricPrompt;
import android.hardware.biometrics.BiometricManager;
import android.os.Build;
import android.os.CancellationSignal;
import android.security.keystore.KeyGenParameterSpec;
import android.security.keystore.KeyProperties;
import androidx.webkit.JavaScriptReplyProxy;
import org.json.JSONObject;
import java.security.*;
import java.util.concurrent.Executor;

/** Device-local, per-account, auth-per-use signing key. Never stores or returns biometric samples. */
final class BanagarBiometric {
    private final Activity activity;
    private CancellationSignal pending;
    private boolean closed;
    private boolean enabled(KeyStore k,String alias)throws Exception{return k.containsAlias(alias)&&activity.getSharedPreferences("banagar.biometric",0).getBoolean(alias,false);}
    private void mark(String alias,boolean value){activity.getSharedPreferences("banagar.biometric",0).edit().putBoolean(alias,value).commit();}
    BanagarBiometric(Activity a){activity=a;}
    private static KeyStore keys()throws Exception{
        KeyStore k=KeyStore.getInstance("AndroidKeyStore");k.load(null);return k;
    }
    private void reply(JavaScriptReplyProxy p, String id, boolean ok, boolean enabled, String error){
        if(closed)return;
        try{JSONObject j=new JSONObject();j.put("type","biometric");j.put("requestId",id);
            j.put("ok",ok);j.put("enabled",enabled);j.put("error",error);p.postMessage(j.toString());}catch(Exception ignored){}
    }
    boolean handle(String action,JSONObject r,JavaScriptReplyProxy p){
        if(!action.startsWith("bio"))return false;
        String id=r.optString("requestId"), account=r.optString("account");
        if(!id.matches("bio-[0-9]{1,14}")||!account.matches("[a-f0-9]{64}")){
            reply(p,id,false,false,"درخواست نامعتبر");return true;
        }
        if(Build.VERSION.SDK_INT<28){reply(p,id,false,false,"ورود بیومتریک بومی به اندروید ۹ یا جدیدتر نیاز دارد؛ از رمز استفاده کنید.");return true;}
        String alias="banagar.biometric.v1."+account;
        try{
            if(pending!=null){reply(p,id,false,false,"درخواست بیومتریک قبلی باز است.");return true;}
            KeyStore store=keys();
            if("bioStatus".equals(action)){reply(p,id,true,enabled(store,alias),"");return true;}
            if("bioDisable".equals(action)){store.deleteEntry(alias);mark(alias,false);reply(p,id,true,false,"");return true;}
            boolean enroll="bioEnroll".equals(action);
            if(!enroll&&!"bioAuth".equals(action)){reply(p,id,false,false,"فرمان نامعتبر");return true;}
            if(Build.VERSION.SDK_INT>=30){
                BiometricManager manager=activity.getSystemService(BiometricManager.class);
                if(manager==null||manager.canAuthenticate(BiometricManager.Authenticators.BIOMETRIC_STRONG)!=BiometricManager.BIOMETRIC_SUCCESS){
                    reply(p,id,false,enabled(store,alias),"اثر انگشت یا چهرهٔ امن در تنظیمات گوشی ثبت نشده یا در دسترس نیست؛ با رمز وارد شوید.");return true;
                }
            }
            if(enroll){
                // Fresh enrollment is only requested after the web shell checks the account password.
                mark(alias,false);store.deleteEntry(alias);
                KeyGenParameterSpec.Builder spec=new KeyGenParameterSpec.Builder(alias,KeyProperties.PURPOSE_SIGN|KeyProperties.PURPOSE_VERIFY)
                    .setAlgorithmParameterSpec(new java.security.spec.ECGenParameterSpec("secp256r1"))
                    .setDigests(KeyProperties.DIGEST_SHA256).setUserAuthenticationRequired(true).setInvalidatedByBiometricEnrollment(true);
                if(Build.VERSION.SDK_INT>=30)spec.setUserAuthenticationParameters(0,KeyProperties.AUTH_BIOMETRIC_STRONG);
                else spec.setUserAuthenticationValidityDurationSeconds(-1);
                KeyPairGenerator generator=KeyPairGenerator.getInstance(KeyProperties.KEY_ALGORITHM_EC,"AndroidKeyStore");
                generator.initialize(spec.build());generator.generateKeyPair();store=keys();
            }else if(!enabled(store,alias)){
                reply(p,id,false,false,"ابتدا با رمز وارد شوید و ورود بیومتریک را در تنظیمات فعال کنید.");return true;
            }
            PrivateKey key=(PrivateKey)store.getKey(alias,null);
            final PublicKey publicKey=store.getCertificate(alias).getPublicKey();
            Signature sig=Signature.getInstance("SHA256withECDSA");sig.initSign(key);
            byte[] challenge=new byte[32];new SecureRandom().nextBytes(challenge);
            final CancellationSignal signal=new CancellationSignal();pending=signal;
            final Executor executor=activity.getMainExecutor();
            BiometricPrompt.Builder builder=new BiometricPrompt.Builder(activity).setTitle(enroll?"فعال‌سازی ورود بناگر":"ورود امن به بناگر")
                .setSubtitle("اثر انگشت یا چهرهٔ امن ثبت‌شده در گوشی").setNegativeButton("استفاده از رمز",executor,(d,w)->signal.cancel());
            if(Build.VERSION.SDK_INT>=30)builder.setAllowedAuthenticators(BiometricManager.Authenticators.BIOMETRIC_STRONG);
            else if(Build.VERSION.SDK_INT>=29)builder.setConfirmationRequired(true);
            builder.build().authenticate(new BiometricPrompt.CryptoObject(sig),signal,executor,new BiometricPrompt.AuthenticationCallback(){
                private void fail(String error){
                    if(pending!=signal)return;pending=null;
                    if(enroll)try{keys().deleteEntry(alias);mark(alias,false);}catch(Exception ignored){}
                    reply(p,id,false,!enroll,error);
                }
                @Override public void onAuthenticationError(int code,CharSequence message){fail("تأیید بیومتریک انجام نشد؛ از رمز عبور استفاده کنید.");}
                @Override public void onAuthenticationSucceeded(BiometricPrompt.AuthenticationResult result){
                    if(pending!=signal)return;
                    try{
                        Signature unlocked=result.getCryptoObject().getSignature();
                        unlocked.update(challenge);byte[] proof=unlocked.sign();
                        Signature verifier=Signature.getInstance("SHA256withECDSA");verifier.initVerify(publicKey);verifier.update(challenge);
                        if(!verifier.verify(proof))throw new GeneralSecurityException("proof");
                        if(enroll)mark(alias,true);pending=null;reply(p,id,true,true,"");
                    }catch(Exception e){fail("کلید دستگاه معتبر نیست؛ با رمز وارد شوید و دوباره فعال کنید.");}
                }
            });
        }catch(Exception e){
            pending=null;
            if("bioEnroll".equals(action))try{keys().deleteEntry(alias);mark(alias,false);}catch(Exception ignored){}
            reply(p,id,false,false,"کلید بیومتریک در دسترس نیست؛ از رمز عبور استفاده کنید.");
        }
        return true;
    }
    void close(){closed=true;if(pending!=null){pending.cancel();pending=null;}}
}
