CREATE DATABASE IF NOT EXISTS garden_sms
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE garden_sms;

CREATE TABLE IF NOT EXISTS contacts (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(120) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  group_name VARCHAR(80) NOT NULL DEFAULT 'General',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_contacts_phone (phone),
  KEY idx_contacts_group (group_name)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS messages (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  recipient VARCHAR(20) NOT NULL,
  message TEXT NOT NULL,
  sender VARCHAR(11) NOT NULL,
  status ENUM('queued','submitted','processing','sent_to_carrier','delivered','errored','undelivered','failed','unknown') NOT NULL DEFAULT 'queued',
  provider_message_id VARCHAR(100) NULL,
  provider_response JSON NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_messages_status (status),
  KEY idx_messages_created (created_at),
  KEY idx_messages_provider_id (provider_message_id)
) ENGINE=InnoDB;
