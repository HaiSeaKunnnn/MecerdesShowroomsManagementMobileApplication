package com.example.finalproject;

import android.content.Context;

import androidx.appcompat.app.AppCompatActivity;

import com.example.finalproject.util.LocaleHelper;

/**
 * All Activities should extend this so locale is applied consistently.
 */
public abstract class BaseActivity extends AppCompatActivity {

    @Override
    protected void attachBaseContext(Context newBase) {
        super.attachBaseContext(LocaleHelper.wrap(newBase));
    }
}
