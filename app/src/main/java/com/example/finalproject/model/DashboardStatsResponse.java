package com.example.finalproject.model;

import com.google.gson.annotations.SerializedName;

public class DashboardStatsResponse {
    @SerializedName("success") public boolean success;
    @SerializedName("data") public DashboardStats data;
    @SerializedName("message") public String message;
}
