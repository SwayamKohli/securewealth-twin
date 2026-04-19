#!/bin/bash
# Start fraud_detector on 8001
uvicorn anomaly-detection.fraud_detector:app --host 0.0.0.0 --port 8001 &

# Start recommendation_engine on 8002
uvicorn wealth-brain.recommendation_engine:app --host 0.0.0.0 --port 8002 &

# Start wealth_service (API Gateway) on 8000
uvicorn services.wealth_service:app --host 0.0.0.0 --port 8000 &

# Keep container alive — wait for all
wait
