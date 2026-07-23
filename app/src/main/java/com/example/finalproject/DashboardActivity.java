package com.example.finalproject;

import android.graphics.Color;
import android.os.Bundle;
import android.widget.TextView;

import androidx.appcompat.app.AppCompatActivity;

import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Date;
import java.util.Locale;

public class DashboardActivity extends BaseActivity {

    // ---------------------------------------------------------------
    // Static mock data  (replace with real data source later)
    // ---------------------------------------------------------------
    private static final String  TOTAL_REVENUE        = "8.450 Tỷ";
    private static final String  REVENUE_TREND        = "▲  +12%";
    private static final boolean REVENUE_UP           = true;

    private static final String  CARS_SOLD            = "163";
    private static final String  SOLD_TREND           = "▲  +8%";
    private static final boolean SOLD_UP              = true;

    private static final String  CARS_IN_STOCK        = "47";
    private static final String  STOCK_TREND          = "▼  -5%";
    private static final boolean STOCK_UP             = false;

    private static final String  SATISFACTION         = "94.2%";
    private static final String  SATISFACTION_TREND   = "▲  +1.3%";
    private static final boolean SATISFACTION_UP      = true;

    private static final String  PENDING_CONSULT      = "28 yêu cầu";
    private static final String  PENDING_TREND        = "▲ +14%";

    private static final int     TOTAL_SHOWROOMS      = 12;
    private static final int     TOTAL_EMPLOYEES      = 248;
    private static final int     MONTHLY_TARGET_PCT   = 87;

    // ---------------------------------------------------------------

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        // Match status bar to the navy header
        getWindow().setStatusBarColor(Color.parseColor("#0D1B2A"));

        setContentView(R.layout.activity_dashboard);

        // Full-screen dashboard — hide the default action bar
        if (getSupportActionBar() != null) {
            getSupportActionBar().hide();
        }

        bindHeader();
        bindSummaryStrip();
        bindKpiCards();
    }

    // ---------------------------------------------------------------
    // Header: greeting (time-aware) + current date
    // ---------------------------------------------------------------
    private void bindHeader() {
        TextView tvGreeting = findViewById(R.id.tv_greeting);
        TextView tvDate     = findViewById(R.id.tv_current_date);

        int hour = Calendar.getInstance().get(Calendar.HOUR_OF_DAY);
        String greeting;
        if (hour < 12) {
            greeting = getString(R.string.greeting_morning);
        } else if (hour < 18) {
            greeting = getString(R.string.greeting_afternoon);
        } else {
            greeting = getString(R.string.greeting_evening);
        }
        tvGreeting.setText(greeting);

        Locale vi = new Locale("vi", "VN");
        String dayName  = new SimpleDateFormat("EEEE", vi).format(new Date());
        String dateStr  = new SimpleDateFormat("dd/MM/yyyy", vi).format(new Date());
        // Capitalize first letter of day name
        dayName = Character.toUpperCase(dayName.charAt(0)) + dayName.substring(1);
        tvDate.setText(dayName + ", " + dateStr);
    }

    // ---------------------------------------------------------------
    // Summary strip: showroom count, employee count, monthly target %
    // ---------------------------------------------------------------
    private void bindSummaryStrip() {
        TextView tvShowrooms = findViewById(R.id.tv_total_showrooms);
        TextView tvEmployees = findViewById(R.id.tv_total_employees);
        TextView tvTarget    = findViewById(R.id.tv_monthly_target_percent);

        tvShowrooms.setText(String.valueOf(TOTAL_SHOWROOMS));
        tvEmployees.setText(String.valueOf(TOTAL_EMPLOYEES));
        tvTarget.setText(MONTHLY_TARGET_PCT + "%");

        // Colour-code the target percentage
        int targetColor;
        if (MONTHLY_TARGET_PCT >= 100) {
            targetColor = getColor(R.color.success_green);
        } else if (MONTHLY_TARGET_PCT >= 80) {
            targetColor = getColor(R.color.warning_orange);
        } else {
            targetColor = getColor(R.color.error_red);
        }
        tvTarget.setTextColor(targetColor);
    }

    // ---------------------------------------------------------------
    // KPI cards: value + trend colour
    // ---------------------------------------------------------------
    private void bindKpiCards() {
        // — Doanh thu
        setKpiCard(R.id.tv_revenue_value,
                   R.id.tv_revenue_trend,
                   TOTAL_REVENUE, REVENUE_TREND, REVENUE_UP);

        // — Xe đã bán
        setKpiCard(R.id.tv_sold_value,
                   R.id.tv_sold_trend,
                   CARS_SOLD, SOLD_TREND, SOLD_UP);

        // — Xe trong kho (decline is neutral/orange, not red)
        TextView tvStockValue = findViewById(R.id.tv_stock_value);
        TextView tvStockTrend = findViewById(R.id.tv_stock_trend);
        tvStockValue.setText(CARS_IN_STOCK);
        tvStockTrend.setText(STOCK_TREND);
        tvStockTrend.setTextColor(getColor(STOCK_UP
                ? R.color.success_green
                : R.color.warning_orange));

        // — Mức độ hài lòng
        setKpiCard(R.id.tv_satisfaction_value,
                   R.id.tv_satisfaction_trend,
                   SATISFACTION, SATISFACTION_TREND, SATISFACTION_UP);

        // — Tư vấn đang chờ (always alert red)
        ((TextView) findViewById(R.id.tv_pending_value)).setText(PENDING_CONSULT);
        TextView tvPendingTrend = findViewById(R.id.tv_pending_trend);
        tvPendingTrend.setText(PENDING_TREND);
        tvPendingTrend.setTextColor(getColor(R.color.error_red));
    }

    /**
     * Helper: sets a KPI card's value text and colours the trend label
     * green for positive, red for negative.
     */
    private void setKpiCard(int valueId, int trendId,
                             String value, String trend, boolean isPositive) {
        ((TextView) findViewById(valueId)).setText(value);
        TextView tvTrend = findViewById(trendId);
        tvTrend.setText(trend);
        tvTrend.setTextColor(getColor(isPositive
                ? R.color.success_green
                : R.color.error_red));
    }
}
