#!/bin/bash
# Start wealth_service on 8001
uvicorn services.wealth_service:app --host 0.0.0.0 --port 8001 &

# Start recommendation_engine on 8002
uvicorn wealth-brain.recommendation_engine:app --host 0.0.0.0 --port 8002 &

# Keep container alive — wait for both
wait