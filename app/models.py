from datetime import datetime, timedelta
from app import db, login_manager
from flask_login import UserMixin
from werkzeug.security import generate_password_hash, check_password_hash
import uuid
import json

class User(UserMixin, db.Model):
    __tablename__ = 'users'
    
    id = db.Column(db.Integer, primary_key=True)
    public_id = db.Column(db.String(50), unique=True, default=lambda: str(uuid.uuid4()))
    email = db.Column(db.String(120), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(128))
    name = db.Column(db.String(100), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    last_seen = db.Column(db.DateTime, default=datetime.utcnow)
    is_active = db.Column(db.Boolean, default=True)
    is_admin = db.Column(db.Boolean, default=False)
    
    # Preferences
    dark_mode = db.Column(db.Boolean, default=True)
    notification_preferences = db.Column(db.JSON, default=lambda: {
        'task_reminders': True,
        'focus_alerts': True,
        'achievements': True
    })
    weekly_goal = db.Column(db.Integer, default=20)  # hours
    
    # Relationships
    tasks = db.relationship('Task', backref='user', lazy=True)
    time_blocks = db.relationship('TimeBlock', backref='user', lazy=True)
    achievements = db.relationship('Achievement', backref='user', lazy=True)
    business_trips = db.relationship('BusinessTrip', backref='user', lazy=True)
    
    def set_password(self, password):
        self.password_hash = generate_password_hash(password)
    
    def check_password(self, password):
        return check_password_hash(self.password_hash, password)
    
    def get_reset_token(self, expires_in=1800):
        from itsdangerous import URLSafeTimedSerializer
        s = URLSafeTimedSerializer(current_app.config['SECRET_KEY'])
        return s.dumps({'user_id': self.id}, salt='password-reset-salt')
    
    @staticmethod
    def verify_reset_token(token):
        from itsdangerous import URLSafeTimedSerializer, SignatureExpired, BadSignature
        s = URLSafeTimedSerializer(current_app.config['SECRET_KEY'])
        try:
            user_id = s.loads(token, salt='password-reset-salt', max_age=1800)
            return User.query.get(user_id)
        except (SignatureExpired, BadSignature):
            return None
    
    def to_dict(self):
        return {
            'id': self.public_id,
            'email': self.email,
            'name': self.name,
            'created_at': self.created_at.isoformat(),
            'dark_mode': self.dark_mode,
            'notification_preferences': self.notification_preferences,
            'weekly_goal': self.weekly_goal
        }

class Task(db.Model):
    __tablename__ = 'tasks'
    
    id = db.Column(db.Integer, primary_key=True)
    public_id = db.Column(db.String(50), unique=True, default=lambda: str(uuid.uuid4()))
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text)
    priority = db.Column(db.String(20), default='normal', nullable=False)  # high, medium, low, normal
    due_date = db.Column(db.DateTime)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    completed = db.Column(db.Boolean, default=False)
    completed_at = db.Column(db.DateTime)
    time_estimate = db.Column(db.Integer)  # in minutes
    category = db.Column(db.String(50))
    reminder_set = db.Column(db.Boolean, default=False)
    reminder_time = db.Column(db.DateTime)
    
    # Relationships
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    
    def to_dict(self):
        return {
            'id': self.public_id,
            'title': self.title,
            'description': self.description,
            'priority': self.priority,
            'due_date': self.due_date.isoformat() if self.due_date else None,
            'completed': self.completed,
            'time_estimate': self.time_estimate,
            'category': self.category,
            'reminder_set': self.reminder_set,
            'reminder_time': self.reminder_time.isoformat() if self.reminder_time else None
        }

class TimeBlock(db.Model):
    __tablename__ = 'time_blocks'
    
    id = db.Column(db.Integer, primary_key=True)
    public_id = db.Column(db.String(50), unique=True, default=lambda: str(uuid.uuid4()))
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text)
    start_time = db.Column(db.DateTime, nullable=False)
    end_time = db.Column(db.DateTime, nullable=False)
    category = db.Column(db.String(50), nullable=False)
    intensity = db.Column(db.Integer, default=3)  # 1-5 cognitive load
    completed = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relationships
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    
    def to_dict(self):
        return {
            'id': self.public_id,
            'title': self.title,
            'description': self.description,
            'start_time': self.start_time.isoformat(),
            'end_time': self.end_time.isoformat(),
            'category': self.category,
            'intensity': self.intensity,
            'completed': self.completed
        }

class BusinessTrip(db.Model):
    __tablename__ = 'business_trips'

    id = db.Column(db.Integer, primary_key=True)
    public_id = db.Column(db.String(50), unique=True, default=lambda: str(uuid.uuid4()))
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text)
    trip_type = db.Column(db.String(50), nullable=False)  # e.g., 'Maintenance', 'Inventory'
    start_date = db.Column(db.DateTime, nullable=False)
    end_date = db.Column(db.DateTime, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    # Relationships
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)

    def to_dict(self):
        return {
            'id': self.public_id,
            'title': self.title,
            'description': self.description,
            'trip_type': self.trip_type,
            'start_date': self.start_date.isoformat(),
            'end_date': self.end_date.isoformat(),
        }

class Achievement(db.Model):
    __tablename__ = 'achievements'
    
    id = db.Column(db.Integer, primary_key=True)
    public_id = db.Column(db.String(50), unique=True, default=lambda: str(uuid.uuid4()))
    name = db.Column(db.String(100), nullable=False)
    description = db.Column(db.String(255), nullable=False)
    icon = db.Column(db.String(20), default='🏆')
    achieved = db.Column(db.Boolean, default=False)
    achieved_at = db.Column(db.DateTime)
    progress = db.Column(db.Integer, default=0)
    target = db.Column(db.Integer)
    
    # Relationships
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    
    def to_dict(self):
        return {
            'id': self.public_id,
            'name': self.name,
            'description': self.description,
            'icon': self.icon,
            'achieved': self.achieved,
            'progress': self.progress,
            'target': self.target
        }

def init_db_data():
    """Initialize default data for the application"""
    from app import create_app
    app = create_app()
    
    with app.app_context():
        # Create default achievements if none exist
        if Achievement.query.count() == 0:
            achievements = [
                {
                    'name': '5-Day Streak',
                    'description': 'Complete tasks for 5 consecutive days',
                    'icon': '🔥',
                    'target': 5
                },
                {
                    'name': '10 Pomodoros',
                    'description': 'Complete 10 focus sessions',
                    'icon': '⏰',
                    'target': 10
                },
                {
                    'name': 'All Tasks Done',
                    'description': 'Complete all tasks in a day',
                    'icon': '⭐',
                    'target': 1
                },
                {
                    'name': 'Deep Work Master',
                    'description': 'Complete 20 hours of deep work',
                    'icon': '🧠',
                    'target': 20
                }
            ]
            
            for achievement in achievements:
                # Check if it already exists for this user
                if not Achievement.query.filter_by(name=achievement['name']).first():
                    db.session.add(Achievement(**achievement))
            
            db.session.commit()