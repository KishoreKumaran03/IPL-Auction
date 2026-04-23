CREATE DATABASE IF NOT EXISTS ipl_auction;
USE ipl_auction;

CREATE TABLE teams (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    short_name VARCHAR(10) NOT NULL,
    purse DECIMAL(12,2) NOT NULL DEFAULT 1200000000.00,
    overseas_count INT DEFAULT 0,
    indian_count INT DEFAULT 0,
    total_players INT DEFAULT 0
);

CREATE TABLE players (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    role ENUM('Batsman', 'Bowler', 'All-Rounder', 'Wicket-Keeper') NOT NULL,
    base_price DECIMAL(12,2) NOT NULL,
    current_bid DECIMAL(12,2) DEFAULT 0,
    previous_team VARCHAR(10),
    is_sold BOOLEAN DEFAULT FALSE,
    sold_to INT,
    FOREIGN KEY (sold_to) REFERENCES teams(id)
);

CREATE TABLE bids (
    id INT AUTO_INCREMENT PRIMARY KEY,
    player_id INT,
    team_id INT,
    amount DECIMAL(12,2) NOT NULL,
    bid_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (player_id) REFERENCES players(id),
    FOREIGN KEY (team_id) REFERENCES teams(id)
);

-- Seed Teams (₹120 Crore = 1,200,000,000)
INSERT INTO teams (name, short_name, purse) VALUES
('Chennai Super Kings', 'CSK', 1200000000.00),
('Delhi Capitals', 'DC', 1200000000.00),
('Gujarat Titans', 'GT', 1200000000.00),
('Kolkata Knight Riders', 'KKR', 1200000000.00),
('Lucknow Super Giants', 'LSG', 1200000000.00),
('Mumbai Indians', 'MI', 1200000000.00),
('Punjab Kings', 'PBKS', 1200000000.00),
('Rajasthan Royals', 'RR', 1200000000.00),
('Royal Challengers Bengaluru', 'RCB', 1200000000.00),
('Sunrisers Hyderabad', 'SRH', 1200000000.00);

-- Seed Players (Base Price ₹2 Crore = 20,000,000)
INSERT INTO players (name, role, base_price, previous_team) VALUES
('Shubman Gill', 'Batsman', 20000000, 'GT'),
('Travis Head', 'Batsman', 20000000, 'SRH'),
('Rinku Singh', 'Batsman', 20000000, 'KKR'),
('Rishabh Pant', 'Wicket-Keeper', 20000000, 'LSG'),
('Heinrich Klaasen', 'Wicket-Keeper', 20000000, 'SRH'),
('Cameron Green', 'All-Rounder', 20000000, 'KKR'),
('Hardik Pandya', 'All-Rounder', 20000000, 'MI'),
('Jasprit Bumrah', 'Bowler', 20000000, 'MI'),
('Mitchell Starc', 'Bowler', 20000000, 'KKR');
