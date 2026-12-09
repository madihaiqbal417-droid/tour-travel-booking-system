CREATE TABLE packages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  destination_id INT NOT NULL,
  title VARCHAR(150) NOT NULL,
  description TEXT NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  duration_days INT NOT NULL,
  start_date DATE NOT NULL,
  total_seats INT NOT NULL,
  seats_left INT NOT NULL,
  image VARCHAR(255),
  FOREIGN KEY (destination_id) REFERENCES destinations(id)
);

CREATE TABLE package_days (
  id INT AUTO_INCREMENT PRIMARY KEY,
  package_id INT NOT NULL,
  day_number INT NOT NULL,
  title VARCHAR(150) NOT NULL,
  description TEXT,
  FOREIGN KEY (package_id) REFERENCES packages(id) ON DELETE CASCADE
);