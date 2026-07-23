package com.example.finalproject.model;

import com.google.gson.annotations.SerializedName;

public class Car {
    @SerializedName("id") public int id;
    @SerializedName("model") public String model;
    @SerializedName("variant") public String variant;
    @SerializedName("year") public int year;
    @SerializedName("color") public String color;
    @SerializedName("vin") public String vin;
    @SerializedName("engine_type") public String engineType;
    @SerializedName("price") public double price;
    @SerializedName("status") public String status;
    @SerializedName("showroom_name") public String showroomName;
    @SerializedName("city") public String city;
    @SerializedName("fuel_type") public String fuelType;
    @SerializedName("transmission") public String transmission;
    @SerializedName("image_url")    public String imageUrl;
    @SerializedName("description")  public String description;
    @SerializedName("mileage")      public int mileage;
}
