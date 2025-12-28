package com.example.childapp.network;

import android.content.Context;
import android.content.SharedPreferences;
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
    
    // Use the Supabase anon key for client-side operations
    private static final String SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImN0YWJqZWhpb2tkZHJseXF3bXV6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY4NjA4ODIsImV4cCI6MjA4MjQzNjg4Mn0.pNoF3EnNKuDs3yH0naE9ywPaoz1-xPP0La2C6bAmrvY";
    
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

        SharedPreferences prefs = getApplicationContext().getSharedPreferences("ChildAppPrefs", Context.MODE_PRIVATE);
        String childId = prefs.getString("child_id", null);
        String parentUserId = prefs.getString("parent_user_id", null);

        if (childId == null || parentUserId == null) {
            Log.e(TAG, "Child ID or Parent User ID not found in SharedPreferences. Cannot sync.");
            return Result.failure(); // Or retry if it's a temporary issue
        }

        // Supabase RLS requires the user's JWT for authentication.
        // For the child app, we're using the anon key and relying on RLS policies
        // that check the child_id against the authenticated parent's user_id.
        // However, the API expects an Authorization header. Since the child app
        // doesn't have a user session, we'll use the anon key as a bearer token
        // for now, and rely on the RLS policies to enforce security based on child_id.
        // In a more robust setup, the child app might get a temporary JWT from the parent.
        String authHeader = "Bearer " + SUPABASE_ANON_KEY; 

        boolean locationSuccess = syncLocations(dao, api, childId, authHeader);
        boolean appUsageSuccess = syncAppUsages(dao, api, childId, authHeader);

        if (locationSuccess && appUsageSuccess) {
            return Result.success();
        } else {
            return Result.retry();
        }
    }

    private boolean syncLocations(AppDao dao, SupabaseApi api, String childId, String authHeader) {
        List<LocationEntity> unsyncedLocations = dao.getUnsyncedLocations(childId);
        if (unsyncedLocations.isEmpty()) return true;

        try {
            Response<Void> response = api.uploadLocations(
                SUPABASE_ANON_KEY, 
                authHeader,
                "resolution=merge-duplicates",
                unsyncedLocations
            ).execute();

            if (response.isSuccessful()) {
                List<Integer> ids = new ArrayList<>();
                for (LocationEntity loc : unsyncedLocations) ids.add(loc.id);
                dao.markLocationsAsSynced(ids);
                Log.d(TAG, "Synced " + ids.size() + " locations for child: " + childId);
                return true;
            } else {
                Log.e(TAG, "Failed to sync locations: " + response.code() + " - " + response.errorBody().string());
                return false;
            }
        } catch (IOException e) {
            Log.e(TAG, "Error syncing locations", e);
            return false;
        }
    }

    private boolean syncAppUsages(AppDao dao, SupabaseApi api, String childId, String authHeader) {
        List<AppUsageEntity> unsyncedApps = dao.getUnsyncedAppUsages(childId);
        if (unsyncedApps.isEmpty()) return true;

        try {
            Response<Void> response = api.uploadAppUsages(
                SUPABASE_ANON_KEY,
                authHeader,
                "resolution=merge-duplicates",
                unsyncedApps
            ).execute();

            if (response.isSuccessful()) {
                List<Integer> ids = new ArrayList<>();
                for (AppUsageEntity app : unsyncedApps) ids.add(app.id);
                dao.markAppUsagesAsSynced(ids);
                Log.d(TAG, "Synced " + ids.size() + " app usage records for child: " + childId);
                return true;
            } else {
                Log.e(TAG, "Failed to sync app usage: " + response.code() + " - " + response.errorBody().string());
                return false;
            }
        } catch (IOException e) {
            Log.e(TAG, "Error syncing app usage", e);
            return false;
        }
    }
}