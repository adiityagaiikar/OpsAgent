import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report, accuracy_score
import joblib

np.random.seed(42)
n = 8000

data = pd.DataFrame({
    "invoice_amount": np.random.normal(20000, 8000, n).clip(1000, 60000),
    "credit_score": np.random.normal(650, 100, n).clip(300, 850),
    "past_delays": np.random.poisson(2, n),
    "avg_payment_delay": np.random.normal(5, 7, n).clip(0, 30),
    "days_past_due": np.random.randint(0, 25, n),
    "supplier_type": np.random.randint(0, 2, n)
})

# Risk score
risk_score = (
    (650 - data["credit_score"]) * 0.008 +
    data["past_delays"] * 0.2 +
    data["avg_payment_delay"] * 0.05 +
    data["days_past_due"] * 0.12 +
    data["supplier_type"] * 0.25
)

# Convert to probability
probability = 1 / (1 + np.exp(-risk_score))

# Add realistic noise
noise = np.random.normal(0, 0.05, n)
probability = np.clip(probability + noise, 0, 1)

# Adjust threshold for ~65/35 split
data["payment_delayed"] = (probability > 0.85).astype(int)


print("Class distribution:")
print(data["payment_delayed"].value_counts(normalize=True))

X = data.drop("payment_delayed", axis=1)
y = data["payment_delayed"]

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)

model = RandomForestClassifier(
    n_estimators=200,
    max_depth=10,
    random_state=42,
    n_jobs=-1
)

model.fit(X_train, y_train)

preds = model.predict(X_test)

print("\nAccuracy:", accuracy_score(y_test, preds))
print("\nClassification Report:\n")
print(classification_report(y_test, preds))

import os
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
joblib.dump(model, os.path.join(BASE_DIR, "payment_model.pkl"))

print("\nPayment model trained successfully.")
