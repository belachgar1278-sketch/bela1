package com.example.childapp.data;

import androidx.room.Entity;
import androidx.room.PrimaryKey;

@Entity(tableName = "app_usage")
public class AppUsageEntity {
    @PrimaryKey(autoGenerate = true)
    public int id;
    
    public String packageName;
    public long timestamp;
    public long duration; // How long the app was in foreground (optional for now)
    public boolean isBlocked; // Was this usage attempt blocked?
    public boolean isSynced;

    public AppUsageEntity(String packageName, long timestamp, boolean isBlocked) {
        this.packageName = packageName;
        this.timestamp = timestamp;
        this.isBlocked = isBlocked;
        this.isSynced = false;
    }
}