FRAUD_SCENARIOS = {

    "midnight_drainer": {
        "description": "High-value round transfer at 2 AM from new device",
        "signals": {
            "amount": 50000.0,
            "is_round_number": True,
            "recipient_type": "new",
            "otp_entry_time_sec": 1.2,
            "is_new_device": True,
            "liquidity_ratio": 0.20,
            "hour": 2,
            "is_new_recipient": True,
        }
    },

    "coerced_otp": {
        "description": "OTP entered too fast (possible social engineering)",
        "signals": {
            "amount": 25000.0,
            "is_round_number": False,
            "recipient_type": "new",
            "otp_entry_time_sec": 1.8,
            "is_new_device": False,
            "liquidity_ratio": 0.50,
            "hour": 14,
            "is_new_recipient": True,
        }
    },

    "account_takeover": {
        "description": "Early-morning high-value transfer from new device",
        "signals": {
            "amount": 80000.0,
            "is_round_number": True,
            "recipient_type": "new",
            "otp_entry_time_sec": 2.0,
            "is_new_device": True,
            "liquidity_ratio": 0.15,
            "hour": 4,
            "is_new_recipient": True,
        }
    },

    "liquidation_paradox": {
        "description": "Large but legitimate withdrawal",
        "signals": {
            "amount": 120000.0,
            "is_round_number": False,
            "recipient_type": "known",
            "otp_entry_time_sec": 14.0,
            "is_new_device": False,
            "liquidity_ratio": 0.85,
            "hour": 11,
            "is_new_recipient": False,
        }
    },

    "low_value_probe": {
        "description": "Small probe transaction before attack",
        "signals": {
            "amount": 1999.0,
            "is_round_number": False,
            "recipient_type": "new",
            "otp_entry_time_sec": 1.5,
            "is_new_device": True,
            "liquidity_ratio": 0.60,
            "hour": 13,
            "is_new_recipient": True,
        }
    },

    "round_number_pattern": {
        "description": "Frequent round number usage spike",
        "signals": {
            "amount": 30000.0,
            "is_round_number": True,
            "recipient_type": "known",
            "otp_entry_time_sec": 7.0,
            "is_new_device": False,
            "liquidity_ratio": 0.55,
            "hour": 16,
            "is_new_recipient": False,
        }
    },

    "night_new_recipient": {
        "description": "Late night payment to new recipient",
        "signals": {
            "amount": 10000.0,
            "is_round_number": True,
            "recipient_type": "new",
            "otp_entry_time_sec": 5.0,
            "is_new_device": False,
            "liquidity_ratio": 0.45,
            "hour": 1,
            "is_new_recipient": True,
        }
    },

    "device_switch_attack": {
        "description": "New device mid-day with high amount",
        "signals": {
            "amount": 45000.0,
            "is_round_number": False,
            "recipient_type": "known",
            "otp_entry_time_sec": 6.0,
            "is_new_device": True,
            "liquidity_ratio": 0.40,
            "hour": 13,
            "is_new_recipient": False,
        }
    },

    "fast_otp_small_amount": {
        "description": "Very fast OTP entry for small amount",
        "signals": {
            "amount": 3500.0,
            "is_round_number": False,
            "recipient_type": "known",
            "otp_entry_time_sec": 1.0,
            "is_new_device": False,
            "liquidity_ratio": 0.30,
            "hour": 12,
            "is_new_recipient": False,
        }
    },

    "liquidity_drain": {
        "description": "High liquidity + large transfer",
        "signals": {
            "amount": 70000.0,
            "is_round_number": False,
            "recipient_type": "new",
            "otp_entry_time_sec": 3.0,
            "is_new_device": True,
            "liquidity_ratio": 0.95,
            "hour": 10,
            "is_new_recipient": True,
        }
    },

    "early_morning_transfer": {
        "description": "Unusual early morning transaction",
        "signals": {
            "amount": 9000.0,
            "is_round_number": False,
            "recipient_type": "known",
            "otp_entry_time_sec": 8.0,
            "is_new_device": False,
            "liquidity_ratio": 0.35,
            "hour": 5,
            "is_new_recipient": False,
        }
    },

    "high_value_known": {
        "description": "High amount but known recipient",
        "signals": {
            "amount": 65000.0,
            "is_round_number": True,
            "recipient_type": "known",
            "otp_entry_time_sec": 10.0,
            "is_new_device": False,
            "liquidity_ratio": 0.50,
            "hour": 18,
            "is_new_recipient": False,
        }
    },


    "sudden_spike": {"description": "Sudden jump in amount",
        "signals": {"amount": 85000.0,"is_round_number": True,"recipient_type": "new","otp_entry_time_sec": 2.0,"is_new_device": True,"liquidity_ratio": 0.25,"hour": 9,"is_new_recipient": True}},
    
    "evening_attack": {"description": "Evening fraud attempt",
        "signals": {"amount": 40000.0,"is_round_number": False,"recipient_type": "new","otp_entry_time_sec": 3.0,"is_new_device": False,"liquidity_ratio": 0.60,"hour": 20,"is_new_recipient": True}},

    "low_liquidity_high_amount": {"description": "Low liquidity but high transfer",
        "signals": {"amount": 60000.0,"is_round_number": True,"recipient_type": "known","otp_entry_time_sec": 9.0,"is_new_device": False,"liquidity_ratio": 0.10,"hour": 11,"is_new_recipient": False}},

    "normal_midday": {"description": "Normal transaction",
        "signals": {"amount": 5000.0,"is_round_number": False,"recipient_type": "known","otp_entry_time_sec": 7.0,"is_new_device": False,"liquidity_ratio": 0.40,"hour": 14,"is_new_recipient": False}},

    "new_device_small_amount": {"description": "New device small transfer",
        "signals": {"amount": 2000.0,"is_round_number": False,"recipient_type": "known","otp_entry_time_sec": 6.0,"is_new_device": True,"liquidity_ratio": 0.30,"hour": 16,"is_new_recipient": False}},

    "high_freq_round": {"description": "Repeated round usage",
        "signals": {"amount": 10000.0,"is_round_number": True,"recipient_type": "known","otp_entry_time_sec": 5.0,"is_new_device": False,"liquidity_ratio": 0.50,"hour": 17,"is_new_recipient": False}},

    "late_evening_known": {"description": "Late known payment",
        "signals": {"amount": 8000.0,"is_round_number": False,"recipient_type": "known","otp_entry_time_sec": 7.5,"is_new_device": False,"liquidity_ratio": 0.45,"hour": 22,"is_new_recipient": False}},

    "burst_attack": {"description": "High burst attack pattern",
        "signals": {"amount": 92000.0,"is_round_number": True,"recipient_type": "new","otp_entry_time_sec": 1.5,"is_new_device": True,"liquidity_ratio": 0.20,"hour": 3,"is_new_recipient": True}},

    "mild_anomaly": {"description": "Slight behavioral drift",
        "signals": {"amount": 12000.0,"is_round_number": False,"recipient_type": "known","otp_entry_time_sec": 6.0,"is_new_device": False,"liquidity_ratio": 0.50,"hour": 21,"is_new_recipient": False}},

    "night_probe": {"description": "Small probe at night",
        "signals": {"amount": 1500.0,"is_round_number": False,"recipient_type": "new","otp_entry_time_sec": 2.0,"is_new_device": True,"liquidity_ratio": 0.70,"hour": 2,"is_new_recipient": True}},

    "device_flip": {"description": "Device change anomaly",
        "signals": {"amount": 20000.0,"is_round_number": False,"recipient_type": "known","otp_entry_time_sec": 5.5,"is_new_device": True,"liquidity_ratio": 0.40,"hour": 15,"is_new_recipient": False}},

    "morning_safe": {"description": "Typical safe morning txn",
        "signals": {"amount": 4000.0,"is_round_number": False,"recipient_type": "known","otp_entry_time_sec": 9.0,"is_new_device": False,"liquidity_ratio": 0.35,"hour": 10,"is_new_recipient": False}},

    "extreme_liquidity": {"description": "Very high liquidity transfer",
        "signals": {"amount": 95000.0,"is_round_number": False,"recipient_type": "new","otp_entry_time_sec": 2.5,"is_new_device": True,"liquidity_ratio": 0.98,"hour": 12,"is_new_recipient": True}},

    "odd_hour_known": {"description": "Odd hour but known",
        "signals": {"amount": 6000.0,"is_round_number": False,"recipient_type": "known","otp_entry_time_sec": 8.0,"is_new_device": False,"liquidity_ratio": 0.40,"hour": 3,"is_new_recipient": False}},

    "suspicious_combo": {"description": "Multiple weak signals combined",
        "signals": {"amount": 18000.0,"is_round_number": True,"recipient_type": "new","otp_entry_time_sec": 3.5,"is_new_device": False,"liquidity_ratio": 0.65,"hour": 23,"is_new_recipient": True}},

    "clean_behavior": {"description": "Fully normal pattern",
        "signals": {"amount": 3000.0,"is_round_number": False,"recipient_type": "known","otp_entry_time_sec": 8.5,"is_new_device": False,"liquidity_ratio": 0.30,"hour": 15,"is_new_recipient": False}},

    "weekend_spike": {"description": "Weekend unusual spike",
        "signals": {"amount": 70000.0,"is_round_number": True,"recipient_type": "new","otp_entry_time_sec": 2.2,"is_new_device": True,"liquidity_ratio": 0.45,"hour": 18,"is_new_recipient": True}},

    "shadow_transfer": {"description": "Hidden low-profile transfer",
        "signals": {"amount": 4800.0,"is_round_number": False,"recipient_type": "new","otp_entry_time_sec": 4.0,"is_new_device": True,"liquidity_ratio": 0.55,"hour": 19,"is_new_recipient": True}}
}