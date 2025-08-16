from flask import Blueprint, request, jsonify, current_app
from flask_restx import Resource, Namespace, fields
from flask_login import current_user, login_required
from .extensions import db
from app.models import Task, TimeBlock, Achievement, User, BusinessTrip
from datetime import datetime, timedelta
import uuid
import logging

bp = Blueprint('api', __name__)

# API Namespace definitions
tasks_ns = Namespace('tasks', description='Task operations')
time_blocks_ns = Namespace('time_blocks', description='Time block operations')
analytics_ns = Namespace('analytics', description='Analytics operations')
user_ns = Namespace('user', description='User operations')
business_trips_ns = Namespace('business_trips', description='Business trip operations')

# Model definitions
task_model = tasks_ns.model('Task', {
    'id': fields.String(description='Task identifier'),
    'title': fields.String(required=True, description='Task title'),
    'description': fields.String(description='Task description'),
    'priority': fields.String(description='Task priority'),
    'due_date': fields.String(description='Task due date'),
    'completed': fields.Boolean(description='Task completion status'),
    'time_estimate': fields.Integer(description='Estimated time in minutes'),
    'category': fields.String(description='Task category'),
    'reminder_set': fields.Boolean(description='Whether a reminder is set'),
    'reminder_time': fields.String(description='Reminder time')
})

time_block_model = time_blocks_ns.model('TimeBlock', {
    'id': fields.String(description='Time block identifier'),
    'title': fields.String(required=True, description='Time block title'),
    'description': fields.String(description='Time block description'),
    'start_time': fields.String(required=True, description='Start time'),
    'end_time': fields.String(required=True, description='End time'),
    'category': fields.String(required=True, description='Category'),
    'intensity': fields.Integer(description='Cognitive intensity (1-5)'),
    'completed': fields.Boolean(description='Completion status')
})

business_trip_model = business_trips_ns.model('BusinessTrip', {
    'id': fields.String(description='Business trip identifier'),
    'title': fields.String(required=True, description='Trip title'),
    'description': fields.String(description='Trip description'),
    'trip_type': fields.String(required=True, description='Type of trip'),
    'start_date': fields.String(required=True, description='Start date of the trip'),
    'end_date': fields.String(required=True, description='End date of the trip'),
})

achievement_model = analytics_ns.model('Achievement', {
    'id': fields.String(description='Achievement identifier'),
    'name': fields.String(description='Achievement name'),
    'description': fields.String(description='Achievement description'),
    'icon': fields.String(description='Achievement icon'),
    'achieved': fields.Boolean(description='Whether achievement is achieved'),
    'progress': fields.Integer(description='Progress toward achievement'),
    'target': fields.Integer(description='Target for achievement')
})

user_model = user_ns.model('User', {
    'id': fields.String(description='User identifier'),
    'email': fields.String(description='User email'),
    'name': fields.String(description='User name'),
    'created_at': fields.String(description='Account creation date'),
    'dark_mode': fields.Boolean(description='Dark mode preference'),
    'notification_preferences': fields.Raw(description='Notification preferences'),
    'weekly_goal': fields.Integer(description='Weekly focus goal in hours')
})

@tasks_ns.route('/')
class TaskList(Resource):
    @tasks_ns.doc('list_tasks')
    @login_required
    def get(self):
        """List all tasks for the current user"""
        tasks = Task.query.filter_by(user_id=current_user.id).all()
        return jsonify([task.to_dict() for task in tasks])
    
    @tasks_ns.doc('create_task')
    @tasks_ns.expect(task_model)
    @login_required
    def post(self):
        """Create a new task"""
        data = request.json
        task = Task(
            title=data['title'],
            description=data.get('description'),
            priority=data.get('priority', 'normal'),
            due_date=datetime.fromisoformat(data['due_date']) if data.get('due_date') else None,
            time_estimate=data.get('time_estimate'),
            category=data.get('category'),
            reminder_set=data.get('reminder_set', False),
            reminder_time=datetime.fromisoformat(data['reminder_time']) if data.get('reminder_time') else None,
            user_id=current_user.id
        )
        db.session.add(task)
        db.session.commit()
        return jsonify(task.to_dict()), 201

@tasks_ns.route('/<string:id>')
@tasks_ns.response(404, 'Task not found')
@tasks_ns.param('id', 'The task identifier')
class TaskResource(Resource):
    @login_required
    def get(self, id):
        """Get a task by ID"""
        task = Task.query.filter_by(public_id=id, user_id=current_user.id).first_or_404()
        return jsonify(task.to_dict())
    
    @tasks_ns.expect(task_model)
    @login_required
    def put(self, id):
        """Update a task"""
        task = Task.query.filter_by(public_id=id, user_id=current_user.id).first_or_404()
        data = request.json
        
        task.title = data.get('title', task.title)
        task.description = data.get('description', task.description)
        task.priority = data.get('priority', task.priority)
        task.due_date = datetime.fromisoformat(data['due_date']) if data.get('due_date') else task.due_date
        task.time_estimate = data.get('time_estimate', task.time_estimate)
        task.category = data.get('category', task.category)
        task.reminder_set = data.get('reminder_set', task.reminder_set)
        task.reminder_time = datetime.fromisoformat(data['reminder_time']) if data.get('reminder_time') else task.reminder_time
        
        if 'completed' in data:
            task.completed = data['completed']
            if task.completed and not task.completed_at:
                task.completed_at = datetime.utcnow()
        
        db.session.commit()
        return jsonify(task.to_dict())
    
    @login_required
    def delete(self, id):
        """Delete a task"""
        task = Task.query.filter_by(public_id=id, user_id=current_user.id).first_or_404()
        db.session.delete(task)
        db.session.commit()
        return '', 204

@time_blocks_ns.route('/')
class TimeBlockList(Resource):
    @login_required
    def get(self):
        """List all time blocks for the current user"""
        time_blocks = TimeBlock.query.filter_by(user_id=current_user.id).all()
        return jsonify([block.to_dict() for block in time_blocks])
    
    @time_blocks_ns.expect(time_block_model)
    @login_required
    def post(self):
        """Create a new time block"""
        data = request.json
        time_block = TimeBlock(
            title=data['title'],
            description=data.get('description'),
            start_time=datetime.fromisoformat(data['start_time']),
            end_time=datetime.fromisoformat(data['end_time']),
            category=data['category'],
            intensity=data.get('intensity', 3),
            user_id=current_user.id
        )
        db.session.add(time_block)
        db.session.commit()
        return jsonify(time_block.to_dict()), 201

@time_blocks_ns.route('/<string:id>')
@time_blocks_ns.response(404, 'Time block not found')
@time_blocks_ns.param('id', 'The time block identifier')
class TimeBlockResource(Resource):
    @login_required
    def get(self, id):
        """Get a time block by ID"""
        time_block = TimeBlock.query.filter_by(public_id=id, user_id=current_user.id).first_or_404()
        return jsonify(time_block.to_dict())
    
    @time_blocks_ns.expect(time_block_model)
    @login_required
    def put(self, id):
        """Update a time block"""
        time_block = TimeBlock.query.filter_by(public_id=id, user_id=current_user.id).first_or_404()
        data = request.json
        
        time_block.title = data.get('title', time_block.title)
        time_block.description = data.get('description', time_block.description)
        time_block.start_time = datetime.fromisoformat(data['start_time']) if data.get('start_time') else time_block.start_time
        time_block.end_time = datetime.fromisoformat(data['end_time']) if data.get('end_time') else time_block.end_time
        time_block.category = data.get('category', time_block.category)
        time_block.intensity = data.get('intensity', time_block.intensity)
        time_block.completed = data.get('completed', time_block.completed)
        
        db.session.commit()
        return jsonify(time_block.to_dict())
    
    @login_required
    def delete(self, id):
        """Delete a time block"""
        time_block = TimeBlock.query.filter_by(public_id=id, user_id=current_user.id).first_or_404()
        db.session.delete(time_block)
        db.session.commit()
        return '', 204

@analytics_ns.route('/stats')
class AnalyticsStats(Resource):
    @login_required
    def get(self):
        """Get user analytics and statistics"""
        # Get today's date range
        today = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
        week_start = today - timedelta(days=today.weekday())
        
        # Calculate task completion stats
        total_tasks = Task.query.filter_by(user_id=current_user.id).count()
        completed_tasks = Task.query.filter_by(user_id=current_user.id, completed=True).count()
        task_completion_rate = (completed_tasks / total_tasks * 100) if total_tasks > 0 else 0
        
        # Calculate daily task completion for the week
        weekly_data = []
        for i in range(7):
            day = week_start + timedelta(days=i)
            next_day = day + timedelta(days=1)
            
            day_tasks = Task.query.filter(
                Task.user_id == current_user.id,
                Task.created_at >= day,
                Task.created_at < next_day
            ).count()
            
            completed_day_tasks = Task.query.filter(
                Task.user_id == current_user.id,
                Task.completed == True,
                Task.completed_at >= day,
                Task.completed_at < next_day
            ).count()
            
            focus_hours = 0  # In a real app, this would calculate from time blocks
            
            weekly_data.append({
                'name': day.strftime('%a'),
                'tasks': completed_day_tasks,
                'focus': round(focus_hours, 1)
            })
        
        # Calculate streak
        streak = 0
        current_date = today
        while True:
            day_tasks = Task.query.filter(
                Task.user_id == current_user.id,
                Task.completed == True,
                Task.completed_at >= current_date,
                Task.completed_at < current_date + timedelta(days=1)
            ).count()
            
            if day_tasks > 0:
                streak += 1
                current_date -= timedelta(days=1)
            else:
                break
        
        # Calculate focus progress
        focus_hours = 0  # Would be calculated from time blocks in a real app
        focus_percentage = min(100, int((focus_hours / current_user.weekly_goal) * 100)) if current_user.weekly_goal > 0 else 0
        
        return jsonify({
            'task_completion_rate': round(task_completion_rate, 1),
            'total_tasks': total_tasks,
            'completed_tasks': completed_tasks,
            'weekly_data': weekly_data,
            'current_streak': streak,
            'focus_hours': round(focus_hours, 1),
            'weekly_goal': current_user.weekly_goal,
            'focus_percentage': focus_percentage
        })

@analytics_ns.route('/achievements')
class Achievements(Resource):
    @login_required
    def get(self):
        """Get user achievements"""
        achievements = Achievement.query.filter_by(user_id=current_user.id).all()
        return jsonify([a.to_dict() for a in achievements])
    
    @analytics_ns.expect(achievement_model)
    @login_required
    def post(self):
        """Create or update an achievement"""
        data = request.json
        achievement = Achievement.query.filter_by(
            user_id=current_user.id,
            name=data['name']
        ).first()
        
        if not achievement:
            achievement = Achievement(
                name=data['name'],
                description=data['description'],
                icon=data.get('icon', '🏆'),
                target=data.get('target'),
                user_id=current_user.id
            )
            db.session.add(achievement)
        
        achievement.progress = data.get('progress', achievement.progress)
        
        if achievement.target and achievement.progress >= achievement.target and not achievement.achieved:
            achievement.achieved = True
            achievement.achieved_at = datetime.utcnow()
        
        db.session.commit()
        return jsonify(achievement.to_dict())

@user_ns.route('/profile')
class UserProfile(Resource):
    @login_required
    def get(self):
        """Get current user profile"""
        return jsonify(current_user.to_dict())
    
    @user_ns.expect(user_model)
    @login_required
    def put(self):
        """Update user profile"""
        data = request.json
        current_user.name = data.get('name', current_user.name)
        
        if 'email' in data and data['email'] != current_user.email:
            # In a real app, this would require email verification
            current_user.email = data['email'].lower()
        
        current_user.dark_mode = data.get('dark_mode', current_user.dark_mode)
        current_user.weekly_goal = data.get('weekly_goal', current_user.weekly_goal)
        
        if 'notification_preferences' in data:
            current_user.notification_preferences = data['notification_preferences']
        
        db.session.commit()
        return jsonify(current_user.to_dict())

@user_ns.route('/subscription')
class UserSubscription(Resource):
    @login_required
    def get(self):
        """Get user subscription status"""
        # In a real app, this would check against a subscription database
        return jsonify({
            'is_pro': False,
            'plan': 'free',
            'expires_at': None
        })
    
    @user_ns.expect({'plan': fields.String(required=True)})
    @login_required
    def post(self):
        """Upgrade user subscription"""
        # In a real app, this would integrate with Stripe/PayPal
        plan = request.json.get('plan')
        
        if plan not in ['basic', 'pro']:
            return {'error': 'Invalid plan'}, 400
        
        # Process payment with Stripe
        try:
            # This is a placeholder for Stripe integration
            # In a real app, you'd use stripe.Customer.create and stripe.Subscription.create
            return {
                'success': True,
                'plan': plan,
                'message': 'Subscription upgraded successfully'
            }
        except Exception as e:
            current_app.logger.error(f"Payment error: {str(e)}")
            return {'error': 'Payment processing failed'}, 500

@business_trips_ns.route('/')
class BusinessTripList(Resource):
    @business_trips_ns.doc('list_business_trips')
    @login_required
    def get(self):
        """List all business trips for the current user"""
        trips = BusinessTrip.query.filter_by(user_id=current_user.id).all()
        return jsonify([trip.to_dict() for trip in trips])

    @business_trips_ns.doc('create_business_trip')
    @business_trips_ns.expect(business_trip_model)
    @login_required
    def post(self):
        """Create a new business trip"""
        data = request.json
        trip = BusinessTrip(
            title=data['title'],
            description=data.get('description'),
            trip_type=data['trip_type'],
            start_date=datetime.fromisoformat(data['start_date']),
            end_date=datetime.fromisoformat(data['end_date']),
            user_id=current_user.id
        )
        db.session.add(trip)
        db.session.commit()
        return jsonify(trip.to_dict()), 201

@business_trips_ns.route('/<string:id>')
@business_trips_ns.response(404, 'Business trip not found')
@business_trips_ns.param('id', 'The business trip identifier')
class BusinessTripResource(Resource):
    @login_required
    def get(self, id):
        """Get a business trip by ID"""
        trip = BusinessTrip.query.filter_by(public_id=id, user_id=current_user.id).first_or_404()
        return jsonify(trip.to_dict())

    @business_trips_ns.expect(business_trip_model)
    @login_required
    def put(self, id):
        """Update a business trip"""
        trip = BusinessTrip.query.filter_by(public_id=id, user_id=current_user.id).first_or_404()
        data = request.json

        trip.title = data.get('title', trip.title)
        trip.description = data.get('description', trip.description)
        trip.trip_type = data.get('trip_type', trip.trip_type)
        trip.start_date = datetime.fromisoformat(data['start_date']) if data.get('start_date') else trip.start_date
        trip.end_date = datetime.fromisoformat(data['end_date']) if data.get('end_date') else trip.end_date

        db.session.commit()
        return jsonify(trip.to_dict())

    @login_required
    def delete(self, id):
        """Delete a business trip"""
        trip = BusinessTrip.query.filter_by(public_id=id, user_id=current_user.id).first_or_404()
        db.session.delete(trip)
        db.session.commit()
        return '', 204

    