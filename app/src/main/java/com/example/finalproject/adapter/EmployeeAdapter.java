package com.example.finalproject.adapter;

import android.graphics.Color;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;

import com.example.finalproject.R;
import com.example.finalproject.model.Employee;

import java.text.NumberFormat;
import java.util.List;
import java.util.Locale;

public class EmployeeAdapter extends RecyclerView.Adapter<EmployeeAdapter.ViewHolder> {

    private final List<Employee> items;

    public EmployeeAdapter(List<Employee> items) {
        this.items = items;
    }

    @NonNull
    @Override
    public ViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View view = LayoutInflater.from(parent.getContext())
                .inflate(R.layout.item_employee, parent, false);
        return new ViewHolder(view);
    }

    @Override
    public void onBindViewHolder(@NonNull ViewHolder holder, int position) {
        Employee e = items.get(position);

        holder.tvName.setText(e.fullName != null ? e.fullName : "");

        // Status badge
        String statusLabel;
        int statusColor;
        switch (e.status != null ? e.status : "") {
            case "active":
                statusLabel = "Đang làm";
                statusColor = Color.parseColor("#4CAF50");
                break;
            case "inactive":
                statusLabel = "Nghỉ việc";
                statusColor = Color.parseColor("#F44336");
                break;
            case "on_leave":
                statusLabel = "Nghỉ phép";
                statusColor = Color.parseColor("#FF9800");
                break;
            default:
                statusLabel = e.status != null ? e.status : "";
                statusColor = Color.parseColor("#9E9E9E");
        }
        holder.tvStatus.setText(statusLabel);
        holder.tvStatus.setBackgroundColor(statusColor);

        holder.tvPosition.setText(e.position != null ? e.position : "—");

        // Department badge
        String deptLabel;
        switch (e.department != null ? e.department : "") {
            case "sales":     deptLabel = "Kinh doanh"; break;
            case "service":   deptLabel = "Dịch vụ";    break;
            case "admin":     deptLabel = "Hành chính"; break;
            case "finance":   deptLabel = "Tài chính";  break;
            case "marketing": deptLabel = "Marketing";  break;
            default:          deptLabel = e.department != null ? e.department : "—";
        }
        holder.tvDept.setText(deptLabel);

        holder.tvShowroom.setText(e.showroomName != null ? "🏢  " + e.showroomName : "");

        if (e.salary > 0) {
            NumberFormat fmt = NumberFormat.getNumberInstance(new Locale("vi", "VN"));
            holder.tvSalary.setText(fmt.format((long) e.salary) + " ₫");
        } else {
            holder.tvSalary.setText("—");
        }

        String hireDate = (e.hireDate != null && e.hireDate.length() >= 10)
                ? e.hireDate.substring(0, 10) : "";
        holder.tvHireDate.setText(hireDate);
    }

    @Override
    public int getItemCount() {
        return items.size();
    }

    static class ViewHolder extends RecyclerView.ViewHolder {
        TextView tvName, tvStatus, tvPosition, tvDept, tvShowroom, tvSalary, tvHireDate;

        ViewHolder(@NonNull View view) {
            super(view);
            tvName     = view.findViewById(R.id.tv_emp_name);
            tvStatus   = view.findViewById(R.id.tv_emp_status);
            tvPosition = view.findViewById(R.id.tv_emp_position);
            tvDept     = view.findViewById(R.id.tv_emp_dept);
            tvShowroom = view.findViewById(R.id.tv_emp_showroom);
            tvSalary   = view.findViewById(R.id.tv_emp_salary);
            tvHireDate = view.findViewById(R.id.tv_emp_hiredate);
        }
    }
}
