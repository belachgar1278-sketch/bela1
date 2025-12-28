package com.example.childapp;

import android.Manifest;
import android.app.AppOpsManager;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.Settings;
import android.widget.Button;
import android.widget.TextView;
import android.widget.Toast;
import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.content.ContextCompat;
import androidx.work.Constraints;
import androidx.work.NetworkType;
import androidx.work.PeriodicWorkRequest;
import androidx.work.WorkManager;
import com.example.childapp.network.SyncWorker;
import java.util.concurrent.TimeUnit;

public class DashboardActivity extends AppCompatActivity {

    private ActivityResultLauncher<String[]> locationPermissionLauncher;
    private String childId;
    private String parentUserId;
    private String childName;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_dashboard);

        TextView tvStatus = findViewById(R.id.tv_status);
        tvStatus.setText("Checking permissions...");
        
        Button btnHistory = findViewById(R.id.btn_view_history);
        btnHistory.setOnClickListener(v -> {
            startActivity(new Intent(this, HistoryActivity.class));
        });

        // Retrieve child_id and parent_user_id from SharedPreferences
        SharedPreferences prefs = getSharedPreferences("ChildAppPrefs", MODE_PRIVATE);
        childId = prefs.getString("child_id", null);
        parentUserId = prefs.getString("parent_user_id", null);
        childName = prefs.getString("child_name", "Child");

        if (childId == null || parentUserId == null) {
            Toast.makeText(this, "Child not authenticated. Please re-enter PIN.", Toast.LENGTH_LONG).show();
            Intent intent = new Intent(this, PinAuthActivity.class);
            startActivity(intent);
            finish();
            return;
        }
        
        TextView tvChildName = findViewById(R.id.tv_child_name);
        if (tvChildName != null) {
            tvChildName.setText(childName + "'s Dashboard");
        }

        // Setup Permission Launcher
        locationPermissionLauncher = registerForActivityResult(
                new ActivityResultContracts.RequestMultiplePermissions(),
                result -> {
                    Boolean fineLocationGranted = result.getOrDefault(Manifest.permission.ACCESS_FINE_LOCATION, false);
                    Boolean coarseLocationGranted = result.getOrDefault(Manifest.permission.ACCESS_COARSE_LOCATION, false);
                    if (fineLocationGranted != null && fineLocationGranted) {
                        checkOverlayPermission();
                    } else if (coarseLocationGranted != null && coarseLocationGranted) {
                         checkOverlayPermission();
                    } else {
                        Toast.makeText(this, "Location permission needed for tracking", Toast.LENGTH_LONG).show();
                    }
                }
        );

        checkPermissionsAndStart();
    }

    private void checkPermissionsAndStart() {
        if (!hasUsageStatsPermission()) {
            Toast.makeText(this, "Please grant usage access", Toast.LENGTH_LONG).show();
            startActivity(new Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS));
            return; // Return to allow user to grant permission
        }

        if (ContextCompat.checkSelfPermission(this, Manifest.permission.ACCESS_FINE_LOCATION) != PackageManager.PERMISSION_GRANTED) {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                 locationPermissionLauncher.launch(new String[]{
                        Manifest.permission.ACCESS_FINE_LOCATION,
                        Manifest.permission.ACCESS_COARSE_LOCATION,
                        Manifest.permission.POST_NOTIFICATIONS
                });
            } else {
                 locationPermissionLauncher.launch(new String[]{
                        Manifest.permission.ACCESS_FINE_LOCATION,
                        Manifest.permission.ACCESS_COARSE_LOCATION
                });
            }
        } else {
            checkOverlayPermission();
        }
    }

    private void checkOverlayPermission() {
        if (!Settings.canDrawOverlays(this)) {
            Toast.makeText(this, "Please grant 'Display over other apps' permission", Toast.LENGTH_LONG).show();
            Intent intent = new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
                    Uri.parse("package:" + getPackageName()));
            startActivity(intent);
        } else {
            startServices();
            scheduleSync(); // Start cloud sync
        }
    }

    private void startServices() {
        Intent locationIntent = new Intent(this, LocationService.class);
        locationIntent.putExtra("child_id", childId);
        locationIntent.putExtra("parent_user_id", parentUserId);

        Intent usageIntent = new Intent(this, AppUsageService.class);
        usageIntent.putExtra("child_id", childId);
        usageIntent.putExtra("parent_user_id", parentUserId);

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            startForegroundService(locationIntent);
            startForegroundService(usageIntent);
        } else {
            startService(locationIntent);
            startService(usageIntent);
        }
        
        TextView tvStatus = findViewById(R.id.tv_status);
        tvStatus.setText("Monitoring Active\nServices running in background");
    }
    
    private void scheduleSync() {
        Constraints constraints = new Constraints.Builder()
                .setRequiredNetworkType(NetworkType.CONNECTED) // Only sync when connected to internet
                .build();

        PeriodicWorkRequest syncRequest =
                new PeriodicWorkRequest.Builder(SyncWorker.class, 15, TimeUnit.MINUTES)
                        .setConstraints(constraints)
                        .build();

        WorkManager.getInstance(this).enqueue(syncRequest);
    }

    @Override
    protected void onResume() {
        super.onResume();
        // Re-check permissions when returning to the app
        if (hasUsageStatsPermission() && 
            ContextCompat.checkSelfPermission(this, Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED &&
            Settings.canDrawOverlays(this)) {
            startServices();
            scheduleSync();
        }
    }

    private boolean hasUsageStatsPermission() {
        AppOpsManager appOps = (AppOpsManager) getSystemService(Context.APP_OPS_SERVICE);
        int mode = appOps.checkOpNoThrow(AppOpsManager.OPSTR_GET_USAGE_STATS, 
                android.os.Process.myUid(), getPackageName());
        return mode == AppOpsManager.MODE_ALLOWED;
    }
}