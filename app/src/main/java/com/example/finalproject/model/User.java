package com.example.finalproject.model;

import com.google.gson.annotations.SerializedName;

public class User {
    @SerializedName("id") public int id;
    @SerializedName("username") public String username;
    @SerializedName("full_name") public String fullName;
    @SerializedName("email") public String email;
    @SerializedName("role") public String role;
    @SerializedName("showroom_id") public Integer showroomId;
}
