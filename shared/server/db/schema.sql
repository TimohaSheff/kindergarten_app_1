-- Таблица пользователей
CREATE TABLE IF NOT EXISTS users (
    user_id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    phone VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Таблица групп
CREATE TABLE IF NOT EXISTS groups (
    group_id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    age_range VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Таблица детей
CREATE TABLE IF NOT EXISTS children (
    child_id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    date_of_birth DATE NOT NULL,
    parent_id INTEGER REFERENCES users(user_id),
    group_id INTEGER REFERENCES groups(group_id),
    allergies TEXT[],
    photo_path VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Таблица посещаемости
CREATE TABLE IF NOT EXISTS attendance (
    attendance_id SERIAL PRIMARY KEY,
    child_id INTEGER REFERENCES children(child_id),
    date DATE NOT NULL,
    is_present BOOLEAN NOT NULL
);

-- Таблица услуг
CREATE TABLE IF NOT EXISTS services (
    service_id SERIAL PRIMARY KEY,
    service_name VARCHAR(100) NOT NULL,
    description TEXT,
    price DECIMAL(10,2),
    duration VARCHAR(50),
    total_price DECIMAL(10,2),
    days_of_week TEXT,
    time VARCHAR(50),
    teachers TEXT,
    category VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Таблица связи детей и услуг
CREATE TABLE IF NOT EXISTS child_services (
    child_id INTEGER REFERENCES children(child_id),
    service_id INTEGER REFERENCES services(service_id),
    PRIMARY KEY (child_id, service_id)
);

-- Таблица заявок на услуги
CREATE TABLE IF NOT EXISTS service_application (
    application_id SERIAL PRIMARY KEY,
    parent_id INTEGER REFERENCES users(user_id),
    teacher_id INTEGER[],
    child_id INTEGER REFERENCES children(child_id),
    is_accepted BOOLEAN DEFAULT FALSE,
    service_id INTEGER REFERENCES services(service_id)
);

-- Таблица посещаемости платных услуг
CREATE TABLE IF NOT EXISTS paid_services_attendance (
    attendance_id SERIAL PRIMARY KEY,
    service_id INTEGER REFERENCES services(service_id) ON DELETE CASCADE,
    child_id INTEGER REFERENCES children(child_id) ON DELETE CASCADE,
    date DATE NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'present',
    payment_status VARCHAR(20) DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Добавляем поле services в таблицу children
ALTER TABLE children ADD COLUMN IF NOT EXISTS services INTEGER[] DEFAULT NULL;

-- Таблица рекомендаций
CREATE TABLE IF NOT EXISTS recommendations (
    recommendation_id SERIAL PRIMARY KEY,
    child_id INTEGER REFERENCES children(child_id) ON DELETE CASCADE,
    user_id INTEGER REFERENCES users(user_id),
    parent_id INTEGER REFERENCES users(user_id),
    recommendation_text TEXT NOT NULL,
    date DATE DEFAULT CURRENT_DATE,
    is_sent BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
); 