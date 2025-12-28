package com.example.childapp;

import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.util.Log;
import android.widget.Button;
import android.widget.EditText;
import android.widget.Toast;
import androidx.appcompat.app.AppCompatActivity;

import com.google.gson.Gson;
import com.google.gson.JsonObject;

import java.io.IOException;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

import okhttp3.MediaType;
import okhttp3.OkHttpClient;
import okhttp3.Request;
import okhttp3.RequestBody;
import okhttp3.Response;

public class PinAuthActivity extends AppCompatActivity {

    private static final String TAG = "PinAuthActivity";
    private final OkHttpClient httpClient = new OkHttpClient();
    private final Gson gson = new Gson();
    private final ExecutorService executor = Executors.newSingleThreadExecutor();

    // Replace with your Supabase Project ID and Region if different
    private static final String SUPABASE_URL = "https://ctabjehiokddrlyqwmuz.supabase.co";
    private static final String SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImN0YWJqZWhpb2tkZHJseXF3bXV6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY4NjA4ODIsImV4cCI6MjA4MjQzNjg4Mn0.pNoF3EnNKuDs3yH0naE9ywPaoz1-xPP0La2C6bAmrvY"; // Your Supabase anon key

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_pin_auth);

        EditText etPin = findViewById(R.id.et_pin);
        Button btnEnter = findViewById(R.id.btn_enter);

        btnEnter.setOnClickListener(v -> {
            String pin = etPin.getText().toString();
            if (pin.length() == 4) {
                authenticateChild(pin);
            } else {
                Toast.makeText(this, "PIN must be 4 digits", Toast.LENGTH_SHORT).show();
            }
        });
    }

    private void authenticateChild(String pin) {
        executor.execute(() -> {
            try {
                String edgeFunctionUrl = SUPABASE_URL + "/functions/v1/authenticate-child";
                MediaType JSON = MediaType.get("application/json; charset=utf-8");

                JsonObject jsonBody = new JsonObject();
                jsonBody.addProperty("pin_code", pin);

                // Corrected parameter order for RequestBody.create
                RequestBody body = RequestBody.create(JSON, jsonBody.toString());

                Request request = new Request.Builder()
                        .url(edgeFunctionUrl)
                        .post(body)
                        .addHeader("apikey", SUPABASE_ANON_KEY)
                        .addHeader("Content-Type", "application/json")
                        .build();

                Response response = httpClient.newCall(request).execute();
                
                if (response.body() != null) {
                    String responseBody = response.body().string();

                    if (response.isSuccessful()) {
                        JsonObject responseJson = gson.fromJson(responseBody, JsonObject.class);
                        String childId = responseJson.get("child_id").getAsString();
                        String parentUserId = responseJson.get("parent_user_id").getAsString();
                        String childName = responseJson.get("child_name").getAsString();

                        // Save child_id, parent_user_id, and child_name to SharedPreferences
                        SharedPreferences prefs = getSharedPreferences("ChildAppPrefs", MODE_PRIVATE);
                        SharedPreferences.Editor editor = prefs.edit();
                        editor.putString("child_id", childId);
                        editor.putString("parent_user_id", parentUserId);
                        editor.putString("child_name", childName);
                        editor.apply();

                        runOnUiThread(() -> {
                            Toast.makeText(PinAuthActivity.this, "Authentication successful!", Toast.LENGTH_SHORT).show();
                            Intent intent = new Intent(PinAuthActivity.this, DashboardActivity.class);
                            startActivity(intent);
                            finish();
                        });
                    } else {
                        JsonObject errorJson = gson.fromJson(responseBody, JsonObject.class);
                        String errorMessage = errorJson.has("error") ? errorJson.get("error").getAsString() : "Authentication failed.";
                        Log.e(TAG, "Authentication failed: " + response.code() + " - " + errorMessage);
                        runOnUiThread(() -> Toast.makeText(PinAuthActivity.this, errorMessage, Toast.LENGTH_SHORT).show());
                    }
                } else {
                    Log.e(TAG, "Response body is null");
                    runOnUiThread(() -> Toast.makeText(PinAuthActivity.this, "Server error: No response.", Toast.LENGTH_SHORT).show());
                }
            } catch (IOException e) {
                Log.e(TAG, "Network error during authentication", e);
                runOnUiThread(() -> Toast.makeText(PinAuthActivity.this, "Network error. Please try again.", Toast.LENGTH_SHORT).show());
            } catch (Exception e) {
                Log.e(TAG, "Unexpected error during authentication", e);
                runOnUiThread(() -> Toast.makeText(PinAuthActivity.this, "An unexpected error occurred.", Toast.LENGTH_SHORT).show());
            }
        });
    }
}