package com.example.finalproject.model;

import com.google.gson.annotations.SerializedName;

public class SingleOrderResponse {
    @SerializedName("success") public boolean success;
    @SerializedName("data")    public Order data;
    @SerializedName("message") public String message;
}
