from fastapi import FastAPI
import joblib
import pandas as pd
from datetime import datetime
import numpy as np

app = FastAPI()

# Load trained model
model = joblib.load("model/model.pkl")
payment_model = joblib.load("model/payment_model.pkl")

# Load dataset once to simulate live rolling lookup
train = pd.read_csv("data/train.csv")
train["Date"] = pd.to_datetime(train["Date"])

# Precompute rolling values
train = train.sort_values(["Store", "Dept", "Date"])
train["rolling_4"] = train.groupby(["Store", "Dept"])["Weekly_Sales"].transform(lambda x: x.rolling(4).mean())
train["rolling_8"] = train.groupby(["Store", "Dept"])["Weekly_Sales"].transform(lambda x: x.rolling(8).mean())

train = train.dropna()

@app.get("/")
def home():
    return {"message": "OpsAgent Stock Risk Engine Running"}

from pydantic import BaseModel

class StockPredictionInput(BaseModel):
    store: int
    dept: int
    current_stock: int
    lead_time: int


@app.post("/predict-stock-risk")
def predict_stock_risk(data: StockPredictionInput):

    # Get latest rolling data for store + dept
    recent_data = train[(train["Store"] == data.store) & (train["Dept"] == data.dept)]

    if recent_data.empty:
        # Fallback to average if store/dept not found
        # return {"error": "Store or Dept not found in dataset"}
        recent_data = train # Use global average as fallback for demo

    latest = recent_data.iloc[-1]

    today = datetime.now()

    input_df = pd.DataFrame([{
        "Store": data.store,
        "Dept": data.dept,
        "Size": 150000,  # default safe size
        "week": today.isocalendar().week,
        "month": today.month,
        "year": today.year,
        "rolling_4": latest["rolling_4"],
        "rolling_8": latest["rolling_8"],
        "Temperature": 70,
        "Fuel_Price": 3.2,
        "CPI": 220,
        "Unemployment": 7.0
    }])

    predicted_weekly_sales = float(model.predict(input_df)[0])
    
    # Avoid division by zero
    if predicted_weekly_sales <= 0:
        predicted_weekly_sales = 0.1 

    predicted_daily_sales = predicted_weekly_sales / 7

    days_until_stockout = float(data.current_stock / predicted_daily_sales)

    alert = bool(days_until_stockout < data.lead_time)

    return {
        "predicted_weekly_sales": round(predicted_weekly_sales, 2),
        "days_until_stockout": round(days_until_stockout, 2),
        "alert": alert,
        "message": "Reorder Required" if alert else "Stock Levels Safe"
    }


@app.post("/predict-payment-risk")
def predict_payment_risk(
    invoice_amount: float,
    credit_score: float,
    past_delays: int,
    avg_payment_delay: float,
    days_past_due: int,
    supplier_type: int
):

    input_data = pd.DataFrame([{
        "invoice_amount": invoice_amount,
        "credit_score": credit_score,
        "past_delays": past_delays,
        "avg_payment_delay": avg_payment_delay,
        "days_past_due": days_past_due,
        "supplier_type": supplier_type
    }])

    probability = payment_model.predict_proba(input_data)[0][1]

    if probability < 0.3:
        risk_level = "Low Risk"
    elif probability < 0.7:
        risk_level = "Medium Risk"
    else:
        risk_level = "High Risk"

    return {
        "delay_probability": round(float(probability), 2),
        "risk_level": risk_level
    }


@app.post("/predict-staffing-risk")
def predict_staffing_risk(
    store: int,
    dept: int,
    available_staff: int,
    sales_capacity_per_staff: float = 12000
):

    # Get latest rolling values (same as inventory logic)
    recent_data = train[(train["Store"] == store) & (train["Dept"] == dept)]

    if recent_data.empty:
        return {"error": "Store or Dept not found"}

    latest = recent_data.iloc[-1]

    today = datetime.now()

    input_data = pd.DataFrame([{
        "Store": store,
        "Dept": dept,
        "Size": 150000,
        "week": today.isocalendar().week,
        "month": today.month,
        "year": today.year,
        "rolling_4": latest["rolling_4"],
        "rolling_8": latest["rolling_8"],
        "Temperature": 70,
        "Fuel_Price": 3.2,
        "CPI": 220,
        "Unemployment": 7.0
    }])

    predicted_weekly_sales = model.predict(input_data)[0]

    required_staff = predicted_weekly_sales / sales_capacity_per_staff

    staff_gap = required_staff - available_staff

    if staff_gap > 1:
        status = "Understaffed"
        recommendation = f"Add {round(staff_gap)} staff members"
    elif staff_gap < -1:
        status = "Overstaffed"
        recommendation = f"Reduce {round(abs(staff_gap))} staff members"
    else:
        status = "Balanced"
        recommendation = "Current staffing is appropriate"

    return {
        "predicted_weekly_sales": round(predicted_weekly_sales, 2),
        "required_staff": round(required_staff, 1),
        "available_staff": available_staff,
        "status": status,
        "recommendation": recommendation
    }
