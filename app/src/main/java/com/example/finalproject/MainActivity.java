package com.example.finalproject;

import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Bundle;

import com.google.android.material.bottomnavigation.BottomNavigationView;

import androidx.appcompat.app.AppCompatActivity;
import androidx.navigation.NavController;
import androidx.navigation.Navigation;
import androidx.navigation.ui.NavigationUI;

import com.example.finalproject.databinding.ActivityMainBinding;
import com.example.finalproject.network.RetrofitClient;
import com.example.finalproject.util.JwtTokenUtils;

public class MainActivity extends BaseActivity {

    private ActivityMainBinding binding;
    private static final String PREFS = "Mercedes";

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        // Guard: if no token stored, redirect to login
        SharedPreferences prefs = getSharedPreferences(PREFS, MODE_PRIVATE);
        String token = prefs.getString("token", null);
        if (token == null || JwtTokenUtils.isExpired(token)) {
            if (token != null) {
                prefs.edit().clear().apply();
            }
            startActivity(new Intent(this, LoginActivity.class));
            finish();
            return;
        }

        RetrofitClient.init(token);

        binding = ActivityMainBinding.inflate(getLayoutInflater());
        setContentView(binding.getRoot());

        // Apply role-based nav restrictions
        String role = JwtTokenUtils.getRole(token);
        BottomNavigationView navView = binding.navView;
        if ("staff".equals(role)) {
            // Staff cannot see the dashboard/stats tab
            navView.getMenu().findItem(R.id.navigation_dashboard).setVisible(false);
        }

        NavController navController = Navigation.findNavController(this,
                R.id.nav_host_fragment_activity_main);
        NavigationUI.setupWithNavController(binding.navView, navController);
    }

    /** Call from any fragment to log the user out. */
    public void logout() {
        getSharedPreferences(PREFS, MODE_PRIVATE).edit().clear().apply();
        RetrofitClient.init(null);
        Intent intent = new Intent(this, LoginActivity.class);
        intent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK);
        startActivity(intent);
        finish();
    }
}
