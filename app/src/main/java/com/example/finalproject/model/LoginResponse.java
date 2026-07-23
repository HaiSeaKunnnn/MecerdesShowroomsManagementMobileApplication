package com.example.finalproject.model;

import com.google.gson.annotations.SerializedName;

public class LoginResponse {
    @SerializedName("success") public boolean success;
    @SerializedName("token") public String token;
    @SerializedName("user") public User user;
    @SerializedName("message") public String message;
}
