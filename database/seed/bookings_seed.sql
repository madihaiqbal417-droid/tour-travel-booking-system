-- Bookings seed (customers: user ids 2 to 6)
INSERT INTO bookings (id, user_id, package_id, num_travelers, total_price, status) VALUES
(1, 2, 1, 2, 90000.00, 'Confirmed'),
(2, 3, 2, 3, 84000.00, 'Pending'),
(3, 4, 6, 2, 24000.00, 'Confirmed'),
(4, 5, 4, 1, 30000.00, 'Cancelled'),
(5, 6, 7, 4, 60000.00, 'Confirmed'),
(6, 2, 5, 2, 52000.00, 'Pending');

-- Travelers seed (count matches num_travelers)
INSERT INTO travelers (booking_id, full_name, age) VALUES
(1, 'Ayesha Khan', 28),
(1, 'Bilal Khan', 30),
(2, 'Ali Raza', 32),
(2, 'Sara Raza', 29),
(2, 'Hina Raza', 8),
(3, 'Sana Malik', 26),
(3, 'Rabia Malik', 24),
(4, 'Hamza Tariq', 35),
(5, 'Zainab Noor', 27),
(5, 'Usman Noor', 30),
(5, 'Maryam Noor', 25),
(5, 'Hassan Noor', 5),
(6, 'Ayesha Khan', 28),
(6, 'Fatima Khan', 22);

-- Seats update (Cancelled booking ki seats wapas nahi kati)
UPDATE packages SET seats_left = seats_left - 2 WHERE id = 1;
UPDATE packages SET seats_left = seats_left - 3 WHERE id = 2;
UPDATE packages SET seats_left = seats_left - 2 WHERE id = 6;
UPDATE packages SET seats_left = seats_left - 4 WHERE id = 7;
UPDATE packages SET seats_left = seats_left - 2 WHERE id = 5;