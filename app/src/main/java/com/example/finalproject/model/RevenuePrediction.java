package com.example.finalproject.model;

import com.google.gson.annotations.SerializedName;

public class RevenuePrediction {
    @SerializedName("month") public String month;
    @SerializedName("revenue") public double revenue;
    @SerializedName("method") public String method;
}
