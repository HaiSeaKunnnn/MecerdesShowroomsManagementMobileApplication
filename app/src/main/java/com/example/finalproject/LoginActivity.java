package com.example.finalproject;

import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.widget.Toast;

import com.example.finalproject.model.LoginResponse;
import com.example.finalproject.network.RetrofitClient;
import com.example.finalproject.util.JwtTokenUtils;
import com.example.finalproject.util.LocaleHelper;
import com.google.android.material.button.MaterialButton;
import com.google.android.material.textfield.TextInputEditText;

import java.util.HashMap;
import java.util.Map;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class LoginActivity extends BaseActivity {

    private TextInputEditText usernameInput;
    private TextInputEditText passwordInput;
    private MaterialButton loginBtn;

    private static final String PREFS = "Mercedes";

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        // If already logged in, show a short splash then go to main
        SharedPreferences prefs = getSharedPreferences(PREFS, MODE_PRIVATE);
        String savedToken = prefs.getString("token", null);
        if (savedToken != null && !JwtTokenUtils.isExpired(savedToken)) {
            // show a simple splash for ~2s then proceed
            setContentView(R.layout.activity_splash);
            // initialize retrofit with token early
            RetrofitClient.init(savedToken);
            new android.os.Handler(android.os.Looper.getMainLooper()).postDelayed(() -> goToMain(savedToken), 2000);
            return;
        } else if (savedToken != null) {
            prefs.edit().clear().apply();
        }

        setContentView(R.layout.activity_login);
        if (getSupportActionBar() != null) getSupportActionBar().hide();

        usernameInput = findViewById(R.id.email_input);
        passwordInput = findViewById(R.id.password_input);
        loginBtn     = findViewById(R.id.login_btn);

        // Language toggle — persist choice and recreate so attachBaseContext re-fires
        android.widget.TextView btnEn = findViewById(R.id.btn_lang_en);
        android.widget.TextView btnVi = findViewById(R.id.btn_lang_vi);

        // Highlight the active language button
        String currentLang = LocaleHelper.getPersistedLang(this);
        highlightLangButtons(btnEn, btnVi, currentLang);

        btnEn.setOnClickListener(v -> {
            LocaleHelper.setLang(this, "en");
            recreate();
        });
        btnVi.setOnClickListener(v -> {
            LocaleHelper.setLang(this, "vi");
            recreate();
        });

        loginBtn.setOnClickListener(v -> attemptLogin());
    }

    private void highlightLangButtons(android.widget.TextView btnEn, android.widget.TextView btnVi, String lang) {
        if ("en".equals(lang)) {
            btnEn.setBackgroundResource(R.drawable.bg_lang_btn_active);
            btnEn.setTextColor(android.graphics.Color.WHITE);
            btnVi.setBackgroundColor(android.graphics.Color.TRANSPARENT);
            btnVi.setTextColor(0xFFAAAAAA);
        } else {
            btnVi.setBackgroundResource(R.drawable.bg_lang_btn_active);
            btnVi.setTextColor(android.graphics.Color.WHITE);
            btnEn.setBackgroundColor(android.graphics.Color.TRANSPARENT);
            btnEn.setTextColor(0xFFAAAAAA);
        }
    }

    private void attemptLogin() {
        String username = usernameInput.getText() != null
                ? usernameInput.getText().toString().trim() : "";
        String password = passwordInput.getText() != null
                ? passwordInput.getText().toString().trim() : "";

        if (username.isEmpty() || password.isEmpty()) {
            Toast.makeText(this, getString(R.string.error_fill_credentials), Toast.LENGTH_SHORT).show();
            return;
        }

        loginBtn.setEnabled(false);
        loginBtn.setText(getString(R.string.logging_in));

        Map<String, String> body = new HashMap<>();
        body.put("username", username);
        body.put("password", password);

        RetrofitClient.init(null);
        RetrofitClient.getApiService().login(body).enqueue(new Callback<LoginResponse>() {
            @Override
            public void onResponse(Call<LoginResponse> call, Response<LoginResponse> response) {
                loginBtn.setEnabled(true);
                loginBtn.setText(getString(R.string.dang_nhap));

                if (response.isSuccessful() && response.body() != null && response.body().success) {
                    LoginResponse resp = response.body();
                    SharedPreferences.Editor editor = getSharedPreferences(PREFS, MODE_PRIVATE).edit();
                    editor.putString("token", resp.token);
                    if (resp.user != null) {
                        editor.putString("user_full_name", resp.user.fullName);
                        editor.putString("user_username", resp.user.username);
                        editor.putString("user_role", resp.user.role);
                        editor.putString("user_email", resp.user.email);
                    }
                    editor.apply();
                    goToMain(resp.token);
                } else {
                    String msg = (response.body() != null && response.body().message != null)
                            ? response.body().message
                            : getString(R.string.error_invalid_credentials);
                    Toast.makeText(LoginActivity.this, msg, Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onFailure(Call<LoginResponse> call, Throwable t) {
                loginBtn.setEnabled(true);
                loginBtn.setText(getString(R.string.dang_nhap));
                Toast.makeText(LoginActivity.this,
                        getString(R.string.error_connection) + ": " + t.getMessage(),
                        Toast.LENGTH_LONG).show();
            }
        });
    }

    private void goToMain(String token) {
        RetrofitClient.init(token);
        Intent intent = new Intent(this, MainActivity.class);
        intent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK);
        startActivity(intent);
        finish();
    }
}
