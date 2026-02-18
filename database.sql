
-- Database Schema for Tushar Online
CREATE DATABASE IF NOT EXISTS tushar_online;
USE tushar_online;

-- Customers Table
CREATE TABLE IF NOT EXISTS customers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(20) NOT NULL UNIQUE,
    plan ENUM('5 Mbps', '10 Mbps', '20 Mbps', 'Corporate') NOT NULL,
    status ENUM('Active', 'Suspended', 'Pending') DEFAULT 'Active',
    due DECIMAL(10, 2) DEFAULT 0.00,
    area VARCHAR(255),
    data_used DECIMAL(10, 2) DEFAULT 0.00,
    data_limit DECIMAL(10, 2) DEFAULT 500.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Transactions Table
CREATE TABLE IF NOT EXISTS transactions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    customer_id INT,
    customer_name VARCHAR(255),
    amount DECIMAL(10, 2) NOT NULL,
    method ENUM('bKash', 'Cash') NOT NULL,
    trx_id VARCHAR(50),
    date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE SET NULL
);

-- Mikrotik Nodes Table
CREATE TABLE IF NOT EXISTS mikrotik_nodes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    identity VARCHAR(255) NOT NULL,
    ip VARCHAR(50) NOT NULL,
    cpu INT DEFAULT 0,
    uptime VARCHAR(50),
    active_users INT DEFAULT 0,
    status ENUM('Connected', 'Disconnected') DEFAULT 'Connected',
    current_config TEXT,
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Seed Initial Data
INSERT INTO customers (name, phone, plan, status, due, area, data_used, data_limit) VALUES 
('John Doe', '01711223344', '10 Mbps', 'Active', 0.00, 'Dhaka-Central', 145.00, 500.00),
('Saleh Ahmed', '01822334455', '20 Mbps', 'Active', 500.00, 'Uttara', 390.00, 1000.00),
('Karim Enterprise', '01933445566', 'Corporate', 'Active', 0.00, 'Motijheel', 1205.00, 5000.00),
('Abdul Hai', '01544556677', '5 Mbps', 'Suspended', 1200.00, 'Banani', 12.00, 300.00);

INSERT INTO mikrotik_nodes (identity, ip, cpu, uptime, active_users, status, current_config) VALUES 
('Main-Router-M1', '192.168.88.1', 12, '3d 5h', 450, 'Connected', '/ip address\nadd address=192.168.88.1/24 interface=ether2 network=192.168.88.0'),
('Branch-Router-B1', '10.10.1.1', 45, '10h', 85, 'Connected', '/ip pool\nadd name=pool1 ranges=10.10.1.10-10.10.1.100');
