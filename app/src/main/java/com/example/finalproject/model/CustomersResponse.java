package com.example.finalproject.model;

import com.google.gson.annotations.SerializedName;
import java.util.List;

public class CustomersResponse {
    @SerializedName("success") public boolean success;
    @SerializedName("data")    public List<Customer> data;
    @SerializedName("message") public String message;
}
