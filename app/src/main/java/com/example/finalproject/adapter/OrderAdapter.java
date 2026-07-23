package com.example.finalproject.adapter;

import android.graphics.Color;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;

import com.example.finalproject.R;
import com.example.finalproject.model.Order;

import java.text.NumberFormat;
import java.util.List;
import java.util.Locale;

public class OrderAdapter extends RecyclerView.Adapter<OrderAdapter.OrderViewHolder> {

    private final List<Order> orders;

    public OrderAdapter(List<Order> orders) {
        this.orders = orders;
    }

    @NonNull
    @Override
    public OrderViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View view = LayoutInflater.from(parent.getContext())
                .inflate(R.layout.item_order, parent, false);
        return new OrderViewHolder(view);
    }

    @Override
    public void onBindViewHolder(@NonNull OrderViewHolder holder, int position) {
        Order order = orders.get(position);

        holder.tvOrderCode.setText(order.orderCode != null ? order.orderCode : "--");
        holder.tvCustomer.setText("KH: " + (order.customerName != null ? order.customerName : "--"));

        String car = (order.carModel != null ? order.carModel : "") +
                (order.carVariant != null ? " " + order.carVariant : "");
        holder.tvCar.setText(car.trim().isEmpty() ? "--" : car.trim());

        // Price
        if (order.finalPrice > 0) {
            NumberFormat fmt = NumberFormat.getNumberInstance(new Locale("vi", "VN"));
            holder.tvPrice.setText(fmt.format((long) order.finalPrice) + " ₫");
        } else {
            holder.tvPrice.setText("--");
        }

        // Date
        String date = order.orderDate != null ? order.orderDate : "--";
        if (date.length() > 10) date = date.substring(0, 10);
        holder.tvDate.setText(date);

        holder.tvShowroom.setText(order.showroomName != null ? order.showroomName : "--");

        // Order status badge
        String status = order.status != null ? order.status : "";
        String statusLabel;
        int statusColor;
        switch (status) {
            case "pending":    statusLabel = "Chờ xử lý"; statusColor = Color.parseColor("#FF9800"); break;
            case "confirmed":  statusLabel = "Đã xác nhận"; statusColor = Color.parseColor("#2196F3"); break;
            case "processing": statusLabel = "Đang xử lý"; statusColor = Color.parseColor("#9C27B0"); break;
            case "delivered":  statusLabel = "Đã giao"; statusColor = Color.parseColor("#4CAF50"); break;
            case "cancelled":  statusLabel = "Đã huỷ"; statusColor = Color.parseColor("#F44336"); break;
            default:           statusLabel = status; statusColor = Color.GRAY; break;
        }
        holder.tvStatus.setText(statusLabel);
        holder.tvStatus.setBackgroundColor(statusColor);

        // Payment status
        String payStatus = order.paymentStatus != null ? order.paymentStatus : "";
        String payLabel;
        int payColor;
        switch (payStatus) {
            case "paid":      payLabel = "Đã thanh toán"; payColor = Color.parseColor("#4CAF50"); break;
            case "partial":   payLabel = "Một phần"; payColor = Color.parseColor("#FF9800"); break;
            case "pending":   payLabel = "Chưa thanh toán"; payColor = Color.parseColor("#F44336"); break;
            case "cancelled": payLabel = "Đã huỷ"; payColor = Color.parseColor("#9E9E9E"); break;
            default:          payLabel = payStatus; payColor = Color.GRAY; break;
        }
        holder.tvPaymentStatus.setText(payLabel);
        holder.tvPaymentStatus.setTextColor(payColor);

        // Open order detail on tap
        holder.itemView.setOnClickListener(v -> {
            if (v.getContext() instanceof androidx.fragment.app.FragmentActivity) {
                androidx.fragment.app.FragmentActivity activity = (androidx.fragment.app.FragmentActivity) v.getContext();
                com.example.finalproject.ui.customers.OrderDetailBottomSheet sheet =
                    com.example.finalproject.ui.customers.OrderDetailBottomSheet.newInstance(order);
                sheet.show(activity.getSupportFragmentManager(), "order_detail");
            }
        });
    }

    @Override
    public int getItemCount() {
        return orders.size();
    }

    static class OrderViewHolder extends RecyclerView.ViewHolder {
        TextView tvOrderCode, tvCustomer, tvCar, tvPrice, tvDate, tvShowroom, tvStatus, tvPaymentStatus;

        OrderViewHolder(@NonNull View itemView) {
            super(itemView);
            tvOrderCode = itemView.findViewById(R.id.tv_order_code);
            tvCustomer = itemView.findViewById(R.id.tv_order_customer);
            tvCar = itemView.findViewById(R.id.tv_order_car);
            tvPrice = itemView.findViewById(R.id.tv_order_price);
            tvDate = itemView.findViewById(R.id.tv_order_date);
            tvShowroom = itemView.findViewById(R.id.tv_order_showroom);
            tvStatus = itemView.findViewById(R.id.tv_order_status);
            tvPaymentStatus = itemView.findViewById(R.id.tv_order_payment_status);
        }
    }
}
