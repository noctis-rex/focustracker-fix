# FocusTrack - Business Goal Tracker

A professional Flask-based application for tracking business goals and daily tasks with a hacker-themed UI optimized for mobile usage.

## Features

- **Mobile-First Design**: Fully responsive interface optimized for mobile devices
- **Dark Mode**: Hacker-themed blue UI with customizable dark mode
- **Task Management**: Create, prioritize, and track tasks with due dates
- **Time Blocking**: Schedule and track time blocks for focused work
- **Pomodoro Timer**: Built-in focus timer with customizable intervals
- **Analytics Dashboard**: Visualize productivity metrics and progress
- **Achievement System**: Motivational achievements to encourage consistency
- **Secure Authentication**: Robust user authentication with email verification

## Technology Stack

- **Backend**: Flask (Python)
- **Frontend**: HTML5, CSS3, JavaScript
- **Database**: SQLite (development), PostgreSQL (production)
- **Authentication**: Flask-Login, Flask-WTF
- **API**: Flask-RESTx for RESTful API endpoints
- **Deployment**: Heroku-ready

## Localhost Setup

### Prerequisites
- Python 3.12
- pip
- virtualenv

### Steps

1.  **Clone the repository:**
    ```bash
    git clone <repository-url>
    cd FocusTrack-App
    ```

2.  **Create and activate a virtual environment:**
    ```bash
    python -m venv venv
    # On Windows
    venv\Scripts\activate
    # On macOS/Linux
    source venv/bin/activate
    ```

3.  **Install the dependencies:**
    ```bash
    pip install -r requirements.txt
    ```

4.  **Set up the environment variables:**
    Create a `.env` file in the root directory and add the following variables:
    ```
    FLASK_APP=wsgi.py
    FLASK_ENV=development
    SECRET_KEY=a-strong-secret-key
    DATABASE_URL=sqlite:///instance/app.db
    ```

5.  **Create the database:**
    ```bash
    flask db upgrade
    ```

6.  **Run the application:**
    ```bash
    flask run
    ```

The application will be available at `http://127.0.0.1:5000`.

## Heroku Deployment

This application is ready to be deployed to Heroku.

### Prerequisites
- Heroku CLI
- A free Heroku account

### Steps

1.  **Create a `Procfile`:**
    Create a file named `Procfile` in the root directory with the following content:
    ```
    web: gunicorn wsgi:application
    ```

2.  **Log in to Heroku:**
    ```bash
    heroku login
    ```

3.  **Create a Heroku application:**
    ```bash
    heroku create <your-app-name>
    ```

4.  **Add a PostgreSQL database:**
    ```bash
    heroku addons:create heroku-postgresql:hobby-dev
    ```

5.  **Set the environment variables:**
    ```bash
    heroku config:set FLASK_APP=wsgi.py
    heroku config:set FLASK_ENV=production
    heroku config:set SECRET_KEY=$(python -c 'import secrets; print(secrets.token_hex())')
    ```

6.  **Push the code to Heroku:**
    ```bash
    git push heroku main
    ```

7.  **Run the database migrations:**
    ```bash
    heroku run flask db upgrade
    ```

8.  **Open the application:**
    ```bash
    heroku open
    ```

## Testing

This application uses `pytest` for testing.

### Running the tests

1.  **Set up the testing environment:**
    Create a `.env.testing` file and add the following:
    ```
    FLASK_ENV=testing
    WTF_CSRF_ENABLED=False
    ```

2.  **Run the tests:**
    ```bash
    pytest
    ```

## Conclusion

This document provides a comprehensive guide to setting up, deploying, and testing the FocusTracker application. By following these instructions, you can get the application running in a local development environment and deploy it to a production environment on Heroku. The well-structured codebase and clear documentation make it easy for future developers to understand and maintain the application.
