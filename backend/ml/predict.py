import sys
import json
import joblib
import pandas as pd
import numpy as np
import os

# Load Model
model_path = os.path.join(os.path.dirname(__file__), 'risk_model.pkl')
try:
    model = joblib.load(model_path)
except FileNotFoundError:
    print(json.dumps({"error": "Model not found. Please train the model first."}))
    sys.exit(1)

def predict():
    try:
        # Read input from stdin
        input_data = sys.stdin.read()
        if not input_data:
             print(json.dumps({"error": "No input data provided"}))
             return

        data = json.loads(input_data)
        
        # Prepare DataFrame
        # Expected keys: attendance, marks, feesPending
        
        # Handle single object or list
        if isinstance(data, dict):
            items = [data]
        else:
            items = data
            
        df = pd.DataFrame(items)
        
        # Rename keys to match training features if needed
        # Training features: attendance, marks, fees_pending
        if 'feesPending' in df.columns:
            df.rename(columns={'feesPending': 'fees_pending'}, inplace=True)
            
        # Ensure correct column order
        features = ['attendance', 'marks', 'fees_pending']
        
        # Fill missing with defaults if necessary
        for col in features:
            if col not in df.columns:
                df[col] = 0
                
        X = df[features]
        
        # Predict
        predictions = model.predict(X)
        probabilities = model.predict_proba(X)
        classes = model.classes_
        
        # Weights for score calculation
        risk_weights = {
            'High': 85,
            'Medium': 55,
            'Low': 30,
            'Safe': 5
        }
        
        results = []
        for i, pred in enumerate(predictions):
            # Get max probability as confidence
            probs = probabilities[i]
            confidence = max(probs)
            
            # Calculate composite score
            score = 0
            for j, cls in enumerate(classes):
                if cls in risk_weights:
                     score += probs[j] * risk_weights[cls]
            
            # Round score
            score = int(score)
            
            # Override for extremes
            if pred == 'High' and score < 75: score = 75
            if pred == 'Safe' and score > 20: score = 20
            
            results.append({
                "riskLevel": pred,
                "confidenceScore": round(confidence * 100, 2),
                "riskScore": score
            })
            
        # Return result
        if isinstance(data, dict):
            print(json.dumps(results[0]))
        else:
            print(json.dumps(results))

    except Exception as e:
        print(json.dumps({"error": str(e)}))
        sys.exit(1)

if __name__ == "__main__":
    predict()
