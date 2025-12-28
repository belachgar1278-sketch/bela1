package com.example.childapp.data;

import androidx.room.Entity;
import androidx.room.PrimaryKey;

@Entity(tableName = "locations")
public class LocationEntity {
    @PrimaryKey(autoGenerate = true)
    public int id;
    
    public double latitude;
    public double longitude;
    public long timestamp;
    public boolean isSynced; // Flag to check if data is uploaded to cloud

    public LocationEntity(double latitude, double longitude, long timestamp) {
        this.latitude = latitude;
        this.longitude = longitude;
        this.timestamp = timestamp;
        this.isSynced = false;
    }
}