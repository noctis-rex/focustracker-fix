import os
from app import create_app

# Get environment (development, production, etc.)
env = os.getenv('FLASK_ENV', 'production')

# Create the application instance
application = create_app()

if __name__ == '__main__':
    # Run the application (only for development)
    application.run(host='0.0.0.0', port=int(os.getenv('PORT', 5000)), debug=(env == 'development'))