package com.example.finalproject;

import android.app.Application;
import android.content.Context;

import com.example.finalproject.util.LocaleHelper;

public class App extends Application {

    @Override
    protected void attachBaseContext(Context base) {
        super.attachBaseContext(LocaleHelper.wrap(base));
    }
}
