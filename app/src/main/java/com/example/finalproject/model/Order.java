package com.example.finalproject.model;

import com.google.gson.annotations.SerializedName;

public class Order {
    @SerializedName("id") public int id;
    @SerializedName("order_code") public String orderCode;
    @SerializedName("customer_name") public String customerName;
    @SerializedName("customer_phone") public String customerPhone;
    @SerializedName("car_model") public String carModel;
    @SerializedName("car_variant") public String carVariant;
    @SerializedName("car_color") public String carColor;
    @SerializedName("sale_price") public double salePrice;
    @SerializedName("discount") public double discount;
    @SerializedName("final_price") public double finalPrice;
    @SerializedName("status") public String status;
    @SerializedName("payment_status") public String paymentStatus;
    @SerializedName("payment_method") public String paymentMethod;
    @SerializedName("order_date") public String orderDate;
    @SerializedName("delivery_date") public String deliveryDate;
    @SerializedName("employee_name") public String employeeName;
    @SerializedName("showroom_name")    public String showroomName;
    @SerializedName("showroom_address") public String showroomAddress;
    @SerializedName("customer_email")   public String customerEmail;
    @SerializedName("vin")              public String vin;
    @SerializedName("notes")            public String notes;
}
