package com.tayu.student;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(SmsTransactionsPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
