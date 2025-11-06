-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: 10 أكتوبر 2025 الساعة 18:13
-- إصدار الخادم: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `a1`
--

-- --------------------------------------------------------

--
-- بنية الجدول `assistant_collection_records`
--

CREATE TABLE `assistant_collection_records` (
  `id` int(11) NOT NULL,
  `operation_id` int(11) NOT NULL,
  `collection_date` date NOT NULL,
  `assistant_name` varchar(255) NOT NULL,
  `collected_count` int(11) DEFAULT 0,
  `supply` decimal(10,2) DEFAULT 0.00,
  `attendance` tinyint(1) DEFAULT 0,
  `notes` text DEFAULT NULL,
  `created_by` varchar(255) NOT NULL,
  `updated_by` varchar(255) DEFAULT NULL,
  `branch` varchar(100) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `sector` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- إرجاع أو استيراد بيانات الجدول `assistant_collection_records`
--

INSERT INTO `assistant_collection_records` (`id`, `operation_id`, `collection_date`, `assistant_name`, `collected_count`, `supply`, `attendance`, `notes`, `created_by`, `updated_by`, `branch`, `created_at`, `updated_at`, `sector`) VALUES
(4, 2, '2025-10-06', 'محصل تجربي مساعدات', 305, 3600.00, 0, '', 'حسن مدير تحصيل (مدير تحصيل)', NULL, 'تجريبي', '2025-09-19 00:00:53', '2025-10-09 11:38:00', 'تجريبي'),
(5, 2, '2025-09-19', 'محصل تجربي مساعدات', 9, 400.00, 1, '', 'حسن مدير تحصيل (مدير تحصيل)', NULL, 'تجريبي', '2025-09-19 00:01:20', '2025-10-09 11:38:04', 'تجريبي');

-- --------------------------------------------------------

--
-- بنية الجدول `assistant_operations`
--

CREATE TABLE `assistant_operations` (
  `id` int(11) NOT NULL,
  `registration_date` date NOT NULL,
  `assistant_id` int(11) NOT NULL,
  `assistant_name` varchar(255) NOT NULL,
  `issue_month` varchar(7) NOT NULL,
  `installment_discount` decimal(10,2) DEFAULT 0.00,
  `external_collection` decimal(10,2) DEFAULT 0.00,
  `new_count` int(11) DEFAULT 0,
  `old_count` int(11) DEFAULT 0,
  `old_value` decimal(10,2) DEFAULT 0.00,
  `cleanliness_count` int(11) DEFAULT 0,
  `days_count` int(11) DEFAULT 0,
  `received_count` int(11) DEFAULT 0,
  `issued` decimal(10,2) DEFAULT 0.00,
  `notes` text DEFAULT NULL,
  `created_by` varchar(255) NOT NULL,
  `updated_by` varchar(255) DEFAULT NULL,
  `branch` varchar(100) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `sector` varchar(50) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- إرجاع أو استيراد بيانات الجدول `assistant_operations`
--

INSERT INTO `assistant_operations` (`id`, `registration_date`, `assistant_id`, `assistant_name`, `issue_month`, `installment_discount`, `external_collection`, `new_count`, `old_count`, `old_value`, `cleanliness_count`, `days_count`, `received_count`, `issued`, `notes`, `created_by`, `updated_by`, `branch`, `created_at`, `updated_at`, `sector`) VALUES
(2, '2025-09-19', 127, 'محصل تجربي مساعدات', '2025-09', 2500.00, 2500.00, 0, 0, 0.00, 0, 0, 2000, 15000.00, '0', 'حسن مدير تحصيل (مدير تحصيل)', NULL, 'تجريبي', '2025-09-19 00:00:30', '2025-10-09 11:38:15', 'تجريبي');

-- --------------------------------------------------------

--
-- بنية الجدول `collection_records`
--

CREATE TABLE `collection_records` (
  `id` int(11) NOT NULL,
  `operation_id` int(11) NOT NULL,
  `collection_date` date NOT NULL,
  `collector_name` varchar(255) NOT NULL,
  `collected_count` int(11) DEFAULT 0,
  `supply` decimal(10,2) DEFAULT 0.00,
  `attendance` tinyint(1) DEFAULT 0,
  `notes` text DEFAULT NULL,
  `created_by` varchar(255) NOT NULL,
  `updated_by` varchar(255) DEFAULT NULL,
  `branch` varchar(100) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `sector` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- إرجاع أو استيراد بيانات الجدول `collection_records`
--

INSERT INTO `collection_records` (`id`, `operation_id`, `collection_date`, `collector_name`, `collected_count`, `supply`, `attendance`, `notes`, `created_by`, `updated_by`, `branch`, `created_at`, `updated_at`, `sector`) VALUES
(2, 1, '2025-10-09', 'محصل تجمع 5', 250, 14560.00, 1, '', 'حسن مدير تحصيل (مدير تحصيل)', NULL, 'التجمع الخامس', '2025-10-08 22:36:01', '2025-10-08 22:36:01', 'قطاع مدينة نصر'),
(3, 2, '2025-10-09', '44444444444', 500, 20001.00, 1, '', 'حسن مدير تحصيل (مدير تحصيل)', NULL, 'العباسيه', '2025-10-09 11:31:33', '2025-10-09 11:31:33', 'قطاع مدينة نصر'),
(4, 1, '2025-10-09', 'محصل تجمع 5', 100, 100.00, 1, '', 'حسن مدير تحصيل (مدير تحصيل)', NULL, 'التجمع الخامس', '2025-10-09 15:46:32', '2025-10-09 15:46:32', 'قطاع مدينة نصر'),
(5, 3, '2025-10-10', '44444444400', 300, 14500.00, 1, '', 'حسن مدير تحصيل (مدير تحصيل)', NULL, 'الحدائق', '2025-10-10 13:43:02', '2025-10-10 13:43:02', 'قطاع الحلمية');

-- --------------------------------------------------------

--
-- بنية الجدول `collector_operations`
--

CREATE TABLE `collector_operations` (
  `id` int(11) NOT NULL,
  `registration_date` date NOT NULL,
  `collector_id` int(11) NOT NULL,
  `collector_name` varchar(255) NOT NULL,
  `issue_month` varchar(7) NOT NULL,
  `installment_discount` decimal(10,2) DEFAULT 0.00,
  `external_collection` decimal(10,2) DEFAULT 0.00,
  `cleanliness_count` int(11) DEFAULT 0,
  `days_count` int(11) DEFAULT 0,
  `received_count` int(11) DEFAULT 0,
  `issued` decimal(10,2) DEFAULT 0.00,
  `notes` text DEFAULT NULL,
  `created_by` varchar(255) NOT NULL,
  `updated_by` varchar(255) DEFAULT NULL,
  `branch` varchar(100) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `sector` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- إرجاع أو استيراد بيانات الجدول `collector_operations`
--

INSERT INTO `collector_operations` (`id`, `registration_date`, `collector_id`, `collector_name`, `issue_month`, `installment_discount`, `external_collection`, `cleanliness_count`, `days_count`, `received_count`, `issued`, `notes`, `created_by`, `updated_by`, `branch`, `created_at`, `updated_at`, `sector`) VALUES
(1, '2025-10-09', 125, 'محصل تجمع 5', '2025-10', 4500.00, 4500.00, 0, 0, 4500, 80000.00, '', 'حسن مدير تحصيل (مدير تحصيل)', NULL, 'التجمع الخامس', '2025-10-08 22:35:18', '2025-10-08 22:35:43', 'قطاع مدينة نصر'),
(2, '2025-10-09', 134, '44444444444', '2025-10', 2000.00, 2000.00, 0, 0, 7500, 90111.00, '', 'حسن مدير تحصيل (مدير تحصيل)', NULL, 'العباسيه', '2025-10-09 11:31:20', '2025-10-09 11:31:20', 'قطاع مدينة نصر'),
(3, '2025-10-10', 141, '44444444400', '2025-10', 4000.00, 4000.00, 0, 0, 5000, 80000.00, '', 'حسن مدير تحصيل (مدير تحصيل)', NULL, 'الحدائق', '2025-10-10 13:42:45', '2025-10-10 13:42:45', 'قطاع الحلمية');

-- --------------------------------------------------------

--
-- بنية الجدول `deleted_meter_data`
--

CREATE TABLE `deleted_meter_data` (
  `id` int(11) NOT NULL,
  `permissionNumber` varchar(255) DEFAULT NULL,
  `requestDate` date DEFAULT NULL,
  `accountReference` varchar(255) DEFAULT NULL,
  `meterNumber` varchar(255) DEFAULT NULL,
  `balanceTo` decimal(10,2) DEFAULT NULL,
  `balanceDebtor` decimal(10,2) DEFAULT NULL,
  `meterStatus` varchar(255) DEFAULT NULL,
  `faultType` varchar(255) DEFAULT NULL,
  `faultNotes` text DEFAULT NULL,
  `intentional` tinyint(1) DEFAULT 0,
  `billNotice` tinyint(1) DEFAULT 0,
  `averageQuantity` decimal(10,2) DEFAULT NULL,
  `basePeriodFrom` date DEFAULT NULL,
  `basePeriodTo` date DEFAULT NULL,
  `faultPeriodFrom` date DEFAULT NULL,
  `faultPeriodTo` date DEFAULT NULL,
  `settlementQuantity` decimal(10,2) DEFAULT NULL,
  `totalSettlement` decimal(10,2) DEFAULT NULL,
  `paidDiscount` decimal(10,2) DEFAULT NULL,
  `installments` decimal(10,2) DEFAULT NULL,
  `executionNotes` text DEFAULT NULL,
  `success` tinyint(1) DEFAULT 0,
  `added_by` varchar(255) DEFAULT NULL,
  `updated_by` varchar(255) DEFAULT NULL,
  `deleted_by` varchar(255) NOT NULL,
  `branch` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- إرجاع أو استيراد بيانات الجدول `deleted_meter_data`
--

INSERT INTO `deleted_meter_data` (`id`, `permissionNumber`, `requestDate`, `accountReference`, `meterNumber`, `balanceTo`, `balanceDebtor`, `meterStatus`, `faultType`, `faultNotes`, `intentional`, `billNotice`, `averageQuantity`, `basePeriodFrom`, `basePeriodTo`, `faultPeriodFrom`, `faultPeriodTo`, `settlementQuantity`, `totalSettlement`, `paidDiscount`, `installments`, `executionNotes`, `success`, `added_by`, `updated_by`, `deleted_by`, `branch`) VALUES
(158, '454', '1922-02-18', '22222', '222', 2.00, 222.00, 'سليم', 'سليم', '2222', 0, 0, 222.00, '1902-02-18', '1922-02-18', '1922-02-18', '1902-02-18', 22.00, 22.00, 2.00, 2.00, '2', 1, 'admin (مدير النظام)', 'admin (المدير العام)', 'غير معروف (ضيف)', ''),
(162, '2222', '0222-02-22', '22222', '2', 222.00, 22.00, 'سليم', 'سليم', '55', 0, 0, 5555.00, '0555-05-05', '0555-05-05', '1955-05-05', '0555-05-05', 555.00, 55.00, 5.00, 5.00, '55', 0, 'admin (المدير العام)', NULL, 'حسن محمد حسن محمد عبد النبي (المدير العام)', 'التجمع الخامس'),
(163, '444444444444444444', '1955-05-05', '55555555555', '5', 555.00, 5.00, 'سليم', 'عيب اجزاء داخلية', '1111', 0, 0, 1111.00, '0111-11-11', '1911-11-11', '1911-11-11', '1901-11-11', 111.00, 11.00, 1.00, 1111.00, '1', 0, 'حسن محمد حسن محمد عبد النبي (المدير العام)', NULL, 'حسن محمد حسن محمد عبد النبي (المدير العام)', 'التجمع الخامس'),
(164, '0000000', '1901-01-01', '0000', '00', 0.00, 0.00, 'سليم', 'سليم', '0000', 0, 0, 0.00, '1901-01-01', '1901-01-01', '1901-01-01', '1901-01-01', 0.00, 0.00, 0.00, 0.00, '0', 0, 'حسن محمد حسن محمد عبد النبي (المدير العام)', NULL, 'حسن محمد حسن محمد عبد النبي (المدير العام)', 'التجمع الخامس');

-- --------------------------------------------------------

--
-- بنية الجدول `meter_data`
--

CREATE TABLE `meter_data` (
  `id` int(11) NOT NULL,
  `permissionNumber` varchar(255) NOT NULL,
  `requestDate` date NOT NULL,
  `accountReference` varchar(255) NOT NULL,
  `meterNumber` varchar(255) NOT NULL,
  `balanceTo` decimal(10,2) NOT NULL,
  `balanceDebtor` decimal(10,2) NOT NULL,
  `meterStatus` varchar(255) NOT NULL,
  `faultType` varchar(255) NOT NULL,
  `faultNotes` text NOT NULL,
  `intentional` tinyint(1) NOT NULL,
  `billNotice` tinyint(1) NOT NULL,
  `averageQuantity` decimal(10,2) NOT NULL,
  `basePeriodFrom` date NOT NULL,
  `basePeriodTo` date NOT NULL,
  `faultPeriodFrom` date NOT NULL,
  `faultPeriodTo` date NOT NULL,
  `settlementQuantity` decimal(10,2) NOT NULL,
  `totalSettlement` decimal(10,2) NOT NULL,
  `paidDiscount` decimal(10,2) NOT NULL,
  `installments` varchar(255) NOT NULL,
  `executionNotes` text NOT NULL,
  `success` tinyint(1) NOT NULL,
  `currentUser` longblob DEFAULT NULL,
  `fileName` varchar(255) DEFAULT NULL,
  `added_by` varchar(255) DEFAULT NULL,
  `updated_by` varchar(255) DEFAULT NULL,
  `deleted_by` varchar(255) NOT NULL,
  `restored_by` varchar(100) DEFAULT NULL,
  `branch` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- إرجاع أو استيراد بيانات الجدول `meter_data`
--

INSERT INTO `meter_data` (`id`, `permissionNumber`, `requestDate`, `accountReference`, `meterNumber`, `balanceTo`, `balanceDebtor`, `meterStatus`, `faultType`, `faultNotes`, `intentional`, `billNotice`, `averageQuantity`, `basePeriodFrom`, `basePeriodTo`, `faultPeriodFrom`, `faultPeriodTo`, `settlementQuantity`, `totalSettlement`, `paidDiscount`, `installments`, `executionNotes`, `success`, `currentUser`, `fileName`, `added_by`, `updated_by`, `deleted_by`, `restored_by`, `branch`) VALUES
(1, '444444444444444444', '0005-05-05', '555', '555', 555.00, 5.00, 'سليم', 'غير عمدي', '55', 0, 0, 555.00, '0055-05-05', '0055-05-05', '0055-05-05', '0055-05-05', 555.00, 5.00, 55.00, '5', '55', 0, NULL, NULL, 'admin (المدير العام)', NULL, '', NULL, 'الرحاب'),
(2, '11111', '1901-11-10', '111', '1111', 1111.00, 1111.00, 'تالف', 'عمدي', '1111', 0, 0, 1111.00, '1911-11-10', '1911-11-10', '1111-11-10', '1911-11-10', 111.00, 1.00, 1.00, '1111', '1', 1, NULL, NULL, 'admin (المدير العام)', NULL, '', NULL, 'الرحاب'),
(3, '11111', '0111-11-11', '111', '1111', 1111.00, 1111.00, 'سليم', 'سليم', '1', 0, 0, 1111.00, '0011-11-11', '0001-11-11', '0111-11-11', '0001-11-11', 1.00, 11.00, 1.00, '1111', '', 0, NULL, NULL, 'غير معروف (ضيف)', NULL, '', NULL, ''),
(4, '580', '0222-02-16', '22222', '2', 222.00, 22.00, 'تالف', 'سليم', '55', 0, 0, 5555.00, '0555-04-29', '0555-04-29', '1955-04-29', '0555-04-29', 555.00, 55.00, 5.00, '5.00', '55', 1, NULL, NULL, 'admin (المدير العام)', 'حسن محمد حسن محمد عبد النبي (المدير العام)', '', 'حسن محمد حسن محمد عبد النبي (المدير العام)', 'التجمع الخامس'),
(5, '2222', '0222-02-22', '22222', '2', 222.00, 22.00, 'سليم', 'سليم', '55', 0, 0, 5555.00, '0555-05-05', '0555-05-05', '1955-05-05', '0555-05-05', 555.00, 55.00, 5.00, '5.00', '55', 0, NULL, NULL, 'admin (المدير العام)', NULL, '', 'حسن محمد حسن محمد عبد النبي (المدير العام)', 'التجمع الخامس'),
(6, '0000000', '1901-01-01', '0000', '00', 0.00, 0.00, 'سليم', 'سليم', '0000', 0, 0, 0.00, '1901-01-01', '1901-01-01', '1901-01-01', '1901-01-01', 0.00, 0.00, 0.00, '0.00', '0', 0, NULL, NULL, 'حسن محمد حسن محمد عبد النبي (المدير العام)', NULL, '', 'حسن محمد حسن محمد عبد النبي (المدير العام)', 'التجمع الخامس'),
(7, '444444444444444444', '0005-05-05', '555', '555', 555.00, 5.00, 'سليم', 'غير عمدي', '55', 0, 0, 555.00, '0055-05-05', '0055-05-05', '0055-05-05', '0055-05-05', 555.00, 5.00, 55.00, '5', '55', 0, NULL, NULL, 'admin (المدير العام)', NULL, '', NULL, 'الرحاب'),
(8, '11111', '1901-11-10', '111', '1111', 1111.00, 1111.00, 'تالف', 'عمدي', '1111', 0, 0, 1111.00, '1911-11-10', '1911-11-10', '1111-11-10', '1911-11-10', 111.00, 1.00, 1.00, '1111', '1', 1, NULL, NULL, 'admin (المدير العام)', NULL, '', NULL, 'الرحاب'),
(9, '11111', '0111-11-11', '111', '1111', 1111.00, 1111.00, 'سليم', 'سليم', '1', 0, 0, 1111.00, '0011-11-11', '0001-11-11', '0111-11-11', '0001-11-11', 1.00, 11.00, 1.00, '1111', '', 0, NULL, NULL, 'غير معروف (ضيف)', NULL, '', NULL, ''),
(10, '2222', '0222-02-18', '22222', '2', 222.00, 22.00, 'تالف', 'سليم', '55', 0, 0, 5555.00, '0555-05-01', '0555-05-01', '1955-05-01', '0555-05-01', 555.00, 55.00, 5.00, '5.00', '55', 1, NULL, NULL, 'admin (المدير العام)', 'حسن محمد حسن محمد عبد النبي (المدير العام)', '', 'حسن محمد حسن محمد عبد النبي (المدير العام)', 'التجمع الخامس'),
(11, '2222', '0222-02-22', '22222', '2', 222.00, 22.00, 'سليم', 'سليم', '55', 0, 0, 5555.00, '0555-05-05', '0555-05-05', '1955-05-05', '0555-05-05', 555.00, 55.00, 5.00, '5.00', '55', 0, NULL, NULL, 'admin (المدير العام)', NULL, '', 'حسن محمد حسن محمد عبد النبي (المدير العام)', 'التجمع الخامس'),
(12, '0000000', '1901-01-01', '0000', '00', 0.00, 0.00, 'سليم', 'سليم', '0000', 0, 0, 0.00, '1901-01-01', '1901-01-01', '1901-01-01', '1901-01-01', 0.00, 0.00, 0.00, '0.00', '0', 0, NULL, NULL, 'حسن محمد حسن محمد عبد النبي (المدير العام)', NULL, '', 'حسن محمد حسن محمد عبد النبي (المدير العام)', 'التجمع الخامس'),
(13, '444444444444444444', '0005-05-05', '555', '555', 555.00, 5.00, 'سليم', 'غير عمدي', '55', 0, 0, 555.00, '0055-05-05', '0055-05-05', '0055-05-05', '0055-05-05', 555.00, 5.00, 55.00, '5', '55', 0, NULL, NULL, 'admin (المدير العام)', NULL, '', NULL, 'الرحاب'),
(14, '11111', '1901-11-10', '111', '1111', 1111.00, 1111.00, 'تالف', 'عمدي', '1111', 0, 0, 1111.00, '1911-11-10', '1911-11-10', '1111-11-10', '1911-11-10', 111.00, 1.00, 1.00, '1111', '1', 1, NULL, NULL, 'admin (المدير العام)', NULL, '', NULL, 'الرحاب'),
(15, '11111', '0111-11-11', '111', '1111', 1111.00, 1111.00, 'سليم', 'سليم', '1', 0, 0, 1111.00, '0011-11-11', '0001-11-11', '0111-11-11', '0001-11-11', 1.00, 11.00, 1.00, '1111', '', 0, NULL, NULL, 'غير معروف (ضيف)', NULL, '', NULL, ''),
(16, '2222', '0222-02-18', '22222', '2', 222.00, 22.00, 'تالف', 'سليم', '55', 0, 0, 5555.00, '0555-05-01', '0555-05-01', '1955-05-01', '0555-05-01', 555.00, 55.00, 5.00, '5.00', '55', 1, NULL, NULL, 'admin (المدير العام)', 'حسن محمد حسن محمد عبد النبي (المدير العام)', '', 'حسن محمد حسن محمد عبد النبي (المدير العام)', 'التجمع الخامس'),
(17, '2222', '0222-02-22', '22222', '2', 222.00, 22.00, 'سليم', 'سليم', '55', 0, 0, 5555.00, '0555-05-05', '0555-05-05', '1955-05-05', '0555-05-05', 555.00, 55.00, 5.00, '5.00', '55', 0, NULL, NULL, 'admin (المدير العام)', NULL, '', 'حسن محمد حسن محمد عبد النبي (المدير العام)', 'التجمع الخامس'),
(18, '0000000', '1900-12-31', '0000', '00', 0.00, 0.00, 'سليم', 'سليم', '0000', 0, 0, 0.00, '1900-12-31', '1900-12-31', '1900-12-31', '1900-12-31', 0.00, 0.00, 0.00, '0.00', '0', 1, NULL, NULL, 'حسن محمد حسن محمد عبد النبي (المدير العام)', 'حسن محمد حسن محمد عبد النبي (المدير العام)', '', 'حسن محمد حسن محمد عبد النبي (المدير العام)', 'التجمع الخامس'),
(157, '444444444444444444', '0005-05-05', '555', '555', 555.00, 5.00, 'سليم', 'غير عمدي', '55', 0, 0, 555.00, '0055-05-05', '0055-05-05', '0055-05-05', '0055-05-05', 555.00, 5.00, 55.00, '5', '55', 0, NULL, NULL, 'admin (المدير العام)', NULL, '', NULL, 'الرحاب'),
(159, '11111', '1901-11-10', '111', '1111', 1111.00, 1111.00, 'تالف', 'عمدي', '1111', 0, 0, 1111.00, '1911-11-10', '1911-11-10', '1111-11-10', '1911-11-10', 111.00, 1.00, 1.00, '1111', '1', 1, NULL, NULL, 'admin (المدير العام)', NULL, '', NULL, 'الرحاب'),
(160, '11111', '0111-11-11', '111', '1111', 1111.00, 1111.00, 'سليم', 'سليم', '1', 0, 0, 1111.00, '0011-11-11', '0001-11-11', '0111-11-11', '0001-11-11', 1.00, 11.00, 1.00, '1111', '', 0, NULL, NULL, 'غير معروف (ضيف)', NULL, '', NULL, ''),
(161, '2222', '0222-02-15', '22222', '2', 222.00, 22.00, 'تالف', 'سليم', '55', 0, 0, 5555.00, '0555-04-28', '0555-04-28', '1955-04-28', '0555-04-28', 555.00, 55.00, 5.00, '5.00', '55', 0, NULL, NULL, 'admin (المدير العام)', 'حسن محمد حسن محمد عبد النبي (المدير العام)', '', 'حسن محمد حسن محمد عبد النبي (المدير العام)', 'التجمع الخامس'),
(165, '1012', '2025-07-14', '1/10/30/0', '2151054', 50.00, 0.00, 'تالف', 'غير عمدي', '     ', 1, 1, 0.00, '2025-07-14', '2025-07-14', '2025-07-14', '2025-07-14', 0.00, 0.00, 0.00, '0.00', '0', 1, NULL, NULL, 'حسن محمد حسن محمد عبد النبي (المدير العام)', NULL, '', 'حسن محمد حسن محمد عبد النبي (المدير العام)', 'التجمع الخامس'),
(166, '5104', '2025-07-26', '66/7/80/77', '210478', 80.00, 19.00, 'سليم', 'تالف', '      ', 1, 1, 0.00, '2025-07-26', '2025-07-26', '2025-07-26', '2025-07-26', 145.00, 210.00, 0.00, '6', '20-30=5', 1, NULL, NULL, 'حسن محمد حسن محمد عبد النبي (المدير العام)', NULL, '', NULL, 'التجمع الخامس');

-- --------------------------------------------------------

--
-- بنية الجدول `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `fullName` varchar(255) NOT NULL,
  `username` varchar(255) NOT NULL,
  `password` varchar(255) NOT NULL,
  `nationalID` varchar(255) NOT NULL,
  `role` enum('admin','system_admin','account_manager','issue_manager','general_manager','revenue_review','collection_manager','Collector','assistant') NOT NULL,
  `isActive` tinyint(1) NOT NULL DEFAULT 1,
  `branch` varchar(255) NOT NULL,
  `sector` varchar(255) DEFAULT NULL,
  `createdAt` timestamp NOT NULL DEFAULT current_timestamp(),
  `permissions` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- إرجاع أو استيراد بيانات الجدول `users`
--

INSERT INTO `users` (`id`, `fullName`, `username`, `password`, `nationalID`, `role`, `isActive`, `branch`, `sector`, `createdAt`, `permissions`) VALUES
(61, 'حسن محمد حسن محمد عبد النبي', 'حسن محمد حسن محمد عبد النبي', '1234', '0', 'admin', 1, 'الرحاب', 'قطاع مدينة نصر', '2025-07-09 12:40:19', NULL),
(62, 'حسن محمد حسن محمد عبد النبي', 'حسن محمد حسن محمد عبد النبي', '1234', '0', 'admin', 1, 'القطاميه', 'قطاع مدينة نصر', '2025-07-09 12:40:19', NULL),
(63, 'حسن محمد حسن محمد عبد النبي', 'حسن محمد حسن محمد عبد النبي', '1234', '0', 'admin', 1, 'التجمع الخامس', 'قطاع مدينة نصر', '2025-07-09 12:40:19', NULL),
(64, 'حسن محمد حسن محمد عبد النبي', 'حسن محمد حسن محمد عبد النبي', '1234', '0', 'admin', 1, 'التجمع الاول', 'قطاع مدينة نصر', '2025-07-09 12:40:19', NULL),
(66, 'حسن محمد حسن محمد عبد النبي', 'حسن محمد حسن محمد عبد النبي', '1234', '0', 'admin', 1, 'الظاهر', 'قطاع مدينة نصر', '2025-07-09 12:40:19', NULL),
(67, 'حسن محمد حسن محمد عبد النبي', 'حسن محمد حسن محمد عبد النبي', '1234', '0', 'admin', 1, 'شروق م.نصر', 'قطاع مدينة نصر', '2025-07-09 12:40:19', NULL),
(68, 'حسن محمد حسن محمد عبد النبي', 'حسن محمد حسن محمد عبد النبي', '1234', '0', 'admin', 1, 'مدينه نصر', 'قطاع مدينة نصر', '2025-07-09 12:40:19', NULL),
(69, 'حسن محمد حسن محمد عبد النبي', 'حسن محمد حسن محمد عبد النبي', '1234', '0', 'admin', 1, 'الزهراء', 'قطاع مدينة نصر', '2025-07-09 12:40:19', NULL),
(70, 'حسن محمد حسن محمد عبد النبي', 'حسن محمد حسن محمد عبد النبي', '1234', '0', 'admin', 1, 'السلام', 'قطاع مصر الجديدة', '2025-07-09 12:40:19', NULL),
(71, 'حسن محمد حسن محمد عبد النبي', 'حسن محمد حسن محمد عبد النبي', '1234', '0', 'admin', 1, 'العبور', 'قطاع مصر الجديدة', '2025-07-09 12:40:19', NULL),
(72, 'حسن محمد حسن محمد عبد النبي', 'حسن محمد حسن محمد عبد النبي', '1234', '0', 'admin', 1, 'النهضه', 'قطاع مصر الجديدة', '2025-07-09 12:40:19', NULL),
(73, 'حسن محمد حسن محمد عبد النبي', 'حسن محمد حسن محمد عبد النبي', '1234', '0', 'admin', 1, 'عرابى', 'قطاع مصر الجديدة', '2025-07-09 12:40:19', NULL),
(74, 'حسن محمد حسن محمد عبد النبي', 'حسن محمد حسن محمد عبد النبي', '1234', '0', 'admin', 1, 'النزهه', 'قطاع مصر الجديدة', '2025-07-09 12:40:19', NULL),
(75, 'حسن محمد حسن محمد عبد النبي', 'حسن محمد حسن محمد عبد النبي', '1234', '0', 'admin', 1, 'مصر الجديده', 'قطاع مصر الجديدة', '2025-07-09 12:40:19', NULL),
(76, 'حسن محمد حسن محمد عبد النبي', 'حسن محمد حسن محمد عبد النبي', '1234', '0', 'admin', 1, 'الحدائق', 'قطاع الحلمية', '2025-07-09 12:40:19', NULL),
(77, 'حسن محمد حسن محمد عبد النبي', 'حسن محمد حسن محمد عبد النبي', '1234', '0', 'admin', 1, 'الاميريه', 'قطاع الحلمية', '2025-07-09 12:40:19', NULL),
(78, 'حسن محمد حسن محمد عبد النبي', 'حسن محمد حسن محمد عبد النبي', '1234', '0', 'admin', 1, 'المطريه', 'قطاع الحلمية', '2025-07-09 12:40:19', NULL),
(79, 'حسن محمد حسن محمد عبد النبي', 'حسن محمد حسن محمد عبد النبي', '1234', '0', 'admin', 1, 'الزيتون', 'قطاع الحلمية', '2025-07-09 12:40:19', NULL),
(80, 'حسن محمد حسن محمد عبد النبي', 'حسن محمد حسن محمد عبد النبي', '1234', '0', 'admin', 1, 'عين شمس', 'قطاع الحلمية', '2025-07-09 12:40:19', NULL),
(81, 'حسن محمد حسن محمد عبد النبي', 'حسن محمد حسن محمد عبد النبي', '1234', '0', 'admin', 1, 'الخصوص', 'قطاع الحلمية', '2025-07-09 12:40:19', NULL),
(82, 'حسن محمد حسن محمد عبد النبي', 'حسن محمد حسن محمد عبد النبي', '1234', '0', 'admin', 1, 'شبرا الخيمه', 'قطاع شبرا', '2025-07-09 12:40:19', NULL),
(83, 'حسن محمد حسن محمد عبد النبي', 'حسن محمد حسن محمد عبد النبي', '1234', '0', 'admin', 1, 'بيجام', 'قطاع شبرا', '2025-07-09 12:40:19', NULL),
(84, 'حسن محمد حسن محمد عبد النبي', 'حسن محمد حسن محمد عبد النبي', '1234', '0', 'admin', 1, 'منشيه الحريه', 'قطاع شبرا', '2025-07-09 12:40:19', NULL),
(85, 'حسن محمد حسن محمد عبد النبي', 'حسن محمد حسن محمد عبد النبي', '1234', '0', 'admin', 1, 'بهتيم', 'قطاع شبرا', '2025-07-09 12:40:19', NULL),
(86, 'حسن محمد حسن محمد عبد النبي', 'حسن محمد حسن محمد عبد النبي', '1234', '0', 'admin', 1, 'شبرا مصر', 'قطاع شبرا', '2025-07-09 12:40:19', NULL),
(87, 'حسن محمد حسن محمد عبد النبي', 'حسن محمد حسن محمد عبد النبي', '1234', '0', 'admin', 1, 'روض الفرج', 'قطاع شبرا', '2025-07-09 12:40:19', NULL),
(88, 'حسن محمد حسن محمد عبد النبي', 'حسن محمد حسن محمد عبد النبي', '1234', '0', 'admin', 1, 'الشرابيه', 'قطاع شبرا', '2025-07-09 12:40:19', NULL),
(89, 'حسن محمد حسن محمد عبد النبي', 'حسن محمد حسن محمد عبد النبي', '1234', '0', 'admin', 1, 'الزاويه', 'قطاع شبرا', '2025-07-09 12:40:19', NULL),
(90, 'حسن محمد حسن محمد عبد النبي', 'حسن محمد حسن محمد عبد النبي', '1234', '0', 'admin', 1, 'القناطر', 'قطاع شبرا', '2025-07-09 12:40:19', NULL),
(91, 'حسن محمد حسن محمد عبد النبي', 'حسن محمد حسن محمد عبد النبي', '1234', '0', 'admin', 1, 'منشيه عبدالمنعم رياض', 'قطاع شبرا', '2025-07-09 12:40:19', NULL),
(92, 'حسن محمد حسن محمد عبد النبي', 'حسن محمد حسن محمد عبد النبي', '1234', '0', 'admin', 1, 'مسطرد', 'قطاع شبرا', '2025-07-09 12:40:19', NULL),
(93, 'حسن محمد حسن محمد عبد النبي', 'حسن محمد حسن محمد عبد النبي', '1234', '0', 'admin', 1, 'المرج', 'قطاع المرج', '2025-07-09 12:40:19', NULL),
(94, 'حسن محمد حسن محمد عبد النبي', 'حسن محمد حسن محمد عبد النبي', '1234', '0', 'admin', 1, 'قباء', 'قطاع المرج', '2025-07-09 12:40:19', NULL),
(95, 'حسن محمد حسن محمد عبد النبي', 'حسن محمد حسن محمد عبد النبي', '1234', '0', 'admin', 1, 'عزبة النخل', 'قطاع المرج', '2025-07-09 12:40:19', NULL),
(96, 'حسن محمد حسن محمد عبد النبي', 'حسن محمد حسن محمد عبد النبي', '1234', '0', 'admin', 1, 'الخانكه', 'قطاع المرج', '2025-07-09 12:40:19', NULL),
(119, 'حسن محمد حسن محمد عبد النبي', 'حسن محمد حسن محمد عبد النبي', '1234', '0', 'system_admin', 1, 'ابو زعبل', 'قطاع المرج', '2025-07-26 22:47:09', NULL),
(120, 'محصل تجربي', 'محصل تجربي', '1234', '00', 'Collector', 1, 'تجريبي', 'تجريبي', '2025-08-31 02:29:15', NULL),
(124, 'حسن مدير تحصيل', 'حسن مدير تحصيل', '1234', '00', 'collection_manager', 1, 'التجمع الخامس', 'قطاع مدينة نصر', '2025-09-01 16:53:19', NULL),
(125, 'محصل تجمع 5', 'محصل تجمع 5', '1234', '00', 'Collector', 1, 'التجمع الخامس', 'قطاع مدينة نصر', '2025-09-01 23:00:24', NULL),
(126, 'محصل مساعد', 'محصل مساعد', '1234', '000', 'Collector', 1, 'تجريبي', 'تجريبي', '2025-09-02 21:05:53', NULL),
(127, 'محصل تجربي مساعدات', 'محصل تجربي مساعدات', '1234', '00', 'assistant', 1, 'تجريبي', 'تجريبي', '2025-09-16 20:10:44', NULL),
(132, '00', '00', '1234', '0', 'collection_manager', 1, '1تجريبي', 'تجريبي', '2025-10-08 22:21:06', NULL),
(134, '44444444444', '44444444444', '1234', '00', 'Collector', 1, 'العباسيه', 'قطاع مدينة نصر', '2025-10-08 22:21:55', NULL),
(135, 'حسن محمد حسن محمد عبد النبي', 'حسن محمد حسن محمد عبد النبي', '1234', '0', 'admin', 1, 'العباسيه', 'قطاع مدينة نصر', '2025-10-08 22:23:07', NULL),
(137, 'حسن مدير تحصيل', 'حسن مدير تحصيل', '1234', '00', 'collection_manager', 1, 'تجريبي', 'تجريبي', '2025-10-08 22:24:01', NULL),
(138, 'حسن مدير تحصيل', 'حسن مدير تحصيل', '1234', '00', 'collection_manager', 1, 'العباسيه', 'قطاع مدينة نصر', '2025-10-08 22:24:16', NULL),
(139, 'حسن مدير تحصيل', 'حسن مدير تحصيل', '1234', '00', 'collection_manager', 1, 'الحدائق', 'قطاع الحلمية', '2025-10-10 13:40:44', NULL),
(141, '44444444400', '44444444400', '1234', '0', 'Collector', 1, 'الحدائق', 'قطاع الحلمية', '2025-10-10 13:42:10', NULL);

-- --------------------------------------------------------

--
-- بنية الجدول `user_permissions`
--

CREATE TABLE `user_permissions` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `permission` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- إرجاع أو استيراد بيانات الجدول `user_permissions`
--

INSERT INTO `user_permissions` (`id`, `user_id`, `permission`) VALUES
(602, 61, '/'),
(603, 61, '/admin/users'),
(604, 61, '/admin/users-1'),
(605, 61, '/admin/users-2'),
(606, 61, '/admin/meter-data-5'),
(607, 61, '/admin/meter-data-4'),
(608, 61, '/admin/meter-data'),
(609, 61, '/admin/meter-data-1'),
(610, 61, '/admin/meter-data-2'),
(611, 61, '/admin/meter-data-3'),
(612, 61, '/admin/change-password'),
(623, 63, '/admin/users'),
(624, 63, '/admin/users-1'),
(625, 63, '/admin/users-2'),
(626, 63, '/admin/meter-data-5'),
(627, 63, '/admin/meter-data-4'),
(628, 63, '/admin/meter-data'),
(629, 63, '/admin/meter-data-1'),
(630, 63, '/admin/meter-data-2'),
(631, 63, '/admin/meter-data-3'),
(632, 63, '/'),
(633, 63, '/admin/change-password'),
(642, 119, '/'),
(643, 119, '/system-admin/change-password'),
(644, 119, '/system-admin/users'),
(645, 119, '/system-admin/meter-data'),
(646, 119, '/system-admin/meter-data-1'),
(647, 119, '/system-admin/reports/monthly'),
(648, 119, '/system-admin/settings/system'),
(649, 119, '/system-admin/settings/account'),
(1101, 124, '/'),
(1102, 124, '/collection_manager/change-password'),
(1103, 124, '/collection/operations/daily'),
(1104, 124, '/collection/reports/monthly'),
(1105, 124, '/collection/reports/daily'),
(1106, 124, '/collection/reports/delinquent'),
(1107, 124, '/collection/reports/collectors'),
(1108, 124, '/collection/settings'),
(1109, 124, '/collection_manager/collectors'),
(1110, 124, '/collection_manager/collectors-reports'),
(1111, 124, '/collection_manager/collectors-1'),
(1112, 124, '/collection_manager/collectors-reports-1'),
(1113, 124, '/collection_manager/collectors-reports-2'),
(1114, 124, '/collection_manager/collectors-reports-6'),
(1129, 138, '/'),
(1130, 138, '/collection_manager/change-password'),
(1131, 138, '/collection_manager/collectors-reports-1'),
(1132, 138, '/collection_manager/collectors-reports-2'),
(1133, 138, '/collection_manager/collectors-reports-6'),
(1134, 138, '/collection_manager/collectors-reports'),
(1135, 138, '/collection_manager/collectors-1'),
(1136, 138, '/collection_manager/collectors'),
(1137, 139, '/collection_manager/collectors-reports-1'),
(1138, 139, '/collection_manager/collectors-reports-2'),
(1139, 139, '/collection_manager/collectors-reports-6'),
(1140, 139, '/collection_manager/collectors-reports'),
(1141, 139, '/collection_manager/collectors-1'),
(1142, 139, '/collection_manager/collectors'),
(1143, 139, '/'),
(1144, 139, '/collection_manager/change-password');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `assistant_collection_records`
--
ALTER TABLE `assistant_collection_records`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `assistant_operations`
--
ALTER TABLE `assistant_operations`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `collection_records`
--
ALTER TABLE `collection_records`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `collector_operations`
--
ALTER TABLE `collector_operations`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `user_permissions`
--
ALTER TABLE `user_permissions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `assistant_collection_records`
--
ALTER TABLE `assistant_collection_records`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `assistant_operations`
--
ALTER TABLE `assistant_operations`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `collection_records`
--
ALTER TABLE `collection_records`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `collector_operations`
--
ALTER TABLE `collector_operations`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=142;

--
-- AUTO_INCREMENT for table `user_permissions`
--
ALTER TABLE `user_permissions`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=1145;

--
-- قيود الجداول المُلقاة.
--

--
-- قيود الجداول `user_permissions`
--
ALTER TABLE `user_permissions`
  ADD CONSTRAINT `user_permissions_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
