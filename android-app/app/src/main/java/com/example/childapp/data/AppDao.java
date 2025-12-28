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

    @Query("SELECT * FROM locations WHERE isSynced = 0 AND childId = :childId")
    List<LocationEntity> getUnsyncedLocations(String childId);

    @Query("SELECT * FROM app_usage WHERE isSynced = 0 AND childId = :childId")
    List<AppUsageEntity> getUnsyncedAppUsages(String childId);
    
    // For History Screen
    @Query("SELECT * FROM locations WHERE childId = :childId ORDER BY timestamp DESC LIMIT 50")
    List<LocationEntity> getAllLocations(String childId);

    @Query("SELECT * FROM app_usage WHERE childId = :childId ORDER BY timestamp DESC LIMIT 50")
    List<AppUsageEntity> getAllAppUsages(String childId);
    
    @Query("UPDATE locations SET isSynced = 1 WHERE id IN (:ids)")
    void markLocationsAsSynced(List<Integer> ids);

    @Query("UPDATE app_usage SET isSynced = 1 WHERE id IN (:ids)")
    void markAppUsagesAsSynced(List<Integer> ids);
}