package com.example.finalproject.adapter;

import android.graphics.Color;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;

import androidx.fragment.app.FragmentActivity;

import com.example.finalproject.R;
import com.example.finalproject.model.Customer;
import com.example.finalproject.ui.customers.CustomerDetailBottomSheet;

import java.util.List;

public class CustomerAdapter extends RecyclerView.Adapter<CustomerAdapter.ViewHolder> {

    private final List<Customer> items;

    public CustomerAdapter(List<Customer> items) {
        this.items = items;
    }

    @NonNull
    @Override
    public ViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View view = LayoutInflater.from(parent.getContext())
                .inflate(R.layout.item_customer, parent, false);
        return new ViewHolder(view);
    }

    @Override
    public void onBindViewHolder(@NonNull ViewHolder holder, int position) {
        Customer c = items.get(position);

        holder.tvName.setText(c.fullName != null ? c.fullName : "");

        // Customer type badge
        if ("corporate".equals(c.customerType)) {
            holder.tvType.setText("Doanh nghiệp");
            holder.tvType.setBackgroundColor(Color.parseColor("#1565C0"));
        } else {
            holder.tvType.setText("Cá nhân");
            holder.tvType.setBackgroundColor(Color.parseColor("#2E7D32"));
        }

        holder.tvPhone.setText("📞  " + (c.phone != null ? c.phone : "—"));

        if (c.email != null && !c.email.isEmpty()) {
            holder.tvEmail.setVisibility(View.VISIBLE);
            holder.tvEmail.setText("✉  " + c.email);
        } else {
            holder.tvEmail.setVisibility(View.GONE);
        }

        String city = c.city != null && !c.city.isEmpty() ? "📍 " + c.city : "—";
        holder.tvCity.setText(city);

        String date = (c.createdAt != null && c.createdAt.length() >= 10)
                ? c.createdAt.substring(0, 10) : "";
        holder.tvDate.setText(date);

        // Tap to see order history
        holder.itemView.setOnClickListener(v -> {
            if (v.getContext() instanceof FragmentActivity) {
                FragmentActivity activity = (FragmentActivity) v.getContext();
                CustomerDetailBottomSheet sheet = CustomerDetailBottomSheet.newInstance(
                        c.id,
                        c.fullName != null ? c.fullName : "",
                        c.phone != null ? c.phone : "");
                sheet.show(activity.getSupportFragmentManager(), "customer_detail");
            }
        });
    }

    @Override
    public int getItemCount() {
        return items.size();
    }

    static class ViewHolder extends RecyclerView.ViewHolder {
        TextView tvName, tvType, tvPhone, tvEmail, tvCity, tvDate;

        ViewHolder(@NonNull View view) {
            super(view);
            tvName  = view.findViewById(R.id.tv_customer_name);
            tvType  = view.findViewById(R.id.tv_customer_type);
            tvPhone = view.findViewById(R.id.tv_customer_phone);
            tvEmail = view.findViewById(R.id.tv_customer_email);
            tvCity  = view.findViewById(R.id.tv_customer_city);
            tvDate  = view.findViewById(R.id.tv_customer_date);
        }
    }
}
