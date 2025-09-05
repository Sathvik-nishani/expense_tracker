
import os
import json
import hmac
import hashlib
import requests
from flask import Flask, request, jsonify
from openai import OpenAI

app = Flask(__name__)

# Configuration
GITHUB_TOKEN = os.getenv('GITHUB_TOKEN')
OPENAI_API_KEY = os.getenv('OPENAI_API_KEY')
WEBHOOK_SECRET = os.getenv('WEBHOOK_SECRET')

# Initialize OpenAI client
client = OpenAI(api_key=OPENAI_API_KEY)

def verify_signature(payload_body, signature_header):
    """Verify that the payload was sent from GitHub by validating SHA256."""
    if not signature_header:
        return False

    hash_object = hmac.new(
        WEBHOOK_SECRET.encode('utf-8'), 
        payload_body, 
        hashlib.sha256
    )
    expected_signature = "sha256=" + hash_object.hexdigest()

    return hmac.compare_digest(expected_signature, signature_header)

def get_pull_request_diff(repo_full_name, pull_number):
    """Fetch the diff for a pull request from GitHub API."""
    headers = {
        'Authorization': f'token {GITHUB_TOKEN}',
        'Accept': 'application/vnd.github.v3.diff'
    }

    url = f'https://api.github.com/repos/{repo_full_name}/pulls/{pull_number}'
    response = requests.get(url, headers=headers)

    if response.status_code == 200:
        return response.text
    else:
        print(f"Error fetching PR diff: {response.status_code}")
        return None

def analyze_code_with_ai(diff_content, pr_title="", pr_description=""):
    """Use OpenAI to analyze the code diff and provide review feedback."""

    system_prompt = """You are a senior software engineer and expert code reviewer. 
    Review the provided git diff and provide constructive feedback following these guidelines:

    1. **Code Quality**: Identify bugs, code smells, security issues, and performance problems
    2. **Best Practices**: Check for adherence to coding standards and best practices
    3. **Maintainability**: Assess readability, documentation, and structure
    4. **Suggestions**: Provide specific, actionable improvement recommendations

    Format your response as follows:
    ## Summary
    Brief overview of the changes and overall assessment.

    ## Issues Found
    - List specific issues with line references if possible

    ## Suggestions for Improvement
    - Provide concrete recommendations with examples

    ## Positive Aspects
    - Highlight good practices and well-written code

    Be constructive, professional, and focus on helping improve code quality."""

    user_prompt = f"""
    Pull Request Title: {pr_title}
    Pull Request Description: {pr_description}

    Please review the following code diff:

    ```diff
    {diff_content}
    ```
    """

    try:
        response = client.chat.completions.create(
            model="gpt-4",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt}
            ],
            max_tokens=1500,
            temperature=0.3
        )

        return response.choices[0].message.content

    except Exception as e:
        print(f"Error calling OpenAI API: {e}")
        return "Sorry, I couldn't analyze the code at this time due to an API error."

def post_review_comment(repo_full_name, pull_number, comment_body):
    """Post a review comment to the GitHub PR."""
    headers = {
        'Authorization': f'token {GITHUB_TOKEN}',
        'Accept': 'application/vnd.github.v3+json',
        'Content-Type': 'application/json'
    }

    data = {
        'body': comment_body
    }

    url = f'https://api.github.com/repos/{repo_full_name}/issues/{pull_number}/comments'
    response = requests.post(url, headers=headers, json=data)

    if response.status_code == 201:
        print("Review comment posted successfully!")
        return True
    else:
        print(f"Error posting comment: {response.status_code} - {response.text}")
        return False

@app.route('/', methods=['GET'])
def home():
    """Basic home endpoint to check if the service is running."""
    return jsonify({
        'status': 'AI Code Review Assistant is running!',
        'version': '1.0.0',
        'endpoints': {
            'webhook': '/webhook (POST)',
            'health': '/health (GET)'
        }
    })

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint."""
    return jsonify({'status': 'healthy', 'service': 'ai-code-review-assistant'})

@app.route('/webhook', methods=['POST'])
def github_webhook():
    """Handle GitHub webhook events for pull requests."""

    # Verify the webhook signature
    signature = request.headers.get('X-Hub-Signature-256')
    if not verify_signature(request.data, signature):
        return jsonify({'error': 'Invalid signature'}), 401

    # Parse the webhook payload
    payload = request.get_json()

    if not payload:
        return jsonify({'error': 'No payload received'}), 400

    # Check if this is a pull request event
    if payload.get('action') not in ['opened', 'synchronize']:
        return jsonify({'message': 'Event not handled'}), 200

    # Extract pull request information
    pull_request = payload.get('pull_request')
    if not pull_request:
        return jsonify({'error': 'No pull request data found'}), 400

    repo_full_name = payload['repository']['full_name']
    pull_number = pull_request['number']
    pr_title = pull_request['title']
    pr_description = pull_request.get('body', '')

    print(f"Processing PR #{pull_number} in {repo_full_name}: {pr_title}")

    try:
        # Get the pull request diff
        diff_content = get_pull_request_diff(repo_full_name, pull_number)

        if not diff_content:
            return jsonify({'error': 'Could not fetch PR diff'}), 500

        # Analyze the code with AI
        review_feedback = analyze_code_with_ai(diff_content, pr_title, pr_description)

        # Format the comment with a header
        comment_body = f"""🤖 **AI Code Review Assistant**

{review_feedback}

---
*This review was automatically generated by an AI assistant. Please use this feedback as a starting point for human review.*"""

        # Post the review as a comment
        success = post_review_comment(repo_full_name, pull_number, comment_body)

        if success:
            return jsonify({
                'message': 'Code review completed successfully',
                'pr_number': pull_number,
                'repo': repo_full_name
            }), 200
        else:
            return jsonify({'error': 'Failed to post review comment'}), 500

    except Exception as e:
        print(f"Error processing webhook: {e}")
        return jsonify({'error': 'Internal server error'}), 500

if __name__ == '__main__':
    # Check for required environment variables
    required_env_vars = ['GITHUB_TOKEN', 'OPENAI_API_KEY', 'WEBHOOK_SECRET']
    missing_vars = [var for var in required_env_vars if not os.getenv(var)]

    if missing_vars:
        print(f"Missing required environment variables: {', '.join(missing_vars)}")
        print("Please set these environment variables before running the application.")
        exit(1)

    print("🚀 Starting AI Code Review Assistant...")
    print("📝 Webhook endpoint: /webhook")
    print("🏥 Health check: /health")

    # Run the Flask app
    app.run(
        host='0.0.0.0', 
        port=int(os.getenv('PORT', 5000)), 
        debug=os.getenv('FLASK_ENV') == 'development'
    )
