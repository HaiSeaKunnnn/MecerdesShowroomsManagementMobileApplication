package com.example.finalproject.model;

import com.google.gson.annotations.SerializedName;
import java.util.List;

public class CarsResponse {
    @SerializedName("success") public boolean success;
    @SerializedName("data") public List<Car> data;
    @SerializedName("message") public String message;
}
