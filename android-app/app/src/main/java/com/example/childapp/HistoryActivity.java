package com.example.childapp;

import android.content.SharedPreferences;
import android.os.Bundle;
import android.util.Log;
import androidx.appcompat.app.AppCompatActivity;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;
import com.example.childapp.data.AppDatabase;
import com.google.android.material.tabs.TabLayout;
import java.util.concurrent.Executors;

public class HistoryActivity extends AppCompatActivity {

    private RecyclerView recyclerView;
    private HistoryAdapter adapter;
    private AppDatabase database;
    private String childId;
    private static final String TAG = "HistoryActivity";

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_history);

        SharedPreferences prefs = getSharedPreferences("ChildAppPrefs", MODE_PRIVATE);
        childId = prefs.getString("child_id", null);

        if (childId == null) {
            Log.e(TAG, "Child ID not found in SharedPreferences.");
            // Handle case where childId is not available, e.g., redirect to PinAuthActivity
            finish();
            return;
        }

        database = AppDatabase.getDatabase(this);
        recyclerView = findViewById(R.id.recycler_view);
        recyclerView.setLayoutManager(new LinearLayoutManager(this));
        adapter = new HistoryAdapter();
        recyclerView.setAdapter(adapter);

        TabLayout tabLayout = findViewById(R.id.tab_layout);
        tabLayout.addTab(tabLayout.newTab().setText("App Usage"));
        tabLayout.addTab(tabLayout.newTab().setText("Locations"));

        tabLayout.addOnTabSelectedListener(new TabLayout.OnTabSelectedListener() {
            @Override
            public void onTabSelected(TabLayout.Tab tab) {
                loadData(tab.getPosition());
            }

            @Override
            public void onTabUnselected(TabLayout.Tab tab) {}

            @Override
            public void onTabReselected(TabLayout.Tab tab) {}
        });

        // Load initial data (App Usage)
        loadData(0);
    }

    private void loadData(int tabIndex) {
        Executors.newSingleThreadExecutor().execute(() -> {
            if (tabIndex == 0) {
                runOnUiThread(() -> adapter.setItems(new java.util.ArrayList<>())); // Clear before load
                java.util.List<com.example.childapp.data.AppUsageEntity> data = database.appDao().getAllAppUsages(childId);
                runOnUiThread(() -> adapter.setItems(data));
            } else {
                runOnUiThread(() -> adapter.setItems(new java.util.ArrayList<>())); // Clear before load
                java.util.List<com.example.childapp.data.LocationEntity> data = database.appDao().getAllLocations(childId);
                runOnUiThread(() -> adapter.setItems(data));
            }
        });
    }
}