from flask_sqlalchemy import SQLAlchemy
from flask_login import LoginManager
from flask_migrate import Migrate
from flask_wtf.csrf import CSRFProtect
from flask_cors import CORS
from flask_restx import Api
from flask_mail import Mail

db = SQLAlchemy()
login_manager = LoginManager()
migrate = Migrate()
csrf = CSRFProtect()
cors = CORS()
api = Api(
    version='1.0',
    title='FocusTrack API',
    description='API for FocusTrack Business Goal Tracker',
    doc='/api/docs',
    prefix='/api'
)
mail = Mail()  # This initializes the Mail object