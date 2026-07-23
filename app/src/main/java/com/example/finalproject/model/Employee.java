package com.example.finalproject.model;

import com.google.gson.annotations.SerializedName;

public class Employee {
    @SerializedName("id")            public int id;
    @SerializedName("full_name")     public String fullName;
    @SerializedName("phone")         public String phone;
    @SerializedName("email")         public String email;
    @SerializedName("position")      public String position;
    @SerializedName("department")    public String department;
    @SerializedName("showroom_id")   public int showroomId;
    @SerializedName("showroom_name") public String showroomName;
    @SerializedName("salary")        public double salary;
    @SerializedName("hire_date")     public String hireDate;
    @SerializedName("status")        public String status;
}
