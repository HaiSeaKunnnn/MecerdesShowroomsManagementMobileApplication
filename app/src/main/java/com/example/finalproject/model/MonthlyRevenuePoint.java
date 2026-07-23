package com.example.finalproject.model;

import com.google.gson.annotations.SerializedName;

public class MonthlyRevenuePoint {
    @SerializedName("month") public String month;
    @SerializedName("revenue") public double revenue;
    @SerializedName("orders") public int orders;
}
