import pytest
from app import create_app
from app.models import User, Task, TimeBlock
from datetime import datetime, timedelta
import json

@pytest.fixture
def client():
    app = create_app('testing')
    app.config['TESTING'] = True
    
    with app.test_client() as client:
        with app.app_context():
            # Create test user
            user = User(
                email='test@example.com',
                name='Test User',
                dark_mode=True
            )
            user.set_password('test123')
            user.is_active = True
            
            # Create some test data
            task1 = Task(
                title='Test Task 1',
                priority='high',
                due_date=datetime.utcnow() + timedelta(days=1),
                user=user
            )
            
            task2 = Task(
                title='Test Task 2',
                priority='normal',
                completed=True,
                user=user
            )
            
            time_block = TimeBlock(
                title='Test Block',
                start_time=datetime.utcnow(),
                end_time=datetime.utcnow() + timedelta(hours=2),
                category='Planning',
                user=user
            )
            
            # Add to database
            db.session.add(user)
            db.session.add(task1)
            db.session.add(task2)
            db.session.add(time_block)
            db.session.commit()
            
        yield client
        
        # Cleanup
        with app.app_context():
            db.session.remove()
            db.drop_all()

def test_login(client):
    """Test user login"""
    response = client.post('/login', data={
        'email': 'test@example.com',
        'password': 'test123'
    }, follow_redirects=True)
    
    assert response.status_code == 200
    assert b'FocusTrack' in response.data

def test_api_tasks(client):
    """Test tasks API endpoints"""
    # Login first
    client.post('/login', data={
        'email': 'test@example.com',
        'password': 'test123'
    })
    
    # Get tasks
    response = client.get('/api/tasks/')
    assert response.status_code == 200
    data = json.loads(response.data)
    assert len(data) == 2
    
    # Create new task
    new_task = {
        'title': 'New Test Task',
        'priority': 'medium',
        'due_date': (datetime.utcnow() + timedelta(days=2)).isoformat()
    }
    response = client.post('/api/tasks/', json=new_task)
    assert response.status_code == 201
    data = json.loads(response.data)
    assert data['title'] == 'New Test Task'
    
    # Get updated tasks
    response = client.get('/api/tasks/')
    assert response.status_code == 200
    data = json.loads(response.data)
    assert len(data) == 3
    
    # Update task
    task_id = data[2]['id']
    updated_task = {
        'title': 'Updated Task',
        'completed': True
    }
    response = client.put(f'/api/tasks/{task_id}', json=updated_task)
    assert response.status_code == 200
    data = json.loads(response.data)
    assert data['title'] == 'Updated Task'
    assert data['completed'] is True
    
    # Delete task
    response = client.delete(f'/api/tasks/{task_id}')
    assert response.status_code == 204
    
    # Verify deletion
    response = client.get('/api/tasks/')
    assert response.status_code == 200
    data = json.loads(response.data)
    assert len(data) == 2

def test_api_time_blocks(client):
    """Test time blocks API endpoints"""
    # Login first
    client.post('/login', data={
        'email': 'test@example.com',
        'password': 'test123'
    })
    
    # Get time blocks
    response = client.get('/api/time_blocks/')
    assert response.status_code == 200
    data = json.loads(response.data)
    assert len(data) == 1
    
    # Create new time block
    new_block = {
        'title': 'New Time Block',
        'start_time': (datetime.utcnow() + timedelta(hours=1)).isoformat(),
        'end_time': (datetime.utcnow() + timedelta(hours=3)).isoformat(),
        'category': 'Meetings'
    }
    response = client.post('/api/time_blocks/', json=new_block)
    assert response.status_code == 201
    data = json.loads(response.data)
    assert data['title'] == 'New Time Block'
    
    # Update time block
    block_id = data['id']
    updated_block = {
        'title': 'Updated Block',
        'completed': True
    }
    response = client.put(f'/api/time_blocks/{block_id}', json=updated_block)
    assert response.status_code == 200
    data = json.loads(response.data)
    assert data['title'] == 'Updated Block'
    assert data['completed'] is True
    
    # Delete time block
    response = client.delete(f'/api/time_blocks/{block_id}')
    assert response.status_code == 204
    
    # Verify deletion
    response = client.get('/api/time_blocks/')
    assert response.status_code == 200
    data = json.loads(response.data)
    assert len(data) == 1

def test_api_analytics(client):
    """Test analytics API endpoints"""
    # Login first
    client.post('/login', data={
        'email': 'test@example.com',
        'password': 'test123'
    })
    
    # Get analytics stats
    response = client.get('/api/analytics/stats')
    assert response.status_code == 200
    data = json.loads(response.data)
    assert 'task_completion_rate' in data
    assert 'weekly_data' in data
    assert 'current_streak' in data
    assert 'focus_hours' in data
    
    # Get achievements
    response = client.get('/api/analytics/achievements')
    assert response.status_code == 200
    data = json.loads(response.data)
    assert len(data) > 0

def test_api_user_profile(client):
    """Test user profile API endpoints"""
    # Login first
    client.post('/login', data={
        'email': 'test@example.com',
        'password': 'test123'
    })

    # Get user profile
    response = client.get('/api/user/profile')
    assert response.status_code == 200
    data = json.loads(response.data)
    assert data['email'] == 'test@example.com'

    # Update user profile
    updated_profile = {
        'name': 'Test User Updated',
        'dark_mode': False
    }
    response = client.put('/api/user/profile', json=updated_profile)
    assert response.status_code == 200
    data = json.loads(response.data)
    assert data['name'] == 'Test User Updated'
    assert data['dark_mode'] is False
