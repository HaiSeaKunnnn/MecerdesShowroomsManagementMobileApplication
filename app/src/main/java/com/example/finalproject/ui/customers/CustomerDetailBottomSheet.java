package com.example.finalproject.ui.customers;

import android.graphics.Color;
import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;

import com.example.finalproject.R;
import com.example.finalproject.model.Order;
import com.example.finalproject.model.OrdersResponse;
import com.example.finalproject.network.RetrofitClient;
import com.google.android.material.bottomsheet.BottomSheetDialogFragment;
import android.util.Log;

import java.util.List;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class CustomerDetailBottomSheet extends BottomSheetDialogFragment {

    private static final String ARG_ID   = "customer_id";
    private static final String ARG_NAME  = "customer_name";
    private static final String ARG_PHONE = "customer_phone";

    public static CustomerDetailBottomSheet newInstance(int id, String name, String phone) {
        CustomerDetailBottomSheet f = new CustomerDetailBottomSheet();
        Bundle b = new Bundle();
        b.putInt(ARG_ID, id);
        b.putString(ARG_NAME, name);
        b.putString(ARG_PHONE, phone);
        f.setArguments(b);
        return f;
    }

    @Nullable
    @Override
    public View onCreateView(@NonNull LayoutInflater inflater,
                             @Nullable ViewGroup container,
                             @Nullable Bundle savedInstanceState) {
        return inflater.inflate(R.layout.fragment_customer_detail, container, false);
    }

    @Override
    public void onViewCreated(@NonNull View view, @Nullable Bundle savedInstanceState) {
        super.onViewCreated(view, savedInstanceState);
        Log.d("CustomerDetailBS", "onViewCreated called, args=" + getArguments());

        Bundle args = requireArguments();
        int customerId    = args.getInt(ARG_ID);
        String name       = args.getString(ARG_NAME, "");
        String phone      = args.getString(ARG_PHONE, "");

        ((TextView) view.findViewById(R.id.tv_detail_name)).setText(name);
        ((TextView) view.findViewById(R.id.tv_detail_phone)).setText("📞  " + phone);

        // Call button (opens dialer with number prefilled)
        View btnCall = view.findViewById(R.id.btn_call);
        if (btnCall != null) {
            btnCall.setOnClickListener(v -> {
                if (phone != null && !phone.isEmpty()) {
                    String tel = phone.replaceAll("[^0-9+]", "");
                    android.content.Intent intent = new android.content.Intent(android.content.Intent.ACTION_DIAL);
                    intent.setData(android.net.Uri.parse("tel:" + tel));
                    try {
                        startActivity(intent);
                    } catch (Exception ex) {
                        // ignore
                    }
                }
            });
        }

        ProgressBar pb        = view.findViewById(R.id.pb_orders);
        TextView tvEmpty      = view.findViewById(R.id.tv_no_orders);
        LinearLayout container = view.findViewById(R.id.ll_orders_container);

        // If we don't have a valid customer id, try to lookup by phone then fetch orders
        if (customerId > 0) {
            Log.d("CustomerDetailBS", "have customerId=" + customerId);
            RetrofitClient.getApiService().getOrdersByCustomer(customerId)
                .enqueue(new Callback<OrdersResponse>() {
                    @Override
                    public void onResponse(@NonNull Call<OrdersResponse> call,
                                           @NonNull Response<OrdersResponse> response) {
                        pb.setVisibility(View.GONE);
                        if (response.isSuccessful() && response.body() != null
                                && response.body().success
                                && response.body().data != null
                                && !response.body().data.isEmpty()) {
                            container.setVisibility(View.VISIBLE);
                            inflateOrders(container, response.body().data);
                        } else {
                            tvEmpty.setVisibility(View.VISIBLE);
                        }
                    }

                    @Override
                    public void onFailure(@NonNull Call<OrdersResponse> call, @NonNull Throwable t) {
                        pb.setVisibility(View.GONE);
                        tvEmpty.setText(getString(R.string.error_connection_prefix) + t.getMessage());
                        tvEmpty.setVisibility(View.VISIBLE);
                    }
                    });
        } else if (phone != null && !phone.trim().isEmpty()) {
            // search customers by phone (uses getCustomers search param)
            String q = phone.replaceAll("[^0-9+]", "");
            RetrofitClient.getApiService().getCustomers(q)
                    .enqueue(new Callback<com.example.finalproject.model.CustomersResponse>() {
                        @Override
                        public void onResponse(@NonNull Call<com.example.finalproject.model.CustomersResponse> call,
                                               @NonNull Response<com.example.finalproject.model.CustomersResponse> response) {
                            pb.setVisibility(View.GONE);
                            if (response.isSuccessful() && response.body() != null
                                    && response.body().success && response.body().data != null
                                    && !response.body().data.isEmpty()) {
                                int foundId = response.body().data.get(0).id;
                                // fetch orders for found customer id
                                RetrofitClient.getApiService().getOrdersByCustomer(foundId)
                                        .enqueue(new Callback<OrdersResponse>() {
                                            @Override
                                            public void onResponse(@NonNull Call<OrdersResponse> call,
                                                                   @NonNull Response<OrdersResponse> response) {
                                                pb.setVisibility(View.GONE);
                                                if (response.isSuccessful() && response.body() != null
                                                        && response.body().success && response.body().data != null
                                                        && !response.body().data.isEmpty()) {
                                                    container.setVisibility(View.VISIBLE);
                                                    inflateOrders(container, response.body().data);
                                                } else {
                                                    tvEmpty.setVisibility(View.VISIBLE);
                                                }
                                            }

                                            @Override
                                            public void onFailure(@NonNull Call<OrdersResponse> call, @NonNull Throwable t) {
                                                pb.setVisibility(View.GONE);
                                                tvEmpty.setText(getString(R.string.error_connection_prefix) + t.getMessage());
                                                tvEmpty.setVisibility(View.VISIBLE);
                                            }
                                        });
                            } else {
                                tvEmpty.setVisibility(View.VISIBLE);
                                tvEmpty.setText("Không tìm thấy khách hàng tương ứng");
                            }
                        }

                        @Override
                        public void onFailure(@NonNull Call<com.example.finalproject.model.CustomersResponse> call, @NonNull Throwable t) {
                            pb.setVisibility(View.GONE);
                            tvEmpty.setText(getString(R.string.error_connection_prefix) + t.getMessage());
                            tvEmpty.setVisibility(View.VISIBLE);
                        }
                    });
        } else {
            pb.setVisibility(View.GONE);
            tvEmpty.setVisibility(View.VISIBLE);
            tvEmpty.setText("Không có thông tin đơn hàng cho khách này");
        }
    }

    private void inflateOrders(LinearLayout container, List<Order> orders) {
        LayoutInflater inflater = LayoutInflater.from(requireContext());
        for (Order o : orders) {
            View card = inflater.inflate(R.layout.item_customer_order, container, false);

            // Car model + variant
            String carLabel = "";
            if (o.carModel != null) carLabel = o.carModel;
            if (o.carVariant != null && !o.carVariant.isEmpty()) carLabel += " " + o.carVariant;
            ((TextView) card.findViewById(R.id.tv_order_car)).setText(carLabel.trim());

            // Status badge
            TextView tvStatus = card.findViewById(R.id.tv_order_status);
            tvStatus.setText(mapStatus(o.status));
            tvStatus.setBackgroundColor(statusColor(o.status));

            // Color
                String colorText = o.carColor != null && !o.carColor.isEmpty()
                    ? getString(R.string.label_color) + o.carColor : "";
            ((TextView) card.findViewById(R.id.tv_order_color)).setText(colorText);

            // Showroom
            String showroom = o.showroomName != null ? o.showroomName : "—";
            ((TextView) card.findViewById(R.id.tv_order_showroom)).setText(showroom);

            // Employee advisor
                String emp = o.employeeName != null
                    ? getString(R.string.label_advisor) + o.employeeName
                    : getString(R.string.label_advisor) + "—";
            ((TextView) card.findViewById(R.id.tv_order_employee)).setText(emp);

            // Date
                String date = o.orderDate != null && o.orderDate.length() >= 10
                    ? getString(R.string.label_order_date_prefix) + o.orderDate.substring(0, 10) : "";
            ((TextView) card.findViewById(R.id.tv_order_date)).setText(date);

            container.addView(card);
        }
    }

    private String mapStatus(String status) {
        if (status == null) return "—";
        switch (status) {
            case "pending":   return getString(R.string.order_status_pending);
            case "confirmed": return getString(R.string.order_status_confirmed);
            case "delivered": return getString(R.string.order_status_delivered);
            case "cancelled": return getString(R.string.order_status_cancelled);
            default:          return status;
        }
    }

    private int statusColor(String status) {
        if (status == null) return Color.GRAY;
        switch (status) {
            case "delivered": return Color.parseColor("#2E7D32");
            case "confirmed": return Color.parseColor("#1565C0");
            case "cancelled": return Color.parseColor("#C62828");
            default:          return Color.parseColor("#F57F17");
        }
    }
}
