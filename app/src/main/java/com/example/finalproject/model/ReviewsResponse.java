package com.example.finalproject.model;

import com.google.gson.annotations.SerializedName;
import java.util.List;

public class ReviewsResponse {
    @SerializedName("success") public boolean success;
    @SerializedName("data")    public List<Review> data;
    @SerializedName("total")   public int total;
    @SerializedName("page")    public int page;
    @SerializedName("pages")   public int pages;
    @SerializedName("message") public String message;
}
