-- Tamil Nadu Agricultural Platform Database Schema
-- Database: PostgreSQL

-- Create database
CREATE DATABASE tn_agriculture;

\c tn_agriculture;

-- Extension for UUID generation
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Farmers table
CREATE TABLE farmers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    aadhaar VARCHAR(12) UNIQUE NOT NULL,
    mobile VARCHAR(10) NOT NULL,
    email VARCHAR(255),
    address TEXT,
    district VARCHAR(100) NOT NULL,
    land_size DECIMAL(10, 2) NOT NULL,
    farmer_type VARCHAR(50) NOT NULL CHECK (farmer_type IN ('Small', 'Marginal', 'Large')),
    crops TEXT[], -- Array of crops
    land_ownership VARCHAR(50) DEFAULT 'Owned' CHECK (land_ownership IN ('Owned', 'Leased', 'Shared')),
    bank_account VARCHAR(100),
    has_irrigation BOOLEAN DEFAULT FALSE,
    has_electricity BOOLEAN DEFAULT FALSE,
    wallet_address VARCHAR(42),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Batches table
CREATE TABLE batches (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    batch_id VARCHAR(100) UNIQUE NOT NULL,
    farmer_id UUID REFERENCES farmers(id) ON DELETE CASCADE,
    crop_type VARCHAR(100) NOT NULL,
    quantity DECIMAL(10, 2) NOT NULL,
    price_per_unit DECIMAL(10, 2) NOT NULL,
    msp_rate DECIMAL(10, 2) NOT NULL,
    district VARCHAR(100) NOT NULL,
    qr_code_hash VARCHAR(64),
    qr_code_url TEXT,
    blockchain_tx_hash VARCHAR(66),
    status VARCHAR(50) DEFAULT 'Registered' CHECK (
        status IN ('Registered', 'InTransit', 'QualityChecked', 'PriceNegotiated', 
                   'PaymentEscrowed', 'Delivered', 'Completed', 'Cancelled')
    ),
    buyer_address VARCHAR(42),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Subsidy applications table
CREATE TABLE subsidy_applications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    farmer_id UUID REFERENCES farmers(id) ON DELETE CASCADE,
    subsidy_id VARCHAR(50) NOT NULL,
    subsidy_name VARCHAR(255) NOT NULL,
    applied_amount DECIMAL(12, 2) NOT NULL,
    status VARCHAR(50) DEFAULT 'Pending' CHECK (
        status IN ('Pending', 'UnderReview', 'Approved', 'Rejected', 'Disbursed')
    ),
    application_date DATE DEFAULT CURRENT_DATE,
    approval_date DATE,
    disbursement_date DATE,
    remarks TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Transactions table (for blockchain tracking)
CREATE TABLE transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    batch_id UUID REFERENCES batches(id) ON DELETE CASCADE,
    from_address VARCHAR(42),
    to_address VARCHAR(42),
    amount DECIMAL(18, 8),
    tx_hash VARCHAR(66),
    tx_type VARCHAR(50) CHECK (
        tx_type IN ('Registration', 'Transit', 'QualityCheck', 'Payment', 'Delivery')
    ),
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for better performance
CREATE INDEX idx_farmers_aadhaar ON farmers(aadhaar);
CREATE INDEX idx_farmers_district ON farmers(district);
CREATE INDEX idx_batches_farmer_id ON batches(farmer_id);
CREATE INDEX idx_batches_batch_id ON batches(batch_id);
CREATE INDEX idx_batches_status ON batches(status);
CREATE INDEX idx_subsidy_applications_farmer_id ON subsidy_applications(farmer_id);
CREATE INDEX idx_subsidy_applications_status ON subsidy_applications(status);
CREATE INDEX idx_transactions_batch_id ON transactions(batch_id);

-- Trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_farmers_updated_at BEFORE UPDATE ON farmers
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_batches_updated_at BEFORE UPDATE ON batches
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_subsidy_applications_updated_at BEFORE UPDATE ON subsidy_applications
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Sample data insertion (for testing)
INSERT INTO farmers (name, aadhaar, mobile, district, land_size, farmer_type, crops, has_irrigation, has_electricity)
VALUES 
    ('Rajesh Kumar', '123456789012', '9876543210', 'Coimbatore', 2.5, 'Small', ARRAY['Paddy', 'Sugarcane'], TRUE, TRUE),
    ('Lakshmi Devi', '234567890123', '9876543211', 'Madurai', 1.5, 'Marginal', ARRAY['Cotton', 'Groundnut'], FALSE, TRUE),
    ('Murugan S', '345678901234', '9876543212', 'Salem', 5.0, 'Large', ARRAY['Mango', 'Coconut'], TRUE, TRUE);

-- Views for analytics
CREATE VIEW farmer_statistics AS
SELECT 
    district,
    farmer_type,
    COUNT(*) as farmer_count,
    SUM(land_size) as total_land_area,
    AVG(land_size) as avg_land_size,
    SUM(CASE WHEN has_irrigation THEN 1 ELSE 0 END) as with_irrigation,
    SUM(CASE WHEN has_electricity THEN 1 ELSE 0 END) as with_electricity
FROM farmers
GROUP BY district, farmer_type;

CREATE VIEW batch_statistics AS
SELECT 
    crop_type,
    district,
    COUNT(*) as batch_count,
    SUM(quantity) as total_quantity,
    AVG(price_per_unit) as avg_price,
    status
FROM batches
GROUP BY crop_type, district, status;

-- Comments for documentation
COMMENT ON TABLE farmers IS 'Stores farmer registration and profile information';
COMMENT ON TABLE batches IS 'Stores produce batch information for blockchain tracking';
COMMENT ON TABLE subsidy_applications IS 'Tracks subsidy applications and their status';
COMMENT ON TABLE transactions IS 'Records all blockchain transactions for batches';
