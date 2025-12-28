package com.example.childapp.network;

import com.example.childapp.data.AppUsageEntity;
import com.example.childapp.data.LocationEntity;
import java.util.List;
import retrofit2.Call;
import retrofit2.http.Body;
import retrofit2.http.Header;
import retrofit2.http.POST;

public interface SupabaseApi {
    @POST("rest/v1/locations")
    Call<Void> uploadLocations(
        @Header("apikey") String apiKey,
        @Header("Authorization") String authHeader,
        @Header("Prefer") String prefer,
        @Body List<LocationEntity> locations
    );

    @POST("rest/v1/screen_time_logs") // Changed table name to screen_time_logs
    Call<Void> uploadAppUsages(
        @Header("apikey") String apiKey,
        @Header("Authorization") String authHeader,
        @Header("Prefer") String prefer,
        @Body List<AppUsageEntity> appUsages
    );
}