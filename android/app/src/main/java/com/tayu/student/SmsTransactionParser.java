package com.tayu.student;

import java.util.Locale;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

final class SmsTransactionParser {
    static final class Parsed {
        final String id, title, type, date;
        final double amount;
        Parsed(String id, String title, String type, double amount, String date) {
            this.id=id; this.title=title; this.type=type; this.amount=amount; this.date=date;
        }
    }

    static Parsed parse(String sender, String body, long timestamp) {
        if (body == null) return null;
        String s = body.toLowerCase(Locale.ROOT);
        if (s.matches("(?s).*\\b(otp|one time password|verification code|promo|offer|cashback offer|win a|loan offer)\\b.*")) return null;
        boolean debit = s.matches("(?s).*(debited|spent|paid|payment of|sent rs|sent inr|withdrawn|purchase of|upi txn).*");
        boolean credit = s.matches("(?s).*(credited|received|deposited|refund of|added to your account).*");
        if (!debit && !credit) return null;
        Matcher m = Pattern.compile("(?i)(?:INR|Rs\\.?|₹)\\s*([0-9,]+(?:\\.[0-9]{1,2})?)|([0-9,]+(?:\\.[0-9]{1,2})?)\\s*(?:INR|Rs\\.?|₹)").matcher(body);
        if (!m.find()) return null;
        String raw = m.group(1) != null ? m.group(1) : m.group(2);
        double amount;
        try { amount = Double.parseDouble(raw.replace(",", "")); } catch (Exception e) { return null; }
        if (amount <= 0 || amount > 100000000) return null;
        String title = "Bank transaction";
        Matcher to = Pattern.compile("(?i)(?:to|at|from)\\s+([A-Za-z0-9 .@_-]{2,32})").matcher(body);
        if (to.find()) title = to.group(1).trim().replaceAll("[. ]+$", "");
        String id = Integer.toHexString((sender + "|" + timestamp + "|" + amount).hashCode());
        java.text.SimpleDateFormat fmt = new java.text.SimpleDateFormat("yyyy-MM-dd", Locale.US);
        return new Parsed(id, title, debit ? "expense" : "income", amount, fmt.format(new java.util.Date(timestamp)));
    }
}
