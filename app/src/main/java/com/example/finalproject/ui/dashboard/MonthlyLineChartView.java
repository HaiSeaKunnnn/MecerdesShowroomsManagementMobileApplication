package com.example.finalproject.ui.dashboard;

import android.content.Context;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.DashPathEffect;
import android.graphics.Paint;
import android.graphics.Path;
import android.util.AttributeSet;
import android.view.View;

import androidx.annotation.Nullable;

import com.example.finalproject.model.MonthlyRevenuePoint;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

public class MonthlyLineChartView extends View {

    private final Paint axisPaint  = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Paint gridPaint  = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Paint linePaint  = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Paint pointPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Paint textPaint  = new Paint(Paint.ANTI_ALIAS_FLAG);

    // Dashed prediction line
    private final Paint dashLinePaint  = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Paint dashPointPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Paint dashLabelPaint = new Paint(Paint.ANTI_ALIAS_FLAG);

    private List<MonthlyRevenuePoint> points = new ArrayList<>();

    // Predicted point: revenue value + month label (e.g. "08/2026")
    private double predictedRevenue  = -1;
    private String predictedMonthLabel = null;

    public MonthlyLineChartView(Context context) {
        super(context);
        init();
    }

    public MonthlyLineChartView(Context context, @Nullable AttributeSet attrs) {
        super(context, attrs);
        init();
    }

    public MonthlyLineChartView(Context context, @Nullable AttributeSet attrs, int defStyleAttr) {
        super(context, attrs, defStyleAttr);
        init();
    }

    private void init() {
        axisPaint.setColor(Color.parseColor("#CFD8DC"));
        axisPaint.setStrokeWidth(dp(1));

        gridPaint.setColor(Color.parseColor("#ECEFF1"));
        gridPaint.setStrokeWidth(dp(1));

        linePaint.setColor(Color.parseColor("#1565C0"));
        linePaint.setStrokeWidth(dp(2.5f));
        linePaint.setStyle(Paint.Style.STROKE);

        pointPaint.setColor(Color.parseColor("#0D47A1"));
        pointPaint.setStyle(Paint.Style.FILL);

        textPaint.setColor(Color.parseColor("#607D8B"));
        textPaint.setTextSize(dp(11));

        // Dashed orange line for AI prediction
        dashLinePaint.setColor(Color.parseColor("#F57C00"));
        dashLinePaint.setStrokeWidth(dp(2f));
        dashLinePaint.setStyle(Paint.Style.STROKE);
        dashLinePaint.setPathEffect(new DashPathEffect(new float[]{dp(8), dp(4)}, 0));

        dashPointPaint.setColor(Color.parseColor("#FF9800"));
        dashPointPaint.setStyle(Paint.Style.FILL);

        dashLabelPaint.setColor(Color.parseColor("#E65100"));
        dashLabelPaint.setTextSize(dp(11));
        dashLabelPaint.setFakeBoldText(true);
    }

    public void setData(List<MonthlyRevenuePoint> data) {
        points = (data == null) ? new ArrayList<>() : data;
        invalidate();
    }

    /** Pass the AI-predicted revenue for the next month so it is drawn as a dashed extension. */
    public void setPrediction(double revenue, String monthLabel) {
        predictedRevenue = revenue;
        predictedMonthLabel = monthLabel;
        invalidate();
    }

    public void clearPrediction() {
        predictedRevenue = -1;
        predictedMonthLabel = null;
        invalidate();
    }

    @Override
    protected void onDraw(Canvas canvas) {
        super.onDraw(canvas);

        if (points == null || points.isEmpty()) return;

        // increase left margin so Y labels can be drawn to the left without clipping
        float left   = dp(40);
        float right  = getWidth() - dp(12);
        // reserve extra space at top for large Y labels (e.g. "1.2B")
        float textHeight = Math.abs(textPaint.ascent()) + Math.abs(textPaint.descent());
        float top    = dp(8) + textHeight; // move top down by text height
        // reduce bottom slightly to shorten chart height a bit and avoid month labels clipping
        float bottom = getHeight() - dp(36) - textHeight/2f;

        if (right <= left || bottom <= top) return;

        // Whether we have a valid prediction to draw
        boolean hasPrediction = predictedRevenue >= 0 && predictedMonthLabel != null;

        // Total columns = historical + 1 prediction slot (if present)
        int n = points.size();
        int totalSlots = hasPrediction ? n + 1 : n;

        // Compute max across historical + prediction
        double max = 1.0;
        for (MonthlyRevenuePoint p : points) {
            if (p != null && p.revenue > max) max = p.revenue;
        }
        if (hasPrediction && predictedRevenue > max) max = predictedRevenue;

        // Axes
        canvas.drawLine(left, bottom, right, bottom, axisPaint);
        canvas.drawLine(left, top, left, bottom, axisPaint);

        // Horizontal grid
        for (int i = 1; i <= 4; i++) {
            float y = bottom - ((bottom - top) * i / 5f);
            canvas.drawLine(left, y, right, y, gridPaint);
        }

        // Draw Y-axis labels (5 ticks including 0 and max)
        textPaint.setTextAlign(Paint.Align.LEFT);
        int ticks = 5;
        for (int i = 0; i <= ticks; i++) {
            float y = bottom - ((bottom - top) * i / (float) ticks);
            double value = (i == 0) ? 0 : (max * i / (double) ticks);
            String lbl = formatShortNumber(value);
            // draw label to the left of axis (outside plot area)
            textPaint.setTextAlign(Paint.Align.RIGHT);
            float tx = left - dp(8);
            canvas.drawText(lbl, tx, y + dp(4), textPaint);
            textPaint.setTextAlign(Paint.Align.LEFT); // restore
        }

        float stepX = (totalSlots <= 1) ? 0 : (right - left) / (totalSlots - 1);

        // --- Draw historical line ---
        Path histPath = new Path();
        for (int i = 0; i < n; i++) {
            MonthlyRevenuePoint p = points.get(i);
            double rev = (p == null) ? 0 : p.revenue;
            float x = left + (i * stepX);
            float y = (float) (bottom - (rev / max) * (bottom - top));
            if (i == 0) histPath.moveTo(x, y); else histPath.lineTo(x, y);
        }
        canvas.drawPath(histPath, linePaint);

        // Historical dots + month labels
        for (int i = 0; i < n; i++) {
            MonthlyRevenuePoint p = points.get(i);
            double rev = (p == null) ? 0 : p.revenue;
            float x = left + (i * stepX);
            float y = (float) (bottom - (rev / max) * (bottom - top));
            canvas.drawCircle(x, y, dp(3.2f), pointPaint);

            String label = formatMonthLabel((p == null) ? null : p.month);
            float tw = textPaint.measureText(label);
            canvas.drawText(label, x - tw / 2f, getHeight() - dp(8), textPaint);
        }

        // --- Draw prediction dashed extension ---
        if (hasPrediction) {
            // Connect last historical point to prediction point
            MonthlyRevenuePoint last = points.get(n - 1);
            double lastRev = (last == null) ? 0 : last.revenue;
            float x0 = left + ((n - 1) * stepX);
            float y0 = (float) (bottom - (lastRev / max) * (bottom - top));
            float x1 = left + (n * stepX);
            float y1 = (float) (bottom - (predictedRevenue / max) * (bottom - top));

            Path dashPath = new Path();
            dashPath.moveTo(x0, y0);
            dashPath.lineTo(x1, y1);
            canvas.drawPath(dashPath, dashLinePaint);

            // Prediction dot (larger, filled orange)
            canvas.drawCircle(x1, y1, dp(4.5f), dashPointPaint);

            // Prediction month label
            String predLabel = formatMonthLabel(predictedMonthLabel);
            float tw = dashLabelPaint.measureText(predLabel);
            canvas.drawText(predLabel, x1 - tw / 2f, getHeight() - dp(8), dashLabelPaint);
        }
    }

    private String formatShortNumber(double value) {
        double absVal = Math.abs(value);
        String sign = value < 0 ? "-" : "";
        if (absVal >= 1_000_000_000) {
            double v = value / 1_000_000_000.0;
            return String.format(Locale.getDefault(), "%s%.1fB", sign, roundMaybe(v));
        } else if (absVal >= 1_000_000) {
            double v = value / 1_000_000.0;
            return String.format(Locale.getDefault(), "%s%.1fM", sign, roundMaybe(v));
        } else if (absVal >= 1_000) {
            double v = value / 1_000.0;
            return String.format(Locale.getDefault(), "%s%.1fK", sign, roundMaybe(v));
        } else {
            return String.format(Locale.getDefault(), "%,.0f", value);
        }
    }

    private double roundMaybe(double v) {
        // If >=10 keep one decimal only when necessary
        if (v >= 10) return Math.floor(v * 10) / 10.0;
        return Math.round(v * 10) / 10.0;
    }

    private String formatMonthLabel(String source) {
        if (source == null || source.isEmpty()) return "-";
        String[] parts = source.split("/");
        return parts.length >= 2 ? parts[0] : source;
    }

    private float dp(float value) {
        return value * getResources().getDisplayMetrics().density;
    }
}