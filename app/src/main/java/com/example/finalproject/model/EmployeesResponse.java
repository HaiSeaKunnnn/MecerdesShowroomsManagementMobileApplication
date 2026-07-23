package com.example.finalproject.model;

import com.google.gson.annotations.SerializedName;
import java.util.List;

public class EmployeesResponse {
    @SerializedName("success") public boolean success;
    @SerializedName("data")    public List<Employee> data;
    @SerializedName("message") public String message;
}
