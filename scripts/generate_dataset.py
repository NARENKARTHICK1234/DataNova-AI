"""
DataNova AI - Synthetic Retail & E-Commerce Dataset Generator
Generates realistic Indian retail transaction dataset with controlled data quality issues.
"""

import os
import random
import numpy as np
import pandas as pd
from datetime import datetime, timedelta

def generate_datasets(num_records=10500, seed=42):
    random.seed(seed)
    np.random.seed(seed)
    
    os.makedirs("data", exist_ok=True)
    os.makedirs("scripts", exist_ok=True)
    
    first_names = [
        "Aarav", "Vivaan", "Aditya", "Vihaan", "Arjun", "Sai", "Reyansh", "Ayaan", "Krishna", "Ishaan",
        "Shaurya", "Atharv", "Advik", "Pranav", "Advaith", "Dhruv", "Kabir", "Ritvik", "Darsh", "Kian",
        "Diya", "Saanvi", "Ananya", "Aadhya", "Pari", "Chiara", "Riya", "Anvi", "Navya", "Angel",
        "Myra", "Sara", "Isha", "Kavya", "Ahana", "Avani", "Prisha", "Khushi", "Anushka", "Rhea",
        "Rohan", "Vikram", "Neha", "Pooja", "Rahul", "Priya", "Amit", "Sneha", "Karan", "Deepika"
    ]
    last_names = [
        "Sharma", "Verma", "Patel", "Gupta", "Singh", "Kumar", "Iyer", "Nair", "Reddy", "Rao",
        "Mehta", "Joshi", "Bose", "Chatterjee", "Das", "Banerjee", "Mukherjee", "Sen", "Dutta", "Ghosh",
        "Pillai", "Menon", "Bhat", "Deshmukh", "Kulkarni", "Patil", "Chavan", "Pawar", "Shinde", "Jadhav"
    ]
    
    cities_states = [
        ("Mumbai", "Maharashtra", "West"),
        ("Pune", "Maharashtra", "West"),
        ("Nagpur", "Maharashtra", "West"),
        ("Bengaluru", "Karnataka", "South"),
        ("Mysuru", "Karnataka", "South"),
        ("Chennai", "Tamil Nadu", "South"),
        ("Coimbatore", "Tamil Nadu", "South"),
        ("Hyderabad", "Telangana", "South"),
        ("Warangal", "Telangana", "South"),
        ("Delhi", "Delhi", "North"),
        ("New Delhi", "Delhi", "North"),
        ("Jaipur", "Rajasthan", "North"),
        ("Udaipur", "Rajasthan", "North"),
        ("Lucknow", "Uttar Pradesh", "North"),
        ("Kolkata", "West Bengal", "East"),
        ("Bhubaneswar", "Odisha", "East"),
        ("Patna", "Bihar", "East"),
        ("Ahmedabad", "Gujarat", "West"),
        ("Surat", "Gujarat", "West"),
        ("Bhopal", "Madhya Pradesh", "Central"),
        ("Indore", "Madhya Pradesh", "Central")
    ]
    
    categories_products = {
        "Electronics": [
            ("Noise-Cancelling Headphones", 4999.0),
            ("Smart Fitness Watch", 3499.0),
            ("Wireless Bluetooth Earbuds", 1999.0),
            ("Mechanical Gaming Keyboard", 4299.0),
            ("Fast USB-C Power Bank 20000mAh", 1799.0),
            ("Full HD Webcam 1080p", 2499.0),
            ("Ultra-Slim Wireless Mouse", 899.0),
            ("Smart LED Desk Lamp", 1299.0)
        ],
        "Clothing": [
            ("Men's Slim Fit Cotton Shirt", 1299.0),
            ("Women's Embroidered Kurti", 1599.0),
            ("Classic Denim Jeans", 2199.0),
            ("Breathable Running Shoes", 2899.0),
            ("Casual Graphic T-Shirt", 699.0),
            ("Pure Silk Traditional Saree", 4599.0),
            ("Sports Track Pants", 999.0),
            ("Lightweight Winter Jacket", 3299.0)
        ],
        "Home & Kitchen": [
            ("Stainless Steel Cookware Set", 3899.0),
            ("Electric Kettle 1.8L", 1199.0),
            ("Air Fryer 4.5L Digital", 5499.0),
            ("Microfiber Bedsheet Set", 1299.0),
            ("Non-Stick Induction Pan", 899.0),
            ("Hand Blender with Whisker", 1499.0),
            ("Insulated Water Bottle 1L", 749.0),
            ("Ceramic Coffee Mug Set", 649.0)
        ],
        "Beauty & Health": [
            ("Organic Face Serum Vitamin C", 799.0),
            ("Natural Moisturizing Lotion", 499.0),
            ("Ayurvedic Herbal Hair Oil", 399.0),
            ("Digital Weighing Scale", 1199.0),
            ("Electric Sonic Toothbrush", 1899.0),
            ("Sunscreen Matte Finish SPF 50", 649.0)
        ],
        "Books & Stationery": [
            ("Data Science from Scratch Handbook", 999.0),
            ("Python Machine Learning Guide", 1249.0),
            ("Hardcover Dotted Journal", 499.0),
            ("Ergonomic Gel Pen Pack", 299.0),
            ("Financial Wisdom Bestseller", 599.0)
        ],
        "Sports & Fitness": [
            ("Eco-Friendly Yoga Mat 6mm", 999.0),
            ("Adjustable Dumbbell Pair 10kg", 2999.0),
            ("Skipping Speed Rope", 349.0),
            ("Resistance Bands Set of 5", 699.0),
            ("Gym Protein Shaker Bottle", 449.0)
        ]
    }
    
    customer_segments = ["Consumer", "Corporate", "Home Office", "Small Business"]
    payment_methods = ["UPI", "Credit Card", "Debit Card", "Net Banking", "Cash on Delivery"]
    order_statuses = ["Delivered", "Shipped", "Processing", "Cancelled", "Returned"]
    
    # Generate 1000 unique customers
    customers = []
    for i in range(1, 1201):
        c_id = f"CUST-{1000 + i}"
        fn = random.choice(first_names)
        ln = random.choice(last_names)
        age = int(np.random.normal(35, 11))
        age = max(18, min(75, age))
        seg = random.choice(customer_segments)
        customers.append((c_id, f"{fn} {ln}", age, seg))
    
    # Generate base clean transactions
    start_date = datetime(2024, 1, 1)
    end_date = datetime(2025, 12, 31)
    total_days = (end_date - start_date).days
    
    clean_records = []
    manifest_records = []
    
    p_id_counter = 1
    product_catalog = {}
    for cat, prods in categories_products.items():
        for pname, price in prods:
            pid = f"PROD-{100 + p_id_counter}"
            product_catalog[(cat, pname)] = (pid, price)
            p_id_counter += 1
            
    for i in range(1, num_records + 1):
        txn_id = f"TXN-{100000 + i}"
        ord_id = f"ORD-{50000 + (i // 2) + 1}"
        cust = random.choice(customers)
        
        # Date distribution with seasonal Q4 peak
        day_offset = random.randint(0, total_days)
        txn_date = start_date + timedelta(days=day_offset)
        
        cat = random.choice(list(categories_products.keys()))
        prod_tuple = random.choice(categories_products[cat])
        prod_name = prod_tuple[0]
        prod_id, base_price = product_catalog[(cat, prod_name)]
        
        qty = int(np.random.choice([1, 2, 3, 4, 5], p=[0.55, 0.25, 0.12, 0.05, 0.03]))
        disc = float(np.random.choice([0.0, 5.0, 10.0, 15.0, 20.0, 25.0], p=[0.30, 0.25, 0.20, 0.12, 0.08, 0.05]))
        
        sales_amt = round(qty * base_price * (1.0 - disc / 100.0), 2)
        pay_meth = random.choice(payment_methods)
        
        # Return probability higher for clothing
        status_weights = [0.72, 0.12, 0.06, 0.05, 0.05]
        if cat == "Clothing":
            status_weights = [0.65, 0.10, 0.05, 0.08, 0.12]
        ord_status = np.random.choice(order_statuses, p=status_weights)
        
        return_status = "Yes" if ord_status == "Returned" else ("Pending" if ord_status == "Processing" and random.random() < 0.05 else "No")
        
        geo = random.choice(cities_states)
        deliv_days = int(np.random.gamma(3, 1.2)) + 1
        deliv_days = min(14, max(1, deliv_days))
        
        # Rating based on status
        if ord_status == "Returned" or ord_status == "Cancelled":
            rating = round(random.choice([1.0, 1.5, 2.0, 2.5, 3.0]), 1)
        else:
            rating = round(np.random.choice([3.5, 4.0, 4.5, 5.0], p=[0.15, 0.35, 0.30, 0.20]), 1)
            
        clean_records.append({
            "transaction_id": txn_id,
            "order_id": ord_id,
            "customer_id": cust[0],
            "customer_name": cust[1],
            "customer_age": cust[2],
            "customer_segment": cust[3],
            "order_date": txn_date.strftime("%Y-%m-%d"),
            "product_id": prod_id,
            "product_name": prod_name,
            "product_category": cat,
            "quantity": qty,
            "unit_price": base_price,
            "discount_percentage": disc,
            "sales_amount": sales_amt,
            "payment_method": pay_meth,
            "order_status": ord_status,
            "city": geo[0],
            "state": geo[1],
            "region": geo[2],
            "delivery_days": deliv_days,
            "customer_rating": rating,
            "return_status": return_status
        })
    
    clean_df = pd.DataFrame(clean_records)
    clean_df.to_csv("data/reference_clean_dataset.csv", index=False)
    print(f"Generated clean reference dataset: {len(clean_df)} records")
    
    # Create Raw Dataset with deliberate corruptions
    raw_df = clean_df.copy()
    
    # 1. Exact Duplicate Records (~3.5% = ~360 duplicates)
    num_dupes = int(len(raw_df) * 0.035)
    dupe_indices = np.random.choice(raw_df.index, size=num_dupes, replace=False)
    dupe_rows = raw_df.loc[dupe_indices].copy()
    raw_df = pd.concat([raw_df, dupe_rows], ignore_index=True)
    for idx in dupe_indices:
        manifest_records.append({
            "transaction_id": clean_df.loc[idx, "transaction_id"],
            "issue_type": "Exact Duplicate",
            "column": "ALL",
            "injected_value": "Duplicated entire row",
            "original_value": "Original record"
        })
        
    # Convert numerical and string fields to object to allow NaN, formatting errors, strings
    raw_df["customer_age"] = raw_df["customer_age"].astype(object)
    raw_df["unit_price"] = raw_df["unit_price"].astype(object)
    raw_df["discount_percentage"] = raw_df["discount_percentage"].astype(object)
    raw_df["sales_amount"] = raw_df["sales_amount"].astype(object)
    raw_df["delivery_days"] = raw_df["delivery_days"].astype(object)
    raw_df["customer_rating"] = raw_df["customer_rating"].astype(object)
    raw_df["quantity"] = raw_df["quantity"].astype(object)
    
    # 2. Missing Values in various columns (~5-7% rate)
    missing_targets = {
        "customer_age": (0.05, [np.nan, None, "NULL", ""]),
        "customer_segment": (0.04, [np.nan, "Unknown", None, ""]),
        "order_date": (0.03, [np.nan, "N/A", ""]),
        "delivery_days": (0.06, [np.nan, None, -999, "NaN"]),
        "customer_rating": (0.07, [np.nan, "None", None, ""]),
        "payment_method": (0.03, [np.nan, "MISSING", None]),
        "city": (0.04, [np.nan, None, ""]),
        "discount_percentage": (0.05, [np.nan, None])
    }
    
    for col, (rate, null_markers) in missing_targets.items():
        sample_indices = np.random.choice(raw_df.index, size=int(len(raw_df) * rate), replace=False)
        for idx in sample_indices:
            orig = raw_df.at[idx, col]
            marker = random.choice(null_markers)
            raw_df.at[idx, col] = marker
            manifest_records.append({
                "transaction_id": raw_df.at[idx, "transaction_id"],
                "issue_type": "Missing Value",
                "column": col,
                "injected_value": str(marker),
                "original_value": str(orig)
            })
            
    # 3. Inconsistent Text and Whitespace Formatting (~6%)
    cat_typos = {
        "Electronics": ["electronics", "ELECTRONICS", "  Electronics  ", "Electr0nics"],
        "Clothing": ["clothing", " CLOTHING", "Clothing "],
        "Home & Kitchen": ["home & kitchen", "HOME & KITCHEN", "Home&Kitchen", " Home & Kitchen "],
        "Beauty & Health": ["beauty & health", "Beauty & health ", "BEAUTY & HEALTH"],
        "Books & Stationery": ["books & stationery", "Books & Stationery  "],
        "Sports & Fitness": ["sports & fitness", "Sports & fitness "]
    }
    sample_indices = np.random.choice(raw_df.index, size=int(len(raw_df) * 0.08), replace=False)
    for idx in sample_indices:
        cat_val = raw_df.at[idx, "product_category"]
        if cat_val in cat_typos:
            new_val = random.choice(cat_typos[cat_val])
            raw_df.at[idx, "product_category"] = new_val
            manifest_records.append({
                "transaction_id": raw_df.at[idx, "transaction_id"],
                "issue_type": "Inconsistent Category / Whitespace",
                "column": "product_category",
                "injected_value": new_val,
                "original_value": cat_val
            })
            
    # City case & whitespace typos
    city_typos = {
        "Mumbai": ["mumbai", " Mumbai ", "MUMBAI"],
        "Bengaluru": ["bengaluru", "Bangalore", " Bengaluru "],
        "Delhi": ["delhi", " Delhi "],
        "New Delhi": ["new delhi", "NEW DELHI"],
        "Hyderabad": ["hyderabad", " Hyderabad "],
        "Kolkata": ["kolkata", "Calcutta"],
        "Chennai": ["chennai", "Madras", " Chennai "]
    }
    sample_indices = np.random.choice(raw_df.index, size=int(len(raw_df) * 0.06), replace=False)
    for idx in sample_indices:
        city_val = raw_df.at[idx, "city"]
        if city_val in city_typos:
            new_val = random.choice(city_typos[city_val])
            raw_df.at[idx, "city"] = new_val
            manifest_records.append({
                "transaction_id": raw_df.at[idx, "transaction_id"],
                "issue_type": "Inconsistent City Name",
                "column": "city",
                "injected_value": new_val,
                "original_value": str(city_val)
            })

    # 4. Mixed Date Formats (~8%)
    sample_indices = np.random.choice(raw_df.index, size=int(len(raw_df) * 0.08), replace=False)
    for idx in sample_indices:
        date_val = str(raw_df.at[idx, "order_date"])
        if date_val and date_val not in ["nan", "None", "N/A", ""]:
            try:
                dt = datetime.strptime(date_val, "%Y-%m-%d")
                format_choice = random.choice(["%d/%m/%Y", "%m-%d-%Y", "%d-%b-%Y", "%Y/%m/%d"])
                new_date_str = dt.strftime(format_choice)
                raw_df.at[idx, "order_date"] = new_date_str
                manifest_records.append({
                    "transaction_id": raw_df.at[idx, "transaction_id"],
                    "issue_type": "Inconsistent Date Format",
                    "column": "order_date",
                    "injected_value": new_date_str,
                    "original_value": date_val
                })
            except Exception:
                pass

    # 5. Currency Symbols and Formatted Strings in Unit Price (~7%)
    sample_indices = np.random.choice(raw_df.index, size=int(len(raw_df) * 0.07), replace=False)
    for idx in sample_indices:
        price_val = raw_df.at[idx, "unit_price"]
        if isinstance(price_val, (int, float)):
            fmt = random.choice([f"₹{price_val:,.2f}", f"Rs. {price_val}", f"INR {price_val}", f"₹ {price_val}"])
            raw_df.at[idx, "unit_price"] = fmt
            manifest_records.append({
                "transaction_id": raw_df.at[idx, "transaction_id"],
                "issue_type": "Currency Symbol In String",
                "column": "unit_price",
                "injected_value": fmt,
                "original_value": str(price_val)
            })

    # 6. Statistical Outliers & Extreme Invalid Values (~3%)
    # Outliers in sales_amount, delivery_days, customer_age, customer_rating, quantity
    sample_indices = np.random.choice(raw_df.index, size=150, replace=False)
    for idx in sample_indices:
        target = random.choice(["delivery_days", "customer_age", "customer_rating", "quantity", "discount_percentage"])
        orig = raw_df.at[idx, target]
        if target == "delivery_days":
            anom = random.choice([120, 180, -5, 250])
        elif target == "customer_age":
            anom = random.choice([-8, 142, 999, 130])
        elif target == "customer_rating":
            anom = random.choice([7.5, 9.0, -1.0, 10.0])
        elif target == "quantity":
            anom = random.choice([-2, -10, 85, 120])
        elif target == "discount_percentage":
            anom = random.choice([150.0, -20.0, 500.0])
        
        raw_df.at[idx, target] = anom
        manifest_records.append({
            "transaction_id": raw_df.at[idx, "transaction_id"],
            "issue_type": f"Statistical Outlier / Invalid Range ({target})",
            "column": target,
            "injected_value": str(anom),
            "original_value": str(orig)
        })

    # Extreme high-value purchases (legitimate extreme outliers)
    extreme_sales_indices = np.random.choice(raw_df.index, size=60, replace=False)
    for idx in extreme_sales_indices:
        raw_df.at[idx, "sales_amount"] = round(float(random.uniform(95000.0, 280000.0)), 2)
        manifest_records.append({
            "transaction_id": raw_df.at[idx, "transaction_id"],
            "issue_type": "Legitimate Extreme Value",
            "column": "sales_amount",
            "injected_value": str(raw_df.at[idx, "sales_amount"]),
            "original_value": "Bulk corporate order"
        })

    # Save raw dataset and manifest
    raw_df.to_csv("data/raw_retail_dataset.csv", index=False)
    manifest_df = pd.DataFrame(manifest_records)
    manifest_df.to_csv("data/corruption_manifest.csv", index=False)
    
    print(f"Successfully generated:")
    print(f"  - data/reference_clean_dataset.csv ({len(clean_df)} records)")
    print(f"  - data/raw_retail_dataset.csv ({len(raw_df)} records)")
    print(f"  - data/corruption_manifest.csv ({len(manifest_df)} documented issues)")

if __name__ == "__main__":
    generate_datasets()
