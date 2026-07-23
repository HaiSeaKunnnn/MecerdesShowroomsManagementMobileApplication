#!/usr/bin/env python3
import argparse
import json
import sys

import numpy as np
from sklearn.linear_model import LinearRegression


def train_and_predict(series):
    if not isinstance(series, list) or len(series) < 2:
        return {
            "predicted_revenue": 0.0,
            "slope": 0.0,
            "intercept": 0.0,
            "r2": 0.0,
            "n_samples": len(series) if isinstance(series, list) else 0,
        }

    y = np.array([float(v) for v in series], dtype=float)
    x = np.arange(1, len(y) + 1, dtype=float).reshape(-1, 1)

    model = LinearRegression()
    model.fit(x, y)

    next_x = np.array([[len(y) + 1]], dtype=float)
    next_y = float(model.predict(next_x)[0])

    return {
        "predicted_revenue": max(0.0, next_y),
        "slope": float(model.coef_[0]),
        "intercept": float(model.intercept_),
        "r2": float(model.score(x, y)),
        "n_samples": int(len(y)),
    }


def main():
    parser = argparse.ArgumentParser(description="Linear regression monthly revenue predictor")
    parser.add_argument("--series", required=True, help="JSON array of monthly revenue values")
    args = parser.parse_args()

    try:
        series = json.loads(args.series)
        result = train_and_predict(series)
        print(json.dumps(result))
    except Exception as exc:
        print(json.dumps({"error": str(exc)}))
        sys.exit(1)


if __name__ == "__main__":
    main()
