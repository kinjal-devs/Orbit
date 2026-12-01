package com.orbit.collegecompanion;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(OrbitNotificationsPlugin.class);
        super.onCreate(savedInstanceState);
    }
}