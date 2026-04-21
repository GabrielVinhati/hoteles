-- =============================================
-- Altairis Travel Backoffice - Initial Schema
-- =============================================

-- Hotels table
CREATE TABLE hotels (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    address VARCHAR(500),
    city VARCHAR(255) NOT NULL,
    country VARCHAR(255) NOT NULL,
    stars INTEGER CHECK (stars >= 1 AND stars <= 5),
    phone VARCHAR(50),
    email VARCHAR(255),
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_hotels_city ON hotels(city);
CREATE INDEX idx_hotels_country ON hotels(country);
CREATE INDEX idx_hotels_active ON hotels(active);
CREATE INDEX idx_hotels_stars ON hotels(stars);

-- Room types table
CREATE TABLE room_types (
    id BIGSERIAL PRIMARY KEY,
    hotel_id BIGINT NOT NULL REFERENCES hotels(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    max_occupancy INTEGER,
    base_price_per_night NUMERIC(10, 2),
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_room_types_hotel_id ON room_types(hotel_id);

-- Availability table
CREATE TABLE availability (
    id BIGSERIAL PRIMARY KEY,
    room_type_id BIGINT NOT NULL REFERENCES room_types(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    available_rooms INTEGER NOT NULL DEFAULT 0,
    price_per_night NUMERIC(10, 2),
    CONSTRAINT uq_availability_room_date UNIQUE (room_type_id, date)
);

CREATE INDEX idx_availability_date ON availability(date);
CREATE INDEX idx_availability_room_type_id ON availability(room_type_id);

-- Reservations table
CREATE TABLE reservations (
    id BIGSERIAL PRIMARY KEY,
    hotel_id BIGINT NOT NULL REFERENCES hotels(id),
    room_type_id BIGINT NOT NULL REFERENCES room_types(id),
    guest_name VARCHAR(255) NOT NULL,
    guest_email VARCHAR(255),
    check_in DATE NOT NULL,
    check_out DATE NOT NULL,
    number_of_rooms INTEGER NOT NULL DEFAULT 1,
    total_price NUMERIC(10, 2),
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'CONFIRMED', 'CANCELLED', 'CHECKED_IN', 'CHECKED_OUT')),
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_reservations_hotel_id ON reservations(hotel_id);
CREATE INDEX idx_reservations_room_type_id ON reservations(room_type_id);
CREATE INDEX idx_reservations_status ON reservations(status);
CREATE INDEX idx_reservations_check_in ON reservations(check_in);
CREATE INDEX idx_reservations_check_out ON reservations(check_out);

-- =============================================
-- Seed Data
-- =============================================

-- Hotels (15 across various cities/countries)
INSERT INTO hotels (name, address, city, country, stars, phone, email, active) VALUES
('Grand Plaza Hotel', 'Av. Corrientes 1234', 'Buenos Aires', 'Argentina', 5, '+54 11 4567-8900', 'info@grandplaza.com.ar', true),
('Hotel Patagonia Sur', 'Calle San Martín 567', 'Bariloche', 'Argentina', 4, '+54 294 442-1100', 'reservas@patagoniasur.com.ar', true),
('Copacabana Palace', 'Av. Atlântica 1702', 'Rio de Janeiro', 'Brazil', 5, '+55 21 2548-7070', 'reservations@copacabana.com.br', true),
('Hotel Vila Madalena', 'Rua Aspicuelta 45', 'São Paulo', 'Brazil', 3, '+55 11 3032-4500', 'contato@vilamadalena.com.br', true),
('Ritz Madrid', 'Plaza de la Lealtad 5', 'Madrid', 'Spain', 5, '+34 91 701 6767', 'info@ritzmadrid.es', true),
('Hotel Gothic Quarter', 'Carrer de Ferran 42', 'Barcelona', 'Spain', 4, '+34 93 301 1404', 'info@gothicquarter.es', true),
('Le Marais Boutique', '15 Rue des Archives', 'Paris', 'France', 4, '+33 1 42 72 72 22', 'contact@lemarais.fr', true),
('Hotel Trastevere', 'Via della Lungaretta 88', 'Rome', 'Italy', 3, '+39 06 581 4713', 'info@hoteltrastevere.it', true),
('Santorini Blue', 'Oia Main Street 12', 'Santorini', 'Greece', 5, '+30 22860 71234', 'stay@santoriniblue.gr', true),
('The Kensington', '109 Queen''s Gate', 'London', 'United Kingdom', 4, '+44 20 7589 6300', 'reservations@thekensington.co.uk', true),
('Hotel Florencia Centro', 'Calle 5 de Mayo 61', 'Mexico City', 'Mexico', 3, '+52 55 5518 1440', 'reservas@florenciacentro.mx', true),
('Cusco Heritage Inn', 'Calle Hatunrumiyoc 487', 'Cusco', 'Peru', 4, '+51 84 232211', 'info@cuscoheritage.pe', true),
('Cartagena Colonial', 'Calle de la Iglesia 35-81', 'Cartagena', 'Colombia', 5, '+57 5 664 9494', 'reservas@cartagenacolonial.co', true),
('Hotel Cabo Luxury', 'Blvd. Paseo de la Marina 4', 'Los Cabos', 'Mexico', 5, '+52 624 163 0000', 'info@cabooluxury.mx', true),
('Montevideo Harbor', 'Rambla 25 de Agosto 580', 'Montevideo', 'Uruguay', 3, '+598 2916 0004', 'info@mvdharbor.uy', true);

-- Room Types (3-4 per hotel)
INSERT INTO room_types (hotel_id, name, description, max_occupancy, base_price_per_night) VALUES
-- Grand Plaza Hotel (1)
(1, 'Standard Single', 'Comfortable single room with city view', 1, 120.00),
(1, 'Deluxe Double', 'Spacious double room with balcony and river view', 2, 220.00),
(1, 'Executive Suite', 'Luxury suite with separate living area and panoramic views', 3, 450.00),
(1, 'Presidential Suite', 'Top-floor suite with private terrace and butler service', 4, 950.00),
-- Hotel Patagonia Sur (2)
(2, 'Mountain View Single', 'Cozy room facing the Andes', 1, 95.00),
(2, 'Lake View Double', 'Double room overlooking Nahuel Huapi lake', 2, 180.00),
(2, 'Cabin Suite', 'Rustic cabin-style suite with fireplace', 4, 350.00),
-- Copacabana Palace (3)
(3, 'Classic Room', 'Elegant room with partial ocean view', 2, 280.00),
(3, 'Ocean Front Suite', 'Beachfront suite with floor-to-ceiling windows', 2, 520.00),
(3, 'Penthouse', 'Exclusive penthouse with private pool', 4, 1200.00),
-- Hotel Vila Madalena (4)
(4, 'Standard Room', 'Modern room in the heart of Vila Madalena', 2, 75.00),
(4, 'Superior Room', 'Larger room with work desk and minibar', 2, 110.00),
(4, 'Family Room', 'Spacious room with two queen beds', 4, 160.00),
-- Ritz Madrid (5)
(5, 'Classic Room', 'Timeless elegance with garden views', 2, 350.00),
(5, 'Grand Deluxe', 'Premium room with Prado Museum views', 2, 550.00),
(5, 'Royal Suite', 'Magnificent suite with antique furnishings', 3, 1100.00),
-- Hotel Gothic Quarter (6)
(6, 'Cozy Single', 'Charming room in historic building', 1, 85.00),
(6, 'Gothic Double', 'Double room with exposed stone walls', 2, 150.00),
(6, 'Terrace Suite', 'Suite with private rooftop terrace', 3, 280.00),
-- Le Marais Boutique (7)
(7, 'Parisian Single', 'Intimate room with French balcony', 1, 140.00),
(7, 'Marais Double', 'Elegant double with designer furnishings', 2, 240.00),
(7, 'Duplex Suite', 'Two-level suite with spiral staircase', 3, 420.00),
-- Hotel Trastevere (8)
(8, 'Economy Room', 'Simple but comfortable room', 2, 65.00),
(8, 'Classic Double', 'Traditional Roman-style double room', 2, 110.00),
(8, 'Family Triple', 'Room with three beds for families', 3, 155.00),
-- Santorini Blue (9)
(9, 'Cave Room', 'Iconic whitewashed cave room', 2, 220.00),
(9, 'Sunset Suite', 'Suite with caldera views and private jacuzzi', 2, 480.00),
(9, 'Honeymoon Villa', 'Private villa with plunge pool', 2, 750.00),
-- The Kensington (10)
(10, 'Classic Single', 'Refined single room near Hyde Park', 1, 170.00),
(10, 'Deluxe Twin', 'Twin room with Victorian decor', 2, 290.00),
(10, 'Townhouse Suite', 'Multi-room suite with drawing room', 4, 580.00),
-- Hotel Florencia Centro (11)
(11, 'Standard', 'Central location, basic amenities', 2, 45.00),
(11, 'Superior', 'Upgraded room with Zocalo views', 2, 75.00),
(11, 'Junior Suite', 'Suite with sitting area', 3, 120.00),
-- Cusco Heritage Inn (12)
(12, 'Colonial Single', 'Room with original Inca stonework', 1, 60.00),
(12, 'Heritage Double', 'Double room in colonial courtyard wing', 2, 110.00),
(12, 'Inca Suite', 'Premium suite with Plaza de Armas views', 3, 200.00),
-- Cartagena Colonial (13)
(13, 'Standard Room', 'Room in restored colonial mansion', 2, 150.00),
(13, 'Pool View Suite', 'Suite overlooking the courtyard pool', 2, 280.00),
(13, 'Colonial Penthouse', 'Rooftop penthouse with ocean views', 4, 550.00),
-- Hotel Cabo Luxury (14)
(14, 'Ocean Room', 'Room with Sea of Cortez views', 2, 250.00),
(14, 'Beach Suite', 'Ground-floor suite with beach access', 2, 420.00),
(14, 'Villa Suite', 'Private villa with infinity pool', 4, 900.00),
-- Montevideo Harbor (15)
(15, 'Standard Single', 'Comfortable room near the port', 1, 55.00),
(15, 'Harbor Double', 'Double room with harbor views', 2, 90.00),
(15, 'Rambla Suite', 'Suite overlooking the Rambla promenade', 3, 150.00);

-- Availability records for the next 30 days
-- We generate availability for a selection of room types
DO $$
DECLARE
    d DATE;
    rt RECORD;
BEGIN
    FOR d IN SELECT generate_series(CURRENT_DATE, CURRENT_DATE + INTERVAL '30 days', '1 day')::date LOOP
        FOR rt IN SELECT id, base_price_per_night FROM room_types LOOP
            INSERT INTO availability (room_type_id, date, available_rooms, price_per_night)
            VALUES (
                rt.id,
                d,
                FLOOR(RANDOM() * 8 + 2)::int, -- 2-9 rooms available
                CASE
                    WHEN EXTRACT(DOW FROM d) IN (0, 6)
                    THEN ROUND((rt.base_price_per_night * (1.15 + RANDOM() * 0.10))::numeric, 2)
                    ELSE ROUND((rt.base_price_per_night * (0.95 + RANDOM() * 0.10))::numeric, 2)
                END
            );
        END LOOP;
    END LOOP;
END $$;

-- Reservations (20 in various statuses)
INSERT INTO reservations (hotel_id, room_type_id, guest_name, guest_email, check_in, check_out, number_of_rooms, total_price, status) VALUES
(1, 1, 'Carlos Mendez', 'carlos.mendez@email.com', CURRENT_DATE + 2, CURRENT_DATE + 5, 1, 360.00, 'CONFIRMED'),
(1, 2, 'Laura Fernández', 'laura.f@email.com', CURRENT_DATE + 1, CURRENT_DATE + 4, 1, 660.00, 'CONFIRMED'),
(1, 3, 'Ricardo Torres', 'rtorres@business.com', CURRENT_DATE - 1, CURRENT_DATE + 2, 1, 1350.00, 'CHECKED_IN'),
(2, 5, 'Ana García', 'ana.garcia@email.com', CURRENT_DATE + 7, CURRENT_DATE + 12, 2, 950.00, 'PENDING'),
(2, 7, 'Miguel Rodríguez', 'mrodriguez@email.com', CURRENT_DATE + 3, CURRENT_DATE + 6, 1, 1050.00, 'CONFIRMED'),
(3, 8, 'Isabela Santos', 'isabela.s@email.com.br', CURRENT_DATE - 3, CURRENT_DATE - 1, 1, 560.00, 'CHECKED_OUT'),
(3, 9, 'João Oliveira', 'joao.o@email.com.br', CURRENT_DATE, CURRENT_DATE + 3, 1, 1560.00, 'CHECKED_IN'),
(5, 14, 'María López', 'maria.lopez@email.es', CURRENT_DATE + 10, CURRENT_DATE + 14, 1, 1400.00, 'PENDING'),
(5, 16, 'Pablo Martínez', 'pablo.m@business.es', CURRENT_DATE + 5, CURRENT_DATE + 8, 1, 3300.00, 'CONFIRMED'),
(7, 21, 'Sophie Dubois', 'sophie.d@email.fr', CURRENT_DATE + 14, CURRENT_DATE + 18, 1, 560.00, 'PENDING'),
(7, 22, 'Pierre Laurent', 'pierre.l@email.fr', CURRENT_DATE - 2, CURRENT_DATE + 1, 1, 720.00, 'CHECKED_IN'),
(9, 27, 'Elena Papadopoulos', 'elena.p@email.gr', CURRENT_DATE + 20, CURRENT_DATE + 27, 1, 3360.00, 'CONFIRMED'),
(9, 28, 'Nikolaos Georgiou', 'n.georgiou@email.gr', CURRENT_DATE + 6, CURRENT_DATE + 9, 1, 2250.00, 'PENDING'),
(10, 30, 'James Wilson', 'j.wilson@email.co.uk', CURRENT_DATE + 8, CURRENT_DATE + 11, 2, 1740.00, 'CONFIRMED'),
(13, 39, 'Valentina Restrepo', 'valentina.r@email.co', CURRENT_DATE + 4, CURRENT_DATE + 9, 1, 1400.00, 'CONFIRMED'),
(13, 40, 'Andrés Herrera', 'andres.h@email.co', CURRENT_DATE - 5, CURRENT_DATE - 2, 1, 1650.00, 'CHECKED_OUT'),
(14, 41, 'David Johnson', 'david.j@email.com', CURRENT_DATE + 12, CURRENT_DATE + 17, 1, 1250.00, 'PENDING'),
(14, 43, 'Sarah Thompson', 'sarah.t@email.com', CURRENT_DATE + 1, CURRENT_DATE + 5, 1, 3600.00, 'CONFIRMED'),
(11, 34, 'Roberto Sánchez', 'roberto.s@email.mx', CURRENT_DATE, CURRENT_DATE + 3, 2, 270.00, 'CHECKED_IN'),
(12, 38, 'Patricia Vargas', 'patricia.v@email.pe', CURRENT_DATE + 9, CURRENT_DATE + 13, 1, 800.00, 'CANCELLED');
