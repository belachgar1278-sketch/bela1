package com.example.childapp;

import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.text.Editable;
import android.text.TextWatcher;
import android.widget.Button;
import android.widget.EditText;
import android.widget.TextView;
import android.widget.Toast;
import androidx.appcompat.app.AppCompatActivity;
import java.util.concurrent.CompletableFuture;

public class PinAuthActivity extends AppCompatActivity {

    private EditText[] pinDigits = new EditText[4];
    private Button btnLogin;
    private TextView tvError;
    private SharedPreferences sharedPreferences;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_pin_auth);

        sharedPreferences = getSharedPreferences("ChildAppPrefs", MODE_PRIVATE);

        initViews();
        setupPinInput();
        setupLoginButton();
    }

    private void initViews() {
        pinDigits[0] = findViewById(R.id.pin_digit_1);
        pinDigits[1] = findViewById(R.id.pin_digit_2);
        pinDigits[2] = findViewById(R.id.pin_digit_3);
        pinDigits[3] = findViewById(R.id.pin_digit_4);
        btnLogin = findViewById(R.id.btn_login);
        tvError = findViewById(R.id.tv_error);
    }

    private void setupPinInput() {
        // Auto advance to next field
        for (int i = 0; i < pinDigits.length - 1; i++) {
            final int index = i;
            pinDigits[i].addTextChangedListener(new TextWatcher() {
                @Override
                public void beforeTextChanged(CharSequence s, int start, int count, int after) {}

                @Override
                public void onTextChanged(CharSequence s, int start, int before, int count) {
                    if (s.length() == 1) {
                        pinDigits[index + 1].requestFocus();
                    }
                }

                @Override
                public void afterTextChanged(Editable s) {}
            });
        }

        // Move to previous field on backspace
        for (int i = 1; i < pinDigits.length; i++) {
            final int index = i;
            pinDigits[i].setOnKeyListener((v, keyCode, event) -> {
                if (keyCode == 67 && pinDigits[index].getText().length() == 0) { // Backspace key
                    pinDigits[index - 1].requestFocus();
                    return true;
                }
                return false;
            });
        }
    }

    private void setupLoginButton() {
        btnLogin.setOnClickListener(v -> {
            String pin = getEnteredPin();
            if (pin.length() != 4) {
                showError("Please enter a 4-digit PIN");
                return;
            }

            authenticatePin(pin);
        });
    }

    private String getEnteredPin() {
        StringBuilder pin = new StringBuilder();
        for (EditText digit : pinDigits) {
            pin.append(digit.getText().toString());
        }
        return pin.toString();
    }

    private void authenticatePin(String pin) {
        // Show loading state
        btnLogin.setText("Authenticating...");
        btnLogin.setEnabled(false);

        // In a real implementation, this would call your Supabase edge function
        // For now, we'll simulate authentication
        CompletableFuture.supplyAsync(() -> {
            // Simulate network delay
            try {
                Thread.sleep(1500);
            } catch (InterruptedException e) {
                e.printStackTrace();
            }
            
            // For demo purposes, accept any 4-digit PIN
            // In a real app, you would validate against your backend
            return pin.matches("\\d{4}");
        }).thenAccept(valid -> {
            runOnUiThread(() -> {
                btnLogin.setText("Login");
                btnLogin.setEnabled(true);
                
                if (valid) {
                    // Save PIN and navigate to dashboard
                    SharedPreferences.Editor editor = sharedPreferences.edit();
                    editor.putString("PIN", pin);
                    editor.apply();
                    
                    Intent intent = new Intent(PinAuthActivity.this, DashboardActivity.class);
                    intent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK);
                    startActivity(intent);
                    finish();
                } else {
                    showError("Invalid PIN. Please try again.");
                    clearPin();
                }
            });
        });
    }

    private void showError(String message) {
        tvError.setText(message);
        tvError.setVisibility(TextView.VISIBLE);
    }

    private void clearPin() {
        for (EditText digit : pinDigits) {
            digit.setText("");
        }
        pinDigits[0].requestFocus();
    }
}