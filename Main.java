package fun.moon.bun;
import android.webkit.*;
public class Main extends android.app.Activity {
 WebView w;
 public void onCreate(android.os.Bundle b){
 super.onCreate(b);
 if(android.os.Build.VERSION.SDK_INT>=30)getWindow().setDecorFitsSystemWindows(true);
 w=new WebView(this);
 w.setBackgroundColor(0xff171432);
 w.getSettings().setJavaScriptEnabled(true);
 w.getSettings().setDomStorageEnabled(true);
 w.getSettings().setAllowFileAccess(true);
 setContentView(w);
 w.loadUrl("file:///android_asset/index.html");
 }
 public void onPause(){w.evaluateJavascript("if(window.hold)hold();if(window.musicSuspend)musicSuspend()",null);w.onPause();super.onPause();}
 public void onResume(){super.onResume();w.onResume();}
 public void onBackPressed(){w.evaluateJavascript("if(window.hold)hold();if(window.musicSuspend)musicSuspend()",null);moveTaskToBack(true);}
}
