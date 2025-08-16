import unittest
from app import create_app, db
from app.models import User, Task, TimeBlock, Achievement

class UserModelCase(unittest.TestCase):
    def setUp(self):
        self.app = create_app('testing')
        self.app_context = self.app.app_context()
        self.app_context.push()
        db.create_all()

    def tearDown(self):
        db.session.remove()
        db.drop_all()
        self.app_context.pop()

    def test_password_hashing(self):
        u = User(email='test@example.com', name='test')
        u.set_password('cat')
        self.assertFalse(u.check_password('dog'))
        self.assertTrue(u.check_password('cat'))

    def test_task_relationship(self):
        u = User(email='test@example.com', name='test')
        t = Task(title='test task', user=u)
        db.session.add(u)
        db.session.add(t)
        db.session.commit()
        self.assertEqual(u.tasks.count(), 1)
        self.assertEqual(u.tasks.first().title, 'test task')

    def test_time_block_relationship(self):
        u = User(email='test@example.com', name='test')
        tb = TimeBlock(title='test block', start_time='2025-08-15T10:00:00', end_time='2025-08-15T11:00:00', category='work', user=u)
        db.session.add(u)
        db.session.add(tb)
        db.session.commit()
        self.assertEqual(u.time_blocks.count(), 1)
        self.assertEqual(u.time_blocks.first().title, 'test block')

    def test_achievement_relationship(self):
        u = User(email='test@example.com', name='test')
        a = Achievement(name='test achievement', description='test description', user=u)
        db.session.add(u)
        db.session.add(a)
        db.session.commit()
        self.assertEqual(u.achievements.count(), 1)
        self.assertEqual(u.achievements.first().name, 'test achievement')

if __name__ == '__main__':
    unittest.main()
