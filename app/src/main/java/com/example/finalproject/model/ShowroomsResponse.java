package com.example.finalproject.model;

import com.google.gson.annotations.SerializedName;
import java.util.List;

public class ShowroomsResponse {
    @SerializedName("success") public boolean success;
    @SerializedName("data")    public List<Showroom> data;
    @SerializedName("message") public String message;
}
