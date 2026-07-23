package com.example.finalproject.ui.dashboard;

import android.content.SharedPreferences;
import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.ImageButton;
import android.widget.ProgressBar;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.fragment.app.Fragment;

import com.example.finalproject.MainActivity;
import com.example.finalproject.R;
import com.example.finalproject.model.DashboardStats;
import com.example.finalproject.model.DashboardStatsResponse;
import com.example.finalproject.network.RetrofitClient;
import com.google.android.material.chip.Chip;
import com.google.android.material.chip.ChipGroup;
import com.google.android.material.dialog.MaterialAlertDialogBuilder;

import java.text.DateFormatSymbols;
import java.text.NumberFormat;
import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Date;
import java.util.Locale;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

import static android.content.Context.MODE_PRIVATE;

public class DashboardFragment extends Fragment {

    private ProgressBar progressBar;
    private TextView tvShowrooms, tvCars, tvCustomers, tvEmployees,
            tvMonthRevenue, tvTotalOrders, tvPendingOrders,
            tvGreeting, tvDate, btnLogout, tvChartScopeHint, tvChartEmpty,
            tvSelectedMonth, btnPickMonth, tvPredictedNextRevenue;
    private MonthlyLineChartView monthlyLineChartView;
    private int selectedMonth;
    private int selectedYear;
    private boolean monthPickedByUser;
    private long loadSeq;

    @Override
    public View onCreateView(@NonNull LayoutInflater inflater,
                             ViewGroup container, Bundle savedInstanceState) {
        View root = inflater.inflate(R.layout.fragment_dashboard, container, false);

        progressBar = root.findViewById(R.id.progress_bar);
        tvGreeting = root.findViewById(R.id.tv_greeting);
        tvDate = root.findViewById(R.id.tv_date);
        btnLogout = root.findViewById(R.id.btn_logout);
        tvShowrooms = root.findViewById(R.id.tv_total_showrooms);
        tvCars = root.findViewById(R.id.tv_total_cars);
        tvCustomers = root.findViewById(R.id.tv_total_customers);
        tvEmployees = root.findViewById(R.id.tv_total_employees);
        tvMonthRevenue = root.findViewById(R.id.tv_month_revenue);
        tvTotalOrders = root.findViewById(R.id.tv_total_orders);
        tvPendingOrders = root.findViewById(R.id.tv_pending_orders);
        tvChartScopeHint = root.findViewById(R.id.tv_chart_scope_hint);
        tvChartEmpty = root.findViewById(R.id.tv_chart_empty);
        monthlyLineChartView = root.findViewById(R.id.monthly_revenue_line_chart);
        tvSelectedMonth = root.findViewById(R.id.tv_selected_month);
        btnPickMonth = root.findViewById(R.id.btn_pick_month);
        tvPredictedNextRevenue = root.findViewById(R.id.tv_predicted_next_revenue);

        // Start without fixed month/year so backend can return the latest month that has data.
        selectedYear = 0;
        selectedMonth = 0;
        monthPickedByUser = false;
        updateSelectedMonthText();

        // Greeting
        SharedPreferences prefs = requireActivity().getSharedPreferences("Mercedes", MODE_PRIVATE);
        String name = prefs.getString("user_full_name", "Admin");
        String role = prefs.getString("user_role", "");
        tvGreeting.setText(getString(R.string.greeting_format, name));
        tvChartScopeHint.setText("manager".equals(role)
            ? getString(R.string.chart_scope_showroom)
            : getString(R.string.chart_scope_all));

        // Date
        SimpleDateFormat sdf = new SimpleDateFormat("EEEE, dd/MM/yyyy", Locale.getDefault());
        String dateStr = sdf.format(new Date());
        dateStr = Character.toUpperCase(dateStr.charAt(0)) + dateStr.substring(1);
        tvDate.setText(dateStr);

        btnLogout.setOnClickListener(v -> {
            if (getActivity() instanceof MainActivity) {
                ((MainActivity) getActivity()).logout();
            }
        });

        btnPickMonth.setOnClickListener(v -> showMonthPicker());

        return root;
    }

    // onResume được gọi mỗi lần quay về tab này
    // → số liệu dashboard luôn phản ánh dữ liệu mới nhất từ MySQL
    @Override
    public void onResume() {
        super.onResume();
        loadStats();
    }

    private void loadStats() {
        progressBar.setVisibility(View.VISIBLE);
        final long requestSeq = ++loadSeq;

        Integer yearParam = selectedYear > 0 ? selectedYear : null;
        Integer monthParam = selectedMonth > 0 ? selectedMonth : null;

        RetrofitClient.getApiService().getDashboardStats(yearParam, monthParam)
                .enqueue(new Callback<DashboardStatsResponse>() {
            @Override
            public void onResponse(@NonNull Call<DashboardStatsResponse> call,
                                   @NonNull Response<DashboardStatsResponse> response) {
                if (requestSeq != loadSeq || !isAdded()) return;
                progressBar.setVisibility(View.GONE);
                if (response.isSuccessful() && response.body() != null
                        && response.body().success && response.body().data != null) {
                    bindStats(response.body().data);
                }
            }

            @Override
            public void onFailure(@NonNull Call<DashboardStatsResponse> call, @NonNull Throwable t) {
                if (requestSeq != loadSeq || !isAdded()) return;
                progressBar.setVisibility(View.GONE);
            }
        });
    }

    private void bindStats(DashboardStats s) {
        if (!monthPickedByUser && s.selectedYear > 0 && s.selectedMonth >= 1 && s.selectedMonth <= 12) {
            selectedYear = s.selectedYear;
            selectedMonth = s.selectedMonth;
            updateSelectedMonthText();
        }

        tvShowrooms.setText(String.valueOf(s.totalShowrooms));
        tvCars.setText(String.valueOf(s.totalCars));
        tvCustomers.setText(String.valueOf(s.totalCustomers));
        tvEmployees.setText(String.valueOf(s.totalEmployees));
        tvTotalOrders.setText(String.valueOf(s.totalOrders));
        tvPendingOrders.setText(String.valueOf(s.pendingOrders));

        tvMonthRevenue.setText(formatRevenue((long) s.monthRevenue));
        bindPrediction(s);
        renderMonthlyRevenueChart(s.monthlyRevenue);
        bindPredictionOnChart(s);
    }

    private void bindPrediction(DashboardStats s) {
        if (s == null || s.predictedNextRevenue == null || s.predictedNextRevenue.month == null) {
            tvPredictedNextRevenue.setText(getString(R.string.predict_next_default));
            return;
        }

        String predictedRevenue = formatRevenue((long) s.predictedNextRevenue.revenue);
        tvPredictedNextRevenue.setText(
                getString(R.string.predict_next_value, s.predictedNextRevenue.month, predictedRevenue)
        );
    }

    private void renderMonthlyRevenueChart(java.util.List<com.example.finalproject.model.MonthlyRevenuePoint> points) {
        if (points == null || points.isEmpty()) {
            tvChartEmpty.setVisibility(View.VISIBLE);
            monthlyLineChartView.setVisibility(View.GONE);
            monthlyLineChartView.setData(null);
            return;
        }

        boolean hasRevenue = false;
        for (com.example.finalproject.model.MonthlyRevenuePoint p : points) {
            if (p != null && p.revenue > 0) {
                hasRevenue = true;
                break;
            }
        }

        if (!hasRevenue) {
            tvChartEmpty.setVisibility(View.VISIBLE);
            monthlyLineChartView.setVisibility(View.GONE);
            monthlyLineChartView.setData(null);
            return;
        }

        tvChartEmpty.setVisibility(View.GONE);
        monthlyLineChartView.setVisibility(View.VISIBLE);
        monthlyLineChartView.setData(points);
    }

    private void bindPredictionOnChart(DashboardStats s) {
        if (s == null || s.predictedNextRevenue == null
                || s.predictedNextRevenue.month == null
                || s.predictedNextRevenue.revenue <= 0) {
            monthlyLineChartView.clearPrediction();
            return;
        }
        monthlyLineChartView.setPrediction(
                s.predictedNextRevenue.revenue,
                s.predictedNextRevenue.month
        );
    }

    private String formatRevenue(long rev) {
        NumberFormat fmt = NumberFormat.getNumberInstance(Locale.getDefault());
        if (rev >= 1_000_000_000L) {
            return String.format(Locale.getDefault(), "%.2f B %s",
                    rev / 1_000_000_000.0, getString(R.string.currency_vnd_suffix));
        }
        if (rev >= 1_000_000L) {
            return fmt.format(rev / 1_000_000L) + " M " + getString(R.string.currency_vnd_suffix);
        }
        return fmt.format(rev) + " " + getString(R.string.currency_vnd_suffix);
    }

    private void showMonthPicker() {
        Calendar now = Calendar.getInstance();
        int pickerYear = selectedYear > 0 ? selectedYear : now.get(Calendar.YEAR);
        int pickerMonth = selectedMonth > 0 ? selectedMonth : (now.get(Calendar.MONTH) + 1);

        View dialogView = LayoutInflater.from(requireContext())
                .inflate(R.layout.dialog_month_picker, null, false);

        TextView tvPickerYear = dialogView.findViewById(R.id.tv_picker_year);
        ImageButton btnPrevYear = dialogView.findViewById(R.id.btn_prev_year);
        ImageButton btnNextYear = dialogView.findViewById(R.id.btn_next_year);
        ChipGroup chipGroupMonths = dialogView.findViewById(R.id.chip_group_months);

        final int[] pickerYearHolder = {Math.max(2000, Math.min(2100, pickerYear))};
        tvPickerYear.setText(String.valueOf(pickerYearHolder[0]));

        int[] monthChipIds = getMonthChipIds();
        String[] allMonths = DateFormatSymbols.getInstance(Locale.getDefault()).getMonths();
        for (int i = 0; i < 12; i++) {
            Chip chip = dialogView.findViewById(monthChipIds[i]);
            String monthName = allMonths[i];
            chip.setText(monthName);
        }

        int safeMonth = Math.max(1, Math.min(12, pickerMonth));
        chipGroupMonths.check(monthChipIds[safeMonth - 1]);

        btnPrevYear.setOnClickListener(v -> {
            if (pickerYearHolder[0] > 2000) {
                pickerYearHolder[0] -= 1;
                tvPickerYear.setText(String.valueOf(pickerYearHolder[0]));
            }
        });

        btnNextYear.setOnClickListener(v -> {
            if (pickerYearHolder[0] < 2100) {
                pickerYearHolder[0] += 1;
                tvPickerYear.setText(String.valueOf(pickerYearHolder[0]));
            }
        });

        new MaterialAlertDialogBuilder(requireContext(), R.style.MonthPickerDialogTheme)
                .setView(dialogView)
                .setNegativeButton(android.R.string.cancel, null)
                .setPositiveButton(android.R.string.ok, (dialog, which) -> {
                    int checkedMonthChipId = chipGroupMonths.getCheckedChipId();
                    int pickedMonth = chipIdToMonth(checkedMonthChipId);
                    if (pickedMonth < 1) pickedMonth = safeMonth;

                    selectedMonth = pickedMonth;
                    selectedYear = pickerYearHolder[0];
                    monthPickedByUser = true;
                    updateSelectedMonthText();
                    loadStats();
                })
                .show();
    }

    private int[] getMonthChipIds() {
        return new int[] {
                R.id.chip_month_1, R.id.chip_month_2, R.id.chip_month_3,
                R.id.chip_month_4, R.id.chip_month_5, R.id.chip_month_6,
                R.id.chip_month_7, R.id.chip_month_8, R.id.chip_month_9,
                R.id.chip_month_10, R.id.chip_month_11, R.id.chip_month_12
        };
    }

    private int chipIdToMonth(int chipId) {
        int[] chipIds = getMonthChipIds();
        for (int i = 0; i < chipIds.length; i++) {
            if (chipIds[i] == chipId) return i + 1;
        }
        return -1;
    }

    private void updateSelectedMonthText() {
        if (selectedYear <= 0 || selectedMonth < 1 || selectedMonth > 12) {
            tvSelectedMonth.setText(getString(R.string.chart_selected_month_default));
            return;
        }

        String[] months = DateFormatSymbols.getInstance(Locale.getDefault()).getMonths();
        String monthName = months[selectedMonth - 1];
        tvSelectedMonth.setText(getString(R.string.chart_selected_month_value, monthName, selectedYear));
    }
}
