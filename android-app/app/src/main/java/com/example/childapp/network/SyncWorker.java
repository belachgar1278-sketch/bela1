package com.example.childapp.network;

import android.content.Context;
import android.util.Log;
import androidx.annotation.NonNull;
import androidx.work.Worker;
import androidx.work.WorkerParameters;
import com.example.childapp.data.AppDao;
import com.example.childapp.data.AppDatabase;
import com.example.childapp.data.AppUsageEntity;
import com.example.childapp.data.LocationEntity;
import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import retrofit2.Response;

public class SyncWorker extends Worker {
    private static final String TAG = "SyncWorker";
    
    // Updated credentials
    private static final String SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImN0YWJqZWhpb2tkZHJseXF3bXV6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY4NjA4ODIsImV4cCI6MjA4MjQzNjg4Mn0.pNoF3EnNKuDs3yH0naE9ywPaoz1-xPP0La2C6bAmrvY";
    
    public SyncWorker(@NonNull Context context, @NonNull WorkerParameters workerParams) {
        super(context, workerParams);
    }

    @NonNull
    @Override
    public Result doWork() {
        Log.d(TAG, "Starting background sync...");
        AppDatabase db = AppDatabase.getDatabase(getApplicationContext());
        AppDao dao = db.appDao();
        SupabaseApi api = RetrofitClient.getRetrofitInstance().create(SupabaseApi.class);

        boolean locationSuccess = syncLocations(dao, api);
        boolean appUsageSuccess = syncAppUsages(dao, api);

        if (locationSuccess && appUsageSuccess) {
            return Result.success();
        } else {
            return Result.retry();
        }
    }

    private boolean syncLocations(AppDao dao, SupabaseApi api) {
        List<LocationEntity> unsyncedLocations = dao.getUnsyncedLocations();
        if (unsyncedLocations.isEmpty()) return true;

        try {
            Response<Void> response = api.uploadLocations(
                SUPABASE_KEY, 
                "Bearer " + SUPABASE_KEY,
                "resolution=merge-duplicates",
                unsyncedLocations
            ).execute();

            if (response.isSuccessful()) {
                List<Integer> ids = new ArrayList<>();
                for (LocationEntity loc : unsyncedLocations) ids.add(loc.id);
                dao.markLocationsAsSynced(ids);
                Log.d(TAG, "Synced " + ids.size() + " locations");
                return true;
            } else {
                Log.e(TAG, "Failed to sync locations: " + response.code());
                return false;
            }
        } catch (IOException e) {
            Log.e(TAG, "Error syncing locations", e);
            return false;
        }
    }

    private boolean syncAppUsages(AppDao dao, SupabaseApi api) {
        List<AppUsageEntity> unsyncedApps = dao.getUnsyncedAppUsages();
        if (unsyncedApps.isEmpty()) return true;

        try {
            Response<Void> response = api.uploadAppUsages(
                SUPABASE_KEY,
                "Bearer " + SUPABASE_KEY,
                "resolution=merge-duplicates",
                unsyncedApps
            ).execute();

            if (response.isSuccessful()) {
                List<Integer> ids = new ArrayList<>();
                for (AppUsageEntity app : unsyncedApps) ids.add(app.id);
                dao.markAppUsagesAsSynced(ids);
                Log.d(TAG, "Synced " + ids.size() + " app usage records");
                return true;
            } else {
                Log.e(TAG, "Failed to sync app usage: " + response.code());
                return false;
            }
        } catch (IOException e) {
            Log.e(TAG, "Error syncing app usage", e);
            return false;
        }
    }
}