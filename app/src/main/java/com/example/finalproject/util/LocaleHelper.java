package com.example.finalproject.util;

import android.content.Context;
import android.content.SharedPreferences;
import android.content.res.Configuration;
import android.os.Build;

import java.util.Locale;

public final class LocaleHelper {

    private static final String PREFS = "Mercedes";
    private static final String PREF_LANG = "lang";

    private LocaleHelper() {}

    /** Return the persisted language code ("vi" or "en"), defaulting to "vi". */
    public static String getPersistedLang(Context context) {
        SharedPreferences prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        return prefs.getString(PREF_LANG, "vi");
    }

    /** Persist the chosen language. */
    public static void setLang(Context context, String langCode) {
        context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
               .edit().putString(PREF_LANG, langCode).apply();
    }

    /**
     * Wrap the given context so its resources use the persisted locale.
     * Call from Activity.attachBaseContext().
     */
    public static Context wrap(Context context) {
        String lang = getPersistedLang(context);
        Locale locale = "en".equals(lang) ? Locale.ENGLISH : new Locale("vi");
        Locale.setDefault(locale);

        Configuration config = new Configuration(context.getResources().getConfiguration());
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
            config.setLocale(locale);
            return context.createConfigurationContext(config);
        } else {
            config.locale = locale;
            context.getResources().updateConfiguration(config,
                    context.getResources().getDisplayMetrics());
            return context;
        }
    }
}
