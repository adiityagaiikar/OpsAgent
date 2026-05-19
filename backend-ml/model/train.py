import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestRegressor
import joblib
import os

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.path.join(BASE_DIR, "../data")

# Load datasets
train = pd.read_csv(os.path.join(DATA_DIR, "train.csv"))
features = pd.read_csv(os.path.join(DATA_DIR, "features.csv"))
stores = pd.read_csv(os.path.join(DATA_DIR, "stores.csv"))

# Convert Date columns
train["Date"] = pd.to_datetime(train["Date"])
features["Date"] = pd.to_datetime(features["Date"])

# Replace NA strings with actual NaN
features = features.replace("NA", np.nan)

# Merge datasets
df = train.merge(features, on=["Store", "Date", "IsHoliday"], how="left")
df = df.merge(stores, on="Store", how="left")

# Convert numeric columns properly
numeric_cols = ["Temperature", "Fuel_Price", "CPI", "Unemployment"]
for col in numeric_cols:
    df[col] = pd.to_numeric(df[col], errors="coerce")

# Fill missing values with median 
for col in numeric_cols:
    df[col] = df[col].fillna(df[col].median())


# Sort by Store + Dept + Date
df = df.sort_values(["Store", "Dept", "Date"])

# Feature Engineering
df["week"] = df["Date"].dt.isocalendar().week.astype(int)
df["month"] = df["Date"].dt.month
df["year"] = df["Date"].dt.year

# Rolling features (important: group by Store + Dept)
df["rolling_4"] = df.groupby(["Store", "Dept"])["Weekly_Sales"].transform(lambda x: x.rolling(4).mean())
df["rolling_8"] = df.groupby(["Store", "Dept"])["Weekly_Sales"].transform(lambda x: x.rolling(8).mean())

df = df.dropna()

# Encode store type
df = pd.get_dummies(df, columns=["Type"], drop_first=True)

# Feature selection
features = [
    "Store",
    "Dept",
    "Size",
    "week",
    "month",
    "year",
    "rolling_4",
    "rolling_8",
    "Temperature",
    "Fuel_Price",
    "CPI",
    "Unemployment"
]

X = df[features]
y = df["Weekly_Sales"]

# Train model
model = RandomForestRegressor(n_estimators=120, random_state=42, n_jobs=-1)
model.fit(X, y)

# Save model
joblib.dump(model, os.path.join(BASE_DIR, "model.pkl"))

print("Model trained successfully.")
