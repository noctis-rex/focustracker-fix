from flask import Blueprint, render_template, redirect, url_for, flash, request, jsonify, current_app
from flask_login import login_required, current_user, logout_user
from app import db
from app.models import Task, TimeBlock, Achievement
from datetime import datetime, timedelta
import json

bp = Blueprint('routes', __name__)

@bp.route('/')
def index():
    if current_user.is_authenticated:
        return redirect(url_for('routes.dashboard'))
    return redirect(url_for('auth.login'))

@bp.route('/calendar')
@login_required
def calendar():
    return render_template('calendar.html')

@bp.route('/analytics')
@login_required
def analytics():
    return render_template('analytics.html')

@bp.route('/profile')
@login_required
def profile():
    return render_template('profile.html')

@bp.route('/pomodoro')
@login_required
def pomodoro():
    return render_template('index.html')

@bp.route('/settings')
@login_required
def settings():
    return render_template('index.html')

@bp.route('/api-docs')
@login_required
def api_docs():
    return render_template('swagger.html')

@bp.route('/dashboard', strict_slashes=False)
@login_required
def dashboard():
    return render_template('dashboard.html')