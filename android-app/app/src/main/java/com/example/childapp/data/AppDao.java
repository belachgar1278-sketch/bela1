package com.example.childapp.data;

import androidx.room.Dao;
import androidx.room.Insert;
import androidx.room.Query;
import java.util.List;

@Dao
public interface AppDao {
    @Insert
    void insertLocation(LocationEntity location);

    @Insert
    void insertAppUsage(AppUsageEntity appUsage);

    @Query("SELECT * FROM locations WHERE isSynced = 0")
    List<LocationEntity> getUnsyncedLocations();

    @Query("SELECT * FROM app_usage WHERE isSynced = 0")
    List<AppUsageEntity> getUnsyncedAppUsages();
    
    // For History Screen
    @Query("SELECT * FROM locations ORDER BY timestamp DESC LIMIT 50")
    List<LocationEntity> getAllLocations();

    @Query("SELECT * FROM app_usage ORDER BY timestamp DESC LIMIT 50")
    List<AppUsageEntity> getAllAppUsages();
    
    @Query("UPDATE locations SET isSynced = 1 WHERE id IN (:ids)")
    void markLocationsAsSynced(List<Integer> ids);

    @Query("UPDATE app_usage SET isSynced = 1 WHERE id IN (:ids)")
    void markAppUsagesAsSynced(List<Integer> ids);
}