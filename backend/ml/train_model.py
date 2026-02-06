import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, classification_report
import joblib
import random

# 1. Generate Synthetic Data
def generate_synthetic_data(n_samples=1000):
    np.random.seed(42)
    
    # Features
    attendance = np.random.normal(75, 15, n_samples) # Mean 75, SD 15
    attendance = np.clip(attendance, 0, 100)
    
    marks = np.random.normal(65, 20, n_samples) # Mean 65, SD 20
    marks = np.clip(marks, 0, 100)
    
    fees_pending = np.random.exponential(10000, n_samples)
    fees_pending = np.clip(fees_pending, 0, 100000)
    
    # Target Logic (Risk Level) based on our existing rules but with some noise
    risk_levels = []
    
    for i in range(n_samples):
        att = attendance[i]
        mrk = marks[i]
        fee = fees_pending[i]
        
        # Base Rule
        if att < 75 or mrk < 40 or fee > 50000:
            risk = 'High'
        elif att < 85 or mrk < 60 or fee > 20000:
            risk = 'Medium'
        elif att < 90 or mrk < 75 or fee > 0:
            risk = 'Low'
        else:
            risk = 'Safe'
            
        # Add some noise/randomness
        if random.random() < 0.05: 
             options = ['High', 'Medium', 'Low', 'Safe']
             risk = random.choice(options)
             
        risk_levels.append(risk)
        
    df = pd.DataFrame({
        'attendance': attendance,
        'marks': marks,
        'fees_pending': fees_pending,
        'risk_level': risk_levels
    })
    
    return df

print("Generating synthetic data...")
df = generate_synthetic_data()

# 2. Preprocessing
X = df[['attendance', 'marks', 'fees_pending']]
y = df['risk_level']

# Split
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

# 3. Model Training
print("Training Random Forest Classifier...")
rf_model = RandomForestClassifier(n_estimators=100, random_state=42)
rf_model.fit(X_train, y_train)

# 4. Evaluation
y_pred = rf_model.predict(X_test)
accuracy = accuracy_score(y_test, y_pred)
print(f"Model Accuracy: {accuracy:.2f}")
print("Classification Report:")
print(classification_report(y_test, y_pred))

# 5. Save Model
# 5. Save Model
model_filename = 'risk_model.pkl'
joblib.dump(rf_model, model_filename)
print(f"Model saved to {model_filename}")
