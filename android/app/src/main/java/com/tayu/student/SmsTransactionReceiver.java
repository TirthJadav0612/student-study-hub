package com.tayu.student;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.provider.Telephony;
import android.telephony.SmsMessage;
import org.json.JSONArray;
import org.json.JSONObject;

public class SmsTransactionReceiver extends BroadcastReceiver {
    private static final String PREFS = "tayu_sms_transactions";
    private static final String KEY = "pending";

    @Override public void onReceive(Context context, Intent intent) {
        if (!Telephony.Sms.Intents.SMS_RECEIVED_ACTION.equals(intent.getAction())) return;
        SharedPreferences prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        JSONArray pending;
        try { pending = new JSONArray(prefs.getString(KEY, "[]")); } catch (Exception e) { pending = new JSONArray(); }
        SmsMessage[] messages = Telephony.Sms.Intents.getMessagesFromIntent(intent);
        if (messages == null) return;
        for (SmsMessage sms : messages) {
            if (sms == null) continue;
            SmsTransactionParser.Parsed p = SmsTransactionParser.parse(sms.getOriginatingAddress(), sms.getMessageBody(), sms.getTimestampMillis());
            if (p == null) continue;
            boolean duplicate = false;
            for (int i=0; i<pending.length(); i++) {
                JSONObject old = pending.optJSONObject(i);
                if (old != null && p.id.equals(old.optString("id"))) { duplicate = true; break; }
            }
            if (duplicate) continue;
            try {
                JSONObject item = new JSONObject();
                item.put("id", p.id); item.put("title", p.title); item.put("type", p.type);
                item.put("amount", p.amount); item.put("date", p.date);
                pending.put(item);
            } catch (Exception ignored) {}
        }
        while (pending.length() > 100) {
            JSONArray trimmed = new JSONArray();
            for (int i=pending.length()-100; i<pending.length(); i++) trimmed.put(pending.opt(i));
            pending = trimmed;
        }
        prefs.edit().putString(KEY, pending.toString()).apply();
    }
}
