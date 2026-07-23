package com.example.finalproject.model;

import com.google.gson.annotations.SerializedName;

import java.util.List;

public class DashboardStats {
    @SerializedName("totalShowrooms") public int totalShowrooms;
    @SerializedName("totalCars") public int totalCars;
    @SerializedName("totalCustomers") public int totalCustomers;
    @SerializedName("totalEmployees") public int totalEmployees;
    @SerializedName("monthRevenue") public double monthRevenue;
    @SerializedName("totalOrders") public int totalOrders;
    @SerializedName("pendingOrders") public int pendingOrders;
    @SerializedName("selectedYear") public int selectedYear;
    @SerializedName("selectedMonth") public int selectedMonth;
    @SerializedName("monthlyRevenue") public List<MonthlyRevenuePoint> monthlyRevenue;
    @SerializedName("predictedNextRevenue") public RevenuePrediction predictedNextRevenue;
}
