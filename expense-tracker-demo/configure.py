#!/usr/bin/env python3

"""
Configuration Helper for AI Code Review Assistant
"""

import os
import getpass

def setup_environment():
    """Interactive setup for environment variables."""

    print("🤖 AI Code Review Assistant - Environment Setup")
    print("=" * 50)

    # Check if .env file already exists
    if os.path.exists('.env'):
        overwrite = input("📄 .env file already exists. Overwrite? (y/N): ").lower()
        if overwrite != 'y':
            print("Setup cancelled.")
            return

    config = {}

    # GitHub Token
    print("\n📝 GitHub Configuration")
    print("You need a GitHub Personal Access Token with 'repo' scope.")
    print("Create one at: https://github.com/settings/tokens")
    config['GITHUB_TOKEN'] = getpass.getpass("Enter your GitHub Token: ")

    # Webhook Secret
    print("\n🔐 Webhook Secret")
    print("Create a random string for webhook verification.")
    config['WEBHOOK_SECRET'] = getpass.getpass("Enter webhook secret: ")

    # OpenAI API Key
    print("\n🧠 OpenAI Configuration")
    print("Get your API key from: https://platform.openai.com/api-keys")
    config['OPENAI_API_KEY'] = getpass.getpass("Enter your OpenAI API Key: ")

    # Flask Configuration
    print("\n⚙️ Flask Configuration")
    config['FLASK_ENV'] = input("Environment (development/production) [development]: ") or "development"
    config['PORT'] = input("Port [5000]: ") or "5000"

    # Write configuration to .env file
    with open('.env', 'w') as f:
        f.write("# AI Code Review Assistant Configuration\n")
        f.write("# Generated automatically\n\n")

        f.write("# GitHub Configuration\n")
        f.write(f"GITHUB_TOKEN={config['GITHUB_TOKEN']}\n")
        f.write(f"WEBHOOK_SECRET={config['WEBHOOK_SECRET']}\n\n")

        f.write("# OpenAI Configuration\n")
        f.write(f"OPENAI_API_KEY={config['OPENAI_API_KEY']}\n\n")

        f.write("# Flask Configuration\n")
        f.write(f"FLASK_ENV={config['FLASK_ENV']}\n")
        f.write(f"PORT={config['PORT']}\n")

    print("\n✅ Configuration saved to .env")
    print("\n🚀 You can now run: python app.py")

if __name__ == '__main__':
    setup_environment()
