package com.example.finalproject.model;

import com.google.gson.annotations.SerializedName;

public class Showroom {
    @SerializedName("id")               public int id;
    @SerializedName("name")             public String name;
    @SerializedName("address")          public String address;
    @SerializedName("city")             public String city;
    @SerializedName("phone")            public String phone;
    @SerializedName("status")           public String status;
    @SerializedName("manager_name")     public String managerName;
    @SerializedName("available_cars")   public int availableCars;
    @SerializedName("total_employees")  public int totalEmployees;
    @SerializedName("total_orders")     public int totalOrders;
}
