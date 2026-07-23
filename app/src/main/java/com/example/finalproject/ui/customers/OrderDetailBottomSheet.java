package com.example.finalproject.ui.customers;

import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.Button;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.fragment.app.FragmentActivity;

import com.example.finalproject.R;
import android.util.Log;
import com.example.finalproject.model.Order;
import com.google.android.material.bottomsheet.BottomSheetDialogFragment;

public class OrderDetailBottomSheet extends BottomSheetDialogFragment {

    public static OrderDetailBottomSheet newInstance(Order o) {
        OrderDetailBottomSheet f = new OrderDetailBottomSheet();
        Bundle b = new Bundle();
        b.putInt("order_id", o.id);
        b.putString("order_code", o.orderCode != null ? o.orderCode : "");
        b.putString("customer_name", o.customerName != null ? o.customerName : "");
        // Order model does not include numeric customerId; pass phone instead if available
        b.putString("customer_phone", o.customerPhone != null ? o.customerPhone : "");
        b.putString("car_model", o.carModel != null ? o.carModel : "");
        b.putString("car_variant", o.carVariant != null ? o.carVariant : "");
        b.putDouble("final_price", o.finalPrice);
        b.putString("status", o.status != null ? o.status : "");
        f.setArguments(b);
        return f;
    }

    @Nullable
    @Override
    public View onCreateView(@NonNull LayoutInflater inflater, @Nullable ViewGroup container, @Nullable Bundle savedInstanceState) {
        return inflater.inflate(R.layout.fragment_order_detail, container, false);
    }

    @Override
    public void onViewCreated(@NonNull View view, @Nullable Bundle savedInstanceState) {
        super.onViewCreated(view, savedInstanceState);
        Bundle a = requireArguments();
        Log.d("OrderDetailBS", "bundle=" + a);
        String code = a.getString("order_code", "");
        String cname = a.getString("customer_name", "");
        int cid = a.getInt("customer_id", 0);
        String cphone = a.getString("customer_phone", "");
        String car = a.getString("car_model", "") + (a.getString("car_variant", "").isEmpty() ? "" : " " + a.getString("car_variant", ""));
        double price = a.getDouble("final_price", 0);
        String status = a.getString("status", "");

        ((TextView) view.findViewById(R.id.tv_detail_order_code)).setText(code);
        ((TextView) view.findViewById(R.id.tv_detail_customer)).setText("KH: " + cname);
        ((TextView) view.findViewById(R.id.tv_detail_car)).setText("Xe: " + car.trim());
        ((TextView) view.findViewById(R.id.tv_detail_price)).setText("Giá: " + String.format("%,.0f ₫", price));
        ((TextView) view.findViewById(R.id.tv_detail_status)).setText("Trạng thái: " + mapStatus(status));

        Button btn = view.findViewById(R.id.btn_view_customer);
        btn.setOnClickListener(v -> {
            Log.d("OrderDetailBS", "btn_view_customer clicked, cname=" + cname + ", cphone=" + cphone);
            try {
                FragmentActivity act = null;
                if (getActivity() instanceof FragmentActivity) {
                    act = (FragmentActivity) getActivity();
                } else {
                    android.content.Context ctx = v.getContext();
                    while (ctx instanceof android.content.ContextWrapper) {
                        if (ctx instanceof FragmentActivity) {
                            act = (FragmentActivity) ctx;
                            break;
                        }
                        ctx = ((android.content.ContextWrapper) ctx).getBaseContext();
                    }
                }
                if (act != null) {
                    Log.d("OrderDetailBS", "creating CustomerDetailBottomSheet");
                    CustomerDetailBottomSheet sheet = CustomerDetailBottomSheet.newInstance(0, cname, cphone);
                    Log.d("OrderDetailBS", "about to show customer sheet, fm=" + act.getSupportFragmentManager());
                    sheet.show(act.getSupportFragmentManager(), "customer_detail");
                    Log.d("OrderDetailBS", "show returned");
                } else {
                    Log.d("OrderDetailBS", "unable to obtain FragmentActivity from context");
                }
            } catch (Exception ex) {
                Log.e("OrderDetailBS", "error showing CustomerDetailBottomSheet", ex);
            }
        });
    }

    private String mapStatus(String status) {
        if (status == null) return "—";
        switch (status) {
            case "pending":    return getString(R.string.order_status_pending);
            case "confirmed":  return getString(R.string.order_status_confirmed);
            case "processing": return getString(R.string.order_status_processing);
            case "delivered":  return getString(R.string.order_status_delivered);
            case "cancelled":  return getString(R.string.order_status_cancelled);
            default: return status;
        }
    }
}
