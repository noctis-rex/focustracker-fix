from flask import Blueprint, render_template, redirect, url_for, flash, request
from datetime import datetime
from flask_login import login_user, logout_user, login_required, current_user
from werkzeug.security import generate_password_hash, check_password_hash
from app import db
from app.models import User
from app.utils import send_password_reset_email, send_verification_email
from app.forms import LoginForm, RegistrationForm, ResetPasswordRequestForm, ResetPasswordForm
from urllib.parse import urlparse
import re

bp = Blueprint('auth', __name__)

@bp.route('/login', methods=['GET', 'POST'])
def login():
    if current_user.is_authenticated:
        return redirect(url_for('routes.index'))
    
    form = LoginForm()
    if form.validate_on_submit():
        user = User.query.filter_by(email=form.email.data.lower()).first()
        if user and user.check_password(form.password.data):
            if not user.is_active:
                flash('Your account is not active. Please check your email for verification.', 'warning')
                return render_template('login.html', form=form)
                
            login_user(user, remember=form.remember_me.data)
            user.last_seen = datetime.utcnow()
            db.session.commit()
            
            next_page = request.args.get('next')
            if not next_page or urlparse(next_page).netloc != '':
                next_page = url_for('routes.dashboard')
            return redirect(next_page)
        flash('Invalid email or password', 'danger')
    
    return render_template('login.html', form=form)

@bp.route('/register', methods=['GET', 'POST'])
def register():
    if current_user.is_authenticated:
        return redirect(url_for('routes.index'))
    
    form = RegistrationForm()
    if form.validate_on_submit():
        # Check password strength
        if not is_strong_password(form.password.data):
            flash('Password must be at least 8 characters long and contain letters, numbers, and special characters', 'danger')
            return render_template('register.html', form=form)
        
        # Check if email is valid format
        if not re.match(r'^[\w\.-]+@[\w\.-]+\.\w+$', form.email.data):
            flash('Please enter a valid email address', 'danger')
            return render_template('register.html', form=form)
        
        # Check if email is from a disposable domain
        if is_disposable_email(form.email.data):
            flash('Please use a professional email address', 'danger')
            return render_template('register.html', form=form)
        
        user = User.query.filter_by(email=form.email.data.lower()).first()
        if user:
            flash('Email already registered. Please login or use a different email.', 'warning')
            return render_template('register.html', form=form)
        
        user = User(
            email=form.email.data.lower(),
            name=form.name.data,
            dark_mode=True
        )
        user.set_password(form.password.data)
        db.session.add(user)
        db.session.commit()
        
        # Send verification email
        send_verification_email(user)
        
        flash('Registration successful! Please check your email to verify your account.', 'success')
        return redirect(url_for('auth.login'))
    
    return render_template('register.html', form=form)

@bp.route('/verify-email/<token>')
def verify_email(token):
    user = User.verify_email_token(token)
    if not user:
        flash('That is an invalid or expired token', 'danger')
        return redirect(url_for('auth.login'))
    
    if user.is_active:
        flash('Account already verified. Please login.', 'info')
        return redirect(url_for('auth.login'))
    
    user.is_active = True
    db.session.commit()
    flash('Your email has been verified! You can now login.', 'success')
    return redirect(url_for('auth.login'))

@bp.route('/logout')
@login_required
def logout():
    logout_user()
    flash('You have been logged out.', 'info')
    return redirect(url_for('auth.login'))

@bp.route('/reset-password', methods=['GET', 'POST'])
def reset_password_request():
    if current_user.is_authenticated:
        return redirect(url_for('routes.index'))
    
    form = ResetPasswordRequestForm()
    if form.validate_on_submit():
        user = User.query.filter_by(email=form.email.data.lower()).first()
        if user:
            send_password_reset_email(user)
        flash('Check your email for instructions to reset your password', 'info')
        return redirect(url_for('auth.login'))
    
    return render_template('reset_password_request.html', form=form)

@bp.route('/reset-password/<token>', methods=['GET', 'POST'])
def reset_password(token):
    if current_user.is_authenticated:
        return redirect(url_for('routes.index'))
    
    user = User.verify_reset_token(token)
    if not user:
        flash('That is an invalid or expired token', 'danger')
        return redirect(url_for('auth.reset_password_request'))
    
    form = ResetPasswordForm()
    if form.validate_on_submit():
        if not is_strong_password(form.password.data):
            flash('Password must be at least 8 characters long and contain letters, numbers, and special characters', 'danger')
            return render_template('reset_password.html', form=form)
        
        user.set_password(form.password.data)
        db.session.commit()
        flash('Your password has been reset!', 'success')
        return redirect(url_for('auth.login'))
    
    return render_template('reset_password.html', form=form)

def is_strong_password(password):
    """Check if password meets strength requirements"""
    if len(password) < 8:
        return False
    if not re.search(r'[A-Za-z]', password):
        return False
    if not re.search(r'[0-9]', password):
        return False
    if not re.search(r'[!@#$%^&*(),.?":{}|<>]', password):
        return False
    return True

def is_disposable_email(email):
    """Check if email is from a disposable email provider"""
    disposable_domains = [
        'mailinator.com', '10minutemail.com', 'guerrillamail.com',
        'yopmail.com', 'tempmail.com', 'throwawaymail.com'
    ]
    domain = email.split('@')[-1].lower()
    return domain in disposable_domains