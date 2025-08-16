import unittest
from app import create_app, db
from app.models import User

class AuthModelCase(unittest.TestCase):
    def setUp(self):
        self.app = create_app('testing')
        self.app_context = self.app.app_context()
        self.app_context.push()
        db.create_all()
        self.client = self.app.test_client()

    def tearDown(self):
        db.session.remove()
        db.drop_all()
        self.app_context.pop()

    def test_register_user(self):
        response = self.client.post('/register', data={
            'name': 'test',
            'email': 'test@example.com',
            'password': 'cat',
            'confirm_password': 'cat'
        }, follow_redirects=True)
        self.assertEqual(response.status_code, 200)
        user = User.query.filter_by(email='test@example.com').first()
        self.assertIsNotNone(user)
        self.assertEqual(user.name, 'test')

    def test_login_logout(self):
        # Register a user
        self.client.post('/register', data={
            'name': 'test',
            'email': 'test@example.com',
            'password': 'cat',
            'confirm_password': 'cat'
        }, follow_redirects=True)

        # Login
        response = self.client.post('/login', data={
            'email': 'test@example.com',
            'password': 'cat'
        }, follow_redirects=True)
        self.assertEqual(response.status_code, 200)

        # Logout
        response = self.client.get('/logout', follow_redirects=True)
        self.assertEqual(response.status_code, 200)

if __name__ == '__main__':
    unittest.main()
