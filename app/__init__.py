import os
from flask import Flask
from .config import config
from .extensions import db, login_manager, migrate, csrf, cors, api as rest_api, mail

from .models import User

def create_app(config_name=None):
    print("create_app called")
    if config_name is None:
        config_name = os.getenv('FLASK_ENV', 'default')

    app = Flask(__name__, static_folder='static', template_folder='templates')
    app.config.from_object(config[config_name])

    # Initialize extensions
    print("Initializing extensions...")
    db.init_app(app)
    login_manager.init_app(app)
    migrate.init_app(app, db)
    csrf.init_app(app)
    cors.init_app(app)
    rest_api.init_app(app)
    mail.init_app(app)
    print("Extensions initialized.")

    # Login manager configuration
    login_manager.login_view = 'auth.login'
    login_manager.login_message_category = 'info'

    @login_manager.user_loader
    def load_user(user_id):
        return User.query.get(int(user_id))

    # Register blueprints
    print("Registering blueprints...")
    from .auth import bp as auth_bp
    app.register_blueprint(auth_bp)
    print("Auth blueprint registered.")

    from .routes import bp as routes_bp
    app.register_blueprint(routes_bp)
    print("Routes blueprint registered.")

    from .api import bp as api_bp
    app.register_blueprint(api_bp, url_prefix='/api')
    print("API blueprint registered.")

    # Register API namespaces
    print("Registering API namespaces...")
    from .api import tasks_ns, time_blocks_ns, analytics_ns, user_ns, business_trips_ns
    rest_api.add_namespace(tasks_ns)
    rest_api.add_namespace(time_blocks_ns)
    rest_api.add_namespace(analytics_ns)
    rest_api.add_namespace(user_ns)
    rest_api.add_namespace(business_trips_ns)
    print("API namespaces registered.")

    # Error handlers
    @app.errorhandler(404)
    def not_found_error(error):
        return {'error': 'Not found'}, 404

    @app.errorhandler(500)
    def internal_error(error):
        db.session.rollback()
        return {'error': 'Internal server error'}, 500

    print("App creation complete.")
    return app