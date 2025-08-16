from flask_wtf import FlaskForm
from wtforms import StringField, PasswordField, BooleanField, SubmitField, SelectField
from wtforms.validators import DataRequired, Email, EqualTo, Length, ValidationError
from app.models import User

class LoginForm(FlaskForm):
    email = StringField('Email', validators=[DataRequired(), Email()])
    password = PasswordField('Password', validators=[DataRequired()])
    remember_me = BooleanField('Remember Me')
    submit = SubmitField('Sign In')

class RegistrationForm(FlaskForm):
    name = StringField('Full Name', validators=[DataRequired(), Length(min=2, max=100)])
    email = StringField('Email', validators=[DataRequired(), Email()])
    password = PasswordField('Password', validators=[
        DataRequired(),
        Length(min=8, message='Password must be at least 8 characters long')
    ])
    password2 = PasswordField('Confirm Password', validators=[
        DataRequired(),
        EqualTo('password', message='Passwords must match')
    ])
    submit = SubmitField('Register')

    def validate_email(self, email):
        user = User.query.filter_by(email=email.data.lower()).first()
        if user:
            raise ValidationError('Please use a different email address.')

class ResetPasswordRequestForm(FlaskForm):
    email = StringField('Email', validators=[DataRequired(), Email()])
    submit = SubmitField('Request Password Reset')

class ResetPasswordForm(FlaskForm):
    password = PasswordField('New Password', validators=[
        DataRequired(),
        Length(min=8, message='Password must be at least 8 characters long')
    ])
    password2 = PasswordField('Confirm New Password', validators=[
        DataRequired(),
        EqualTo('password', message='Passwords must match')
    ])
    submit = SubmitField('Reset Password')

class ProfileForm(FlaskForm):
    name = StringField('Full Name', validators=[DataRequired(), Length(min=2, max=100)])
    email = StringField('Email', validators=[DataRequired(), Email()])
    dark_mode = BooleanField('Dark Mode')
    weekly_goal = SelectField('Weekly Focus Goal', choices=[
        ('10', '10 hours'),
        ('15', '15 hours'),
        ('20', '20 hours'),
        ('25', '25 hours'),
        ('30', '30 hours')
    ], coerce=int)
    task_reminders = BooleanField('Task Reminders')
    focus_alerts = BooleanField('Focus Session Alerts')
    achievements = BooleanField('Achievement Notifications')
    submit = SubmitField('Save Changes')

class TimeBlockForm(FlaskForm):
    title = StringField('Title', validators=[DataRequired(), Length(max=200)])
    description = StringField('Description', validators=[Length(max=500)])
    start_time = StringField('Start Time', validators=[DataRequired()])
    end_time = StringField('End Time', validators=[DataRequired()])
    category = SelectField('Category', choices=[
        ('Planning', 'Planning'),
        ('Meetings', 'Meetings'),
        ('Development', 'Development'),
        ('Client Work', 'Client Work'),
        ('Admin', 'Admin')
    ])
    intensity = SelectField('Intensity', choices=[
        ('1', 'Very Low'),
        ('2', 'Low'),
        ('3', 'Medium'),
        ('4', 'High'),
        ('5', 'Very High')
    ], coerce=int)
    submit = SubmitField('Save Time Block')