package com.example.childapp;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.Service;
import android.app.usage.UsageStats;
import android.app.usage.UsageStatsManager;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.util.Log;
import androidx.core.app.NotificationCompat;
import com.example.childapp.data.AppDatabase;
import com.example.childapp.data.AppUsageEntity;
import java.util.Arrays;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.SortedMap;
import java.util.TreeMap;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public class AppUsageService extends Service {
    private static final String TAG = "AppUsageService";
    private static final String CHANNEL_ID = "AppUsageServiceChannel";
    private static final int NOTIFICATION_ID = 2;
    private final Handler handler = new Handler();
    private static final long CHECK_INTERVAL = 1000; // Check every 1 second
    private AppDatabase database;
    private final ExecutorService executor = Executors.newSingleThreadExecutor();
    private String lastLoggedPackage = "";
    private String childId; // Added childId
    
    // List of blocked packages
    private static final Set<String> BLOCKED_PACKAGES = new HashSet<>(Arrays.asList(
            "com.android.settings",
            "com.android.chrome",
            "com.google.android.youtube"
    ));

    @Override
    public void onCreate() {
        super.onCreate();
        createNotificationChannel();
        database = AppDatabase.getDatabase(getApplicationContext());
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        Log.d(TAG, "App Usage Service Started");

        if (intent != null) {
            childId = intent.getStringExtra("child_id");
        }

        Notification notification = new NotificationCompat.Builder(this, CHANNEL_ID)
                .setContentTitle("ChildApp Usage Monitoring")
                .setContentText("Monitoring app usage in background...")
                .setSmallIcon(R.drawable.ic_launcher)
                .build();

        startForeground(NOTIFICATION_ID, notification);

        startMonitoring();

        return START_STICKY;
    }

    private void startMonitoring() {
        handler.postDelayed(new Runnable() {
            @Override
            public void run() {
                checkAppUsage();
                handler.postDelayed(this, CHECK_INTERVAL);
            }
        }, CHECK_INTERVAL);
    }

    private void checkAppUsage() {
        UsageStatsManager usm = (UsageStatsManager) getSystemService(Context.USAGE_STATS_SERVICE);
        long time = System.currentTimeMillis();
        List<UsageStats> appList = usm.queryUsageStats(UsageStatsManager.INTERVAL_DAILY, time - 1000 * 1000, time);
        
        if (appList != null && !appList.isEmpty()) {
            SortedMap<Long, UsageStats> mySortedMap = new TreeMap<>();
            for (UsageStats usageStats : appList) {
                mySortedMap.put(usageStats.getLastTimeUsed(), usageStats);
            }
            if (!mySortedMap.isEmpty()) {
                UsageStats currentApp = mySortedMap.get(mySortedMap.lastKey());
                String packageName = currentApp.getPackageName();
                
                boolean isBlocked = BLOCKED_PACKAGES.contains(packageName);
                
                if (isBlocked) {
                    Log.d(TAG, "Blocked app detected: " + packageName);
                    showBlockedScreen();
                }
                
                // Only log if it's a new app or if it's blocked (to record attempts)
                if (!packageName.equals(lastLoggedPackage) || isBlocked) {
                    lastLoggedPackage = packageName;
                    saveUsageToDb(packageName, isBlocked);
                }
            }
        }
    }
    
    private void saveUsageToDb(String packageName, boolean isBlocked) {
        if (childId == null) {
            Log.e(TAG, "Child ID is null, cannot save app usage.");
            return;
        }
        executor.execute(() -> {
            AppUsageEntity entity = new AppUsageEntity(
                childId, // Pass childId
                packageName,
                System.currentTimeMillis(),
                isBlocked
            );
            database.appDao().insertAppUsage(entity);
            Log.d(TAG, "App usage saved: " + packageName + " for child: " + childId);
        });
    }
    
    private void showBlockedScreen() {
        Intent intent = new Intent(this, BlockedActivity.class);
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        intent.addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP);
        intent.addFlags(Intent.FLAG_ACTIVITY_NO_ANIMATION); 
        startActivity(intent);
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    @Override
    public void onDestroy() {
        super.onDestroy();
        handler.removeCallbacksAndMessages(null);
        executor.shutdown();
    }

    private void createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel serviceChannel = new NotificationChannel(
                    CHANNEL_ID,
                    "App Usage Service Channel",
                    NotificationManager.IMPORTANCE_DEFAULT
            );
            NotificationManager manager = getSystemService(NotificationManager.class);
            if (manager != null) {
                manager.createNotificationChannel(serviceChannel);
            }
        }
    }
}