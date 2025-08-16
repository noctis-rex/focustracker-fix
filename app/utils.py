import os
import re
import logging
from datetime import datetime, timedelta
from flask import render_template, current_app
from flask_mail import Message
from app import mail
from itsdangerous import URLSafeTimedSerializer
import stripe
import sendgrid
from sendgrid.helpers.mail import Mail, Email, To, Content

def send_email(to, subject, template, **kwargs):
    """Send an email using SendGrid"""
    try:
        sg = sendgrid.SendGridAPIClient(api_key=current_app.config['SENDGRID_API_KEY'])
        
        from_email = Email(current_app.config['MAIL_DEFAULT_SENDER'])
        to_email = To(to)
        content = Content("text/html", render_template(template, **kwargs))
        mail = Mail(from_email, to_email, subject, content)
        
        response = sg.send(mail)
        if response.status_code >= 400:
            logging.error(f"SendGrid error: {response.status_code} - {response.body}")
            return False
        return True
    except Exception as e:
        logging.error(f"Email sending failed: {str(e)}")
        return False

def send_password_reset_email(user):
    """Send password reset email to user"""
    token = user.get_reset_token()
    send_email(
        to=user.email,
        subject='Password Reset Request',
        template='email/reset_password.html',
        user=user,
        token=token
    )

def send_verification_email(user):
    """Send email verification email to user"""
    token = generate_verification_token(user.email)
    send_email(
        to=user.email,
        subject='Verify Your Email Address',
        template='email/verify_email.html',
        user=user,
        token=token
    )

def generate_verification_token(email):
    """Generate a verification token for email verification"""
    serializer = URLSafeTimedSerializer(current_app.config['SECRET_KEY'])
    return serializer.dumps(email, salt='email-verification-salt')

def verify_verification_token(token, max_age=3600):
    """Verify the email verification token"""
    serializer = URLSafeTimedSerializer(current_app.config['SECRET_KEY'])
    try:
        email = serializer.loads(
            token,
            salt='email-verification-salt',
            max_age=max_age
        )
        return email
    except:
        return None

def process_stripe_webhook(payload, sig_header):
    """Process Stripe webhook events"""
    endpoint_secret = current_app.config['STRIPE_WEBHOOK_SECRET']
    
    try:
        event = stripe.Webhook.construct_event(
            payload, sig_header, endpoint_secret
        )
        return event
    except ValueError as e:
        # Invalid payload
        logging.error(f"Invalid payload: {str(e)}")
        return None
    except stripe.error.SignatureVerificationError as e:
        # Invalid signature
        logging.error(f"Invalid signature: {str(e)}")
        return None

def calculate_productivity_score(user_id):
    """Calculate user's productivity score based on various metrics"""
    from app.models import Task, TimeBlock
    
    # Get relevant data
    week_ago = datetime.utcnow() - timedelta(days=7)
    
    # Task completion rate
    total_tasks = Task.query.filter(Task.user_id == user_id).count()
    completed_tasks = Task.query.filter(
        Task.user_id == user_id,
        Task.completed == True,
        Task.completed_at >= week_ago
    ).count()
    task_completion_rate = (completed_tasks / total_tasks * 100) if total_tasks > 0 else 0
    
    # Streak calculation
    streak = 0
    current_date = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
    while True:
        day_tasks = Task.query.filter(
            Task.user_id == user_id,
            Task.completed == True,
            Task.completed_at >= current_date,
            Task.completed_at < current_date + timedelta(days=1)
        ).count()
        
        if day_tasks > 0:
            streak += 1
            current_date -= timedelta(days=1)
        else:
            break
    
    # Focus time calculation (would be more detailed in a real app)
    focus_hours = TimeBlock.query.filter(
        TimeBlock.user_id == user_id,
        TimeBlock.completed == True,
        TimeBlock.start_time >= week_ago
    ).count() * 1.5  # Approximation
    
    # Weighted score calculation
    score = (
        (task_completion_rate * 0.4) +
        (streak * 5 * 0.3) +
        (min(focus_hours, 35) / 35 * 100 * 0.3)
    )
    
    return min(100, round(score, 1))

def validate_task_data(data):
    """Validate task data before processing"""
    errors = []
    
    if not data.get('title') or len(data['title']) < 3:
        errors.append('Task title must be at least 3 characters long')
    
    if data.get('priority') not in ['high', 'medium', 'low', 'normal']:
        errors.append('Invalid priority level')
    
    if data.get('due_date'):
        try:
            datetime.fromisoformat(data['due_date'])
        except ValueError:
            errors.append('Invalid due date format')
    
    if data.get('time_estimate') and (not isinstance(data['time_estimate'], int) or data['time_estimate'] <= 0):
        errors.append('Time estimate must be a positive integer')
    
    return errors