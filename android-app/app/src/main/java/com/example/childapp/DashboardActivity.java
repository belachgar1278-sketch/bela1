package com.example.childapp;

import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.os.Handler;
import android.view.View;
import android.widget.Button;
import android.widget.CompoundButton;
import android.widget.Switch;
import android.widget.TextView;
import android.widget.Toast;
import androidx.appcompat.app.AppCompatActivity;
import androidx.appcompat.widget.Toolbar;

public class DashboardActivity extends AppCompatActivity {

    private Switch switchLocation;
    private Button btnSos, btnLogout, btnViewPhotos;
    private TextView tvLocationStatus, tvAppUsageStatus, tvPhotosStatus;
    private SharedPreferences sharedPreferences;
    private boolean sosActivated = false;
    private Handler sosHandler = new Handler();
    private Runnable sosRunnable;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_dashboard);

        sharedPreferences = getSharedPreferences("ChildAppPrefs", MODE_PRIVATE);

        initViews();
        setupToolbar();
        setupLocationSwitch();
        setupSosButton();
        setupLogoutButton();
        setupViewPhotosButton();
    }

    private void initViews() {
        switchLocation = findViewById(R.id.switch_location);
        btnSos = findViewById(R.id.btn_sos);
        btnLogout = findViewById(R.id.btn_logout);
        btnViewPhotos = findViewById(R.id.btn_view_photos);
        tvLocationStatus = findViewById(R.id.tv_location_status);
        tvAppUsageStatus = findViewById(R.id.tv_app_usage_status);
        tvPhotosStatus = findViewById(R.id.tv_photos_status);
    }

    private void setupToolbar() {
        Toolbar toolbar = findViewById(R.id.toolbar);
        setSupportActionBar(toolbar);
        if (getSupportActionBar() != null) {
            getSupportActionBar().setDisplayHomeAsUpEnabled(false);
        }
    }

    private void setupLocationSwitch() {
        switchLocation.setOnCheckedChangeListener(new CompoundButton.OnCheckedChangeListener() {
            @Override
            public void onCheckedChanged(CompoundButton buttonView, boolean isChecked) {
                if (isChecked) {
                    // Request location permissions
                    tvLocationStatus.setText("Location tracking enabled");
                    Toast.makeText(DashboardActivity.this, "Location tracking enabled", Toast.LENGTH_SHORT).show();
                } else {
                    tvLocationStatus.setText("Location tracking disabled");
                    Toast.makeText(DashboardActivity.this, "Location tracking disabled", Toast.LENGTH_SHORT).show();
                }
            }
        });
    }

    private void setupSosButton() {
        btnSos.setOnTouchListener((v, event) -> {
            switch (event.getAction()) {
                case android.view.MotionEvent.ACTION_DOWN:
                    sosActivated = false;
                    sosRunnable = new Runnable() {
                        @Override
                        public void run() {
                            sosActivated = true;
                            activateSos();
                        }
                    };
                    sosHandler.postDelayed(sosRunnable, 3000); // 3 seconds
                    break;
                case android.view.MotionEvent.ACTION_UP:
                    if (!sosActivated) {
                        sosHandler.removeCallbacks(sosRunnable);
                    }
                    break;
            }
            return true;
        });
    }

    private void activateSos() {
        runOnUiThread(() -> {
            btnSos.setText("SOS ACTIVATED!");
            Toast.makeText(this, "SOS Emergency Activated!", Toast.LENGTH_LONG).show();
            // In a real implementation, this would send an alert to the parent
        });
    }

    private void setupLogoutButton() {
        btnLogout.setOnClickListener(v -> {
            // Clear saved PIN
            SharedPreferences.Editor editor = sharedPreferences.edit();
            editor.remove("PIN");
            editor.apply();
            
            // Navigate to main activity
            Intent intent = new Intent(DashboardActivity.this, MainActivity.class);
            intent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK);
            startActivity(intent);
            finish();
        });
    }

    private void setupViewPhotosButton() {
        btnViewPhotos.setOnClickListener(v -> {
            Toast.makeText(this, "Viewing photos requires parent approval", Toast.LENGTH_SHORT).show();
            // In a real implementation, this would show approved photos
        });
    }
}