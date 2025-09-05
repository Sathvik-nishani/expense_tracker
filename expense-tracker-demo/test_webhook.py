#!/usr/bin/env python3

"""
Test script for AI Code Review Assistant
Tests webhook functionality with sample payloads
"""

import json
import requests
import hmac
import hashlib
import os
from datetime import datetime

# Load environment variables
from dotenv import load_dotenv
load_dotenv()

WEBHOOK_URL = "http://localhost:5000/webhook"
WEBHOOK_SECRET = os.getenv('WEBHOOK_SECRET', 'test-secret')

def create_signature(payload_body, secret):
    """Create HMAC signature for webhook verification."""
    hash_object = hmac.new(
        secret.encode('utf-8'),
        payload_body.encode('utf-8'),
        hashlib.sha256
    )
    return "sha256=" + hash_object.hexdigest()

def create_sample_payload():
    """Create a sample GitHub webhook payload for testing."""
    return {
        "action": "opened",
        "number": 1,
        "pull_request": {
            "id": 1,
            "number": 1,
            "title": "Add new feature",
            "body": "This PR adds a new awesome feature to the codebase.",
            "state": "open",
            "head": {
                "ref": "feature-branch",
                "sha": "abc123"
            },
            "base": {
                "ref": "main",
                "sha": "def456"
            }
        },
        "repository": {
            "id": 1,
            "name": "test-repo",
            "full_name": "testuser/test-repo",
            "private": False
        },
        "sender": {
            "login": "testuser"
        }
    }

def test_webhook():
    """Test the webhook endpoint with sample data."""

    print("🧪 Testing AI Code Review Assistant Webhook")
    print("=" * 50)

    # Check if the service is running
    try:
        health_response = requests.get("http://localhost:5000/health", timeout=5)
        if health_response.status_code == 200:
            print("✅ Service is running")
        else:
            print("❌ Service health check failed")
            return False
    except requests.exceptions.RequestException:
        print("❌ Cannot connect to service. Make sure it's running on localhost:5000")
        return False

    # Create sample payload
    payload = create_sample_payload()
    payload_json = json.dumps(payload)

    # Create signature
    signature = create_signature(payload_json, WEBHOOK_SECRET)

    # Prepare headers
    headers = {
        'Content-Type': 'application/json',
        'X-Hub-Signature-256': signature,
        'X-GitHub-Event': 'pull_request',
        'X-GitHub-Delivery': 'test-delivery-' + str(int(datetime.now().timestamp()))
    }

    print(f"📤 Sending test webhook payload...")
    print(f"🔗 URL: {WEBHOOK_URL}")
    print(f"🔑 Signature: {signature[:20]}...")

    try:
        response = requests.post(
            WEBHOOK_URL,
            data=payload_json,
            headers=headers,
            timeout=30
        )

        print(f"📥 Response Status: {response.status_code}")
        print(f"📄 Response Body: {response.text}")

        if response.status_code == 200:
            print("✅ Webhook test successful!")
            return True
        else:
            print("❌ Webhook test failed!")
            return False

    except requests.exceptions.RequestException as e:
        print(f"❌ Request failed: {e}")
        return False

def test_endpoints():
    """Test all API endpoints."""

    print("\n🔍 Testing all endpoints...")

    endpoints = [
        ("GET", "http://localhost:5000/", "Home endpoint"),
        ("GET", "http://localhost:5000/health", "Health check")
    ]

    for method, url, description in endpoints:
        try:
            if method == "GET":
                response = requests.get(url, timeout=5)

            print(f"✅ {description}: {response.status_code}")

        except requests.exceptions.RequestException as e:
            print(f"❌ {description}: Failed - {e}")

if __name__ == '__main__':
    print("🚀 Starting tests...")

    # Test basic endpoints
    test_endpoints()

    # Test webhook functionality
    success = test_webhook()

    if success:
        print("\n🎉 All tests passed!")
    else:
        print("\n💥 Some tests failed. Check the logs and configuration.")
