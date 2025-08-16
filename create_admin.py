import os
from app import create_app, db
from app.models import User

def create_admin_user():
    app = create_app()
    with app.app_context():
        admin_email = os.environ.get('ADMIN_EMAIL', 'admin@example.com')
        admin_password = os.environ.get('ADMIN_PASSWORD', 'adminpassword')

        user = User.query.filter_by(email=admin_email).first()
        if user is None:
            user = User(email=admin_email, name='Admin', is_admin=True, is_active=True)
            user.set_password(admin_password)
            db.session.add(user)
            db.session.commit()
            print(f'Admin user {admin_email} created successfully.')
        else:
            print(f'Admin user {admin_email} already exists.')
            if not user.is_admin:
                user.is_admin = True
                db.session.commit()
                print(f'User {admin_email} updated to admin.')
            if not user.is_active:
                user.is_active = True
                db.session.commit()
                print(f'User {admin_email} activated.')

if __name__ == '__main__':
    create_admin_user()