package com.tayu.student;

import android.Manifest;
import android.content.Context;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import com.getcapacitor.*;
import com.getcapacitor.annotation.*;
import org.json.JSONArray;

@CapacitorPlugin(
    name = "SmsTransactions",
    permissions = { @Permission(alias = "sms", strings = { Manifest.permission.RECEIVE_SMS }) }
)
public class SmsTransactionsPlugin extends Plugin {
    @PluginMethod
    public void requestPermission(PluginCall call) {
        if (getPermissionState("sms") == PermissionState.GRANTED) {
            JSObject result = new JSObject(); result.put("granted", true); call.resolve(result); return;
        }
        requestPermissionForAlias("sms", call, "permissionResult");
    }

    @PermissionCallback
    private void permissionResult(PluginCall call) {
        JSObject result = new JSObject();
        result.put("granted", getPermissionState("sms") == PermissionState.GRANTED);
        call.resolve(result);
    }

    @PluginMethod
    public void getPending(PluginCall call) {
        Context c = getContext();
        if (c.checkSelfPermission(Manifest.permission.RECEIVE_SMS) != PackageManager.PERMISSION_GRANTED) {
            call.reject("SMS permission has not been granted"); return;
        }
        SharedPreferences prefs = c.getSharedPreferences("tayu_sms_transactions", Context.MODE_PRIVATE);
        try {
            JSObject result = new JSObject();
            result.put("transactions", new JSONArray(prefs.getString("pending", "[]")));
            call.resolve(result);
        } catch (Exception e) { call.reject("Could not read pending transactions", e); }
    }

    @PluginMethod
    public void removePending(PluginCall call) {
        String id = call.getString("id");
        if (id == null) { call.reject("Transaction id is required"); return; }
        SharedPreferences prefs = getContext().getSharedPreferences("tayu_sms_transactions", Context.MODE_PRIVATE);
        try {
            JSONArray old = new JSONArray(prefs.getString("pending", "[]"));
            JSONArray next = new JSONArray();
            for (int i=0; i<old.length(); i++) {
                org.json.JSONObject item = old.optJSONObject(i);
                if (item != null && !id.equals(item.optString("id"))) next.put(item);
            }
            prefs.edit().putString("pending", next.toString()).apply();
            call.resolve();
        } catch (Exception e) { call.reject("Could not update pending transactions", e); }
    }
}
