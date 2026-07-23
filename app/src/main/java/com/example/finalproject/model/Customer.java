package com.example.finalproject.model;

import com.google.gson.annotations.SerializedName;

public class Customer {
    @SerializedName("id")            public int id;
    @SerializedName("full_name")     public String fullName;
    @SerializedName("phone")         public String phone;
    @SerializedName("email")         public String email;
    @SerializedName("address")       public String address;
    @SerializedName("city")          public String city;
    @SerializedName("id_card")       public String idCard;
    @SerializedName("gender")        public String gender;
    @SerializedName("customer_type") public String customerType;
    @SerializedName("company_name")  public String companyName;
    @SerializedName("notes")         public String notes;
    @SerializedName("created_at")    public String createdAt;
}
