package com.example.finalproject.model;

import com.google.gson.annotations.SerializedName;
import java.util.List;

public class OrdersResponse {
    @SerializedName("success") public boolean success;
    @SerializedName("data") public List<Order> data;
    @SerializedName("message") public String message;
}
