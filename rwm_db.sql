-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Anamakine: 127.0.0.1:3306
-- Üretim Zamanı: 25 Ara 2025, 20:40:14
-- Sunucu sürümü: 8.0.44
-- PHP Sürümü: 8.3.14

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Veritabanı: `rwm_db`
--

-- --------------------------------------------------------

--
-- Tablo için tablo yapısı `department`
--

DROP TABLE IF EXISTS `department`;
CREATE TABLE IF NOT EXISTS `department` (
  `id` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `color` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '#3b82f6',
  `description` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `Department_name_key` (`name`),
  KEY `Department_name_idx` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Tablo döküm verisi `department`
--

INSERT INTO `department` (`id`, `name`, `color`, `description`, `createdAt`, `updatedAt`) VALUES
('05e00969-33c2-476c-821a-59a2f62bd0fd', 'Vale123', '#a855f7', NULL, '2025-12-25 20:24:36.081', '2025-12-25 20:24:36.081'),
('1229a415-44b5-4d85-9627-3167067e0763', 'Bar', '#10b981', NULL, '2025-12-25 20:24:36.062', '2025-12-25 20:24:36.062'),
('53866aad-e160-4d20-920f-900f6a7345cc', 'Komi', '#7c3aed', NULL, '2025-12-25 20:24:36.073', '2025-12-25 20:24:36.073'),
('613072d9-3926-45a1-a73b-2a14f167c267', 'Temizlik', '#f59e0b', NULL, '2025-12-25 20:24:36.064', '2025-12-25 20:24:36.064'),
('645c9798-05ed-44b3-857d-d0441d284ffd', 'Güvenlik', '#dc2626', NULL, '2025-12-25 20:24:36.069', '2025-12-25 20:24:36.069'),
('678dec66-8bd3-4972-9e9e-6f24667f8726', 'Mutfak', '#ef4444', NULL, '2025-12-25 20:24:36.053', '2025-12-25 20:24:36.053'),
('8237b29f-3b61-4838-bd57-fb559e1f1bec', 'Çamaşır', '#3b82f6', NULL, '2025-12-25 20:24:36.085', '2025-12-25 20:24:36.085'),
('83fd938d-f0d6-48c8-9697-dd2aae2f5aff', 'Bulaşıkçı', '#06b6d4', NULL, '2025-12-25 20:24:36.078', '2025-12-25 20:24:36.078'),
('8ccbea70-1e23-4dee-80e1-e6560ae6fb78', 'Yönetim', '#8b5cf6', NULL, '2025-12-25 20:24:36.067', '2025-12-25 20:24:36.067'),
('a14f9dc2-86a1-4e8c-8e5c-4f885e2f9459', 'Depo', '#64748b', NULL, '2025-12-25 20:24:36.075', '2025-12-25 20:24:36.075'),
('aa994345-3700-47d6-a977-30e9da07fc45', 'Servis', '#3b82f6', NULL, '2025-12-25 20:24:36.060', '2025-12-25 20:24:36.060'),
('d44bbb73-a22d-43f2-a03e-46c9971982ce', 'Kasap', '#dc2626', NULL, '2025-12-25 20:24:36.083', '2025-12-25 20:24:36.083'),
('f38303a1-fb79-4838-a534-6ac7303baaeb', 'Kasiyer', '#059669', NULL, '2025-12-25 20:24:36.071', '2025-12-25 20:24:36.071');

-- --------------------------------------------------------

--
-- Tablo için tablo yapısı `leaverequest`
--

DROP TABLE IF EXISTS `leaverequest`;
CREATE TABLE IF NOT EXISTS `leaverequest` (
  `id` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `userId` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `type` enum('ANNUAL','SICK','PERSONAL','EMERGENCY') COLLATE utf8mb4_unicode_ci NOT NULL,
  `startDate` datetime(3) NOT NULL,
  `endDate` datetime(3) NOT NULL,
  `reason` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` enum('PENDING','APPROVED','REJECTED','CANCELLED') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PENDING',
  `approvedBy` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `approvedAt` datetime(3) DEFAULT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `LeaveRequest_userId_idx` (`userId`),
  KEY `LeaveRequest_status_idx` (`status`),
  KEY `LeaveRequest_startDate_idx` (`startDate`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Tablo döküm verisi `leaverequest`
--

INSERT INTO `leaverequest` (`id`, `userId`, `type`, `startDate`, `endDate`, `reason`, `status`, `approvedBy`, `approvedAt`, `createdAt`, `updatedAt`) VALUES
('78c93760-0d0c-4c0f-b6ee-f6ce1de5dc7a', '419d8a22-d662-48d9-9caa-1cc8fea06484', 'SICK', '2025-12-22 21:00:00.000', '2025-12-23 21:00:00.000', 'Hastalık', 'APPROVED', 'bcba717b-c525-435b-be1a-a702994e5b69', '2025-12-25 20:24:36.231', '2025-12-25 20:24:36.232', '2025-12-25 20:24:36.232'),
('f6f6e737-24fd-404b-a5ec-2fe135aeea44', '6c6da0ee-60e3-4281-8f02-f269979dbb04', 'ANNUAL', '2025-12-29 21:00:00.000', '2025-12-31 21:00:00.000', 'Tatil planı', 'PENDING', NULL, NULL, '2025-12-25 20:24:36.228', '2025-12-25 20:24:36.228');

-- --------------------------------------------------------

--
-- Tablo için tablo yapısı `notification`
--

DROP TABLE IF EXISTS `notification`;
CREATE TABLE IF NOT EXISTS `notification` (
  `id` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `userId` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `type` enum('LEAVE_APPROVED','LEAVE_REJECTED','SWAP_APPROVED','SWAP_REJECTED','SHIFT_ASSIGNED','SHIFT_CANCELLED','SYSTEM') COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `message` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `read` tinyint(1) NOT NULL DEFAULT '0',
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  KEY `Notification_userId_idx` (`userId`),
  KEY `Notification_read_idx` (`read`),
  KEY `Notification_createdAt_idx` (`createdAt`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Tablo döküm verisi `notification`
--

INSERT INTO `notification` (`id`, `userId`, `type`, `title`, `message`, `read`, `createdAt`) VALUES
('08e05f4c-e763-41bf-a2fe-8a06f39ba7a5', 'bcba717b-c525-435b-be1a-a702994e5b69', 'SYSTEM', 'Yeni İzin Talebi', 'Ahmet Yılmaz yeni bir izin talebi oluşturdu.', 0, '2025-12-25 20:24:36.238'),
('9fed8da1-44a5-4c23-bd80-3a7e74972ded', '419d8a22-d662-48d9-9caa-1cc8fea06484', 'LEAVE_APPROVED', 'İzin Talebi Onaylandı', 'İzin talebiniz onaylandı.', 0, '2025-12-25 20:24:36.238'),
('a5992a48-611d-4f02-909f-a1cbf47903a7', '28f1d6dd-7f3d-4565-b51a-b673f96c0cab', 'SWAP_APPROVED', 'Vardiya Takası Onaylandı', 'Vardiya takas talebiniz onaylandı.', 0, '2025-12-25 20:24:36.238');

-- --------------------------------------------------------

--
-- Tablo için tablo yapısı `performancesnapshot`
--

DROP TABLE IF EXISTS `performancesnapshot`;
CREATE TABLE IF NOT EXISTS `performancesnapshot` (
  `id` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `userId` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `date` datetime(3) NOT NULL,
  `attendancePercent` double NOT NULL DEFAULT '0',
  `punctualityPercent` double NOT NULL DEFAULT '0',
  `hoursWorked` double NOT NULL DEFAULT '0',
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `PerformanceSnapshot_userId_date_key` (`userId`,`date`),
  KEY `PerformanceSnapshot_userId_idx` (`userId`),
  KEY `PerformanceSnapshot_date_idx` (`date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Tablo döküm verisi `performancesnapshot`
--

INSERT INTO `performancesnapshot` (`id`, `userId`, `date`, `attendancePercent`, `punctualityPercent`, `hoursWorked`, `createdAt`) VALUES
('0034a994-7ab5-47a1-8b7e-bab34620af2d', 'a3cc86ec-f0d9-479d-bb27-cdd8b90c4929', '2025-11-25 20:24:36.241', 95.4584004883586, 97.4848443917241, 176.5488590704574, '2025-12-25 20:24:36.325'),
('00d369a2-7ef7-40c4-b5f2-20b104500422', '1b2a9cb2-5c5b-46ec-8925-95a23124426d', '2025-11-25 20:24:36.241', 94.10940845022125, 95.62545399156598, 177.4202291820872, '2025-12-25 20:24:36.303'),
('0b9c6ede-d4e7-4eb6-89f7-33c7d2e9e85c', 'db3e5396-d3c6-467c-9b02-cf212cfbbf98', '2025-11-25 20:24:36.241', 92.80042903057168, 96.43594350066114, 163.0190288838127, '2025-12-25 20:24:36.333'),
('22fbaaa9-f6a0-4cfe-9938-3f580da5af64', '4dd5aa75-833f-46a7-a5df-500d17e224d9', '2025-11-25 20:24:36.241', 95.62961744279355, 95.17710498426952, 168.2726788160767, '2025-12-25 20:24:36.291'),
('258ac027-0e85-4084-8fa9-614914b678db', '542f13e7-ab99-4f20-bd96-91bcfc0edf61', '2025-11-25 20:24:36.241', 96.6708704108045, 97.3345655189628, 162.1606090278833, '2025-12-25 20:24:36.270'),
('2c8d8f7b-af6b-4c32-b8ff-557119974ec9', '83dafd69-5bfe-4833-a2aa-2e024514dbb2', '2025-11-25 20:24:36.241', 95.68926821117918, 96.26770563268555, 170.662733253486, '2025-12-25 20:24:36.345'),
('30fdb0d8-25f3-422d-815b-cffa862117ee', 'dbfb0b00-2e31-47c4-bad7-86935b1d3741', '2025-11-25 20:24:36.241', 92.02419514905422, 96.18459991949693, 162.7542621582923, '2025-12-25 20:24:36.350'),
('376e66bc-addb-4519-bc40-480a2c33d790', '5e23c354-082a-46e9-8ac1-e7f95d87844a', '2025-11-25 20:24:36.241', 93.95560661021501, 96.79307912788823, 179.8297315056124, '2025-12-25 20:24:36.296'),
('3836ec6c-9bd3-4f93-a8dc-9f49613762b7', '182391c4-dec2-4cf6-85d0-9bdfa7a20962', '2025-11-25 20:24:36.241', 92.06668539933005, 96.85748294441254, 179.3872055829895, '2025-12-25 20:24:36.288'),
('3ed3de8e-9ea5-471a-801b-43f2527ae609', '07a53fe6-119c-4b50-81a0-f2c8859614d6', '2025-11-25 20:24:36.241', 93.03353698609217, 96.71763715545818, 167.3746535269216, '2025-12-25 20:24:36.340'),
('469a9cf9-afb9-4cd8-8d42-94ce51269e6b', 'b376bfc1-70ea-43c6-ad63-65c952a07742', '2025-11-25 20:24:36.241', 97.73918369877052, 97.13430865247655, 168.3771161155023, '2025-12-25 20:24:36.281'),
('5197fd81-c138-4afd-a671-1bc9db33bade', '0d2e290e-a794-44f3-a352-024067067fad', '2025-11-25 20:24:36.241', 95.72358775799665, 97.11974179329292, 170.8758297658658, '2025-12-25 20:24:36.276'),
('5da6f8ca-a548-4708-8558-30c8870fb744', 'cfc89370-6307-4d4e-add7-e7208e0e9faf', '2025-11-25 20:24:36.241', 93.01289779256439, 97.00155843480161, 176.6122682890423, '2025-12-25 20:24:36.254'),
('61638c26-949b-4041-be6d-dec284d06605', '3d8af699-6b04-40d1-8435-b00457e93124', '2025-11-25 20:24:36.241', 95.81771959124133, 96.86233376926943, 170.66133667249, '2025-12-25 20:24:36.266'),
('6576210a-9980-4cbd-ad27-96cd6feebcdf', 'a914703d-6618-4821-81fa-67eb4e654070', '2025-11-25 20:24:36.241', 95.33625989981918, 95.98526024379046, 161.2657351276878, '2025-12-25 20:24:36.347'),
('6739cd75-cf9e-4668-8e60-5e5f4222e4b0', '9d1df1bc-943b-451f-9065-c089ce65130d', '2025-11-25 20:24:36.241', 92.85018826880487, 95.62609688220506, 179.4611118006734, '2025-12-25 20:24:36.257'),
('68f00788-a527-40fa-b981-4e2f28c64870', 'ef892162-3771-4a5d-b9bb-673577a0c2c0', '2025-11-25 20:24:36.241', 95.85863579773202, 96.16879585462823, 170.7475359603925, '2025-12-25 20:24:36.252'),
('6947194a-c639-4a59-917e-6b93ce3acb49', '279dfd5b-97a3-4fd9-b91c-1a3d3ae00be1', '2025-11-25 20:24:36.241', 96.52793721199632, 95.03343039391564, 175.3257799870539, '2025-12-25 20:24:36.321'),
('6d44f48c-f35f-4f1e-bf96-84776286ca1b', 'fc6bfa56-7022-4a05-be8f-35ee5c623c37', '2025-11-25 20:24:36.241', 97.82513470396721, 96.45207475655418, 174.4246273837712, '2025-12-25 20:24:36.360'),
('6f052aa6-c1f8-4793-b974-d68fe19bb63c', 'fbcb3efc-1c1d-453b-9eb3-da4bf8e9fff2', '2025-11-25 20:24:36.241', 97.7956792933312, 96.02233395369853, 173.9752198997002, '2025-12-25 20:24:36.369'),
('72900dc7-80ac-4bcb-9831-956d38b2a4d1', '870275f4-beb6-458e-b78f-01f70d7fb560', '2025-11-25 20:24:36.241', 95.92570929821254, 97.51871043846226, 170.1145933652288, '2025-12-25 20:24:36.314'),
('75c7c3ef-fdbd-4635-a622-4687ce1a2f4a', 'c8e41052-e527-4371-8b6e-77d8c1f49d6c', '2025-11-25 20:24:36.241', 93.59467520701344, 96.61326725696306, 161.173905754932, '2025-12-25 20:24:36.259'),
('768d5a5b-4982-459c-9838-37f953250647', '9fc69388-b2e2-49de-88e0-9cb01a33c0a6', '2025-11-25 20:24:36.241', 97.86555635393512, 96.23828298748633, 173.2538252539001, '2025-12-25 20:24:36.310'),
('7e9e95a4-3ee5-4618-9859-04dbade12a73', '91026aef-f9b5-4c13-b91c-7aaa41b7b2b5', '2025-11-25 20:24:36.241', 95.22356824338175, 95.20087156025896, 166.2570924379766, '2025-12-25 20:24:36.261'),
('92daf1db-32e0-43f0-b522-5a4400d39c50', 'd1066b04-e8d0-4b44-9563-fcc789ad1c06', '2025-11-25 20:24:36.241', 95.36210225720347, 97.0294418308626, 176.0223935477903, '2025-12-25 20:24:36.357'),
('98f59b2e-e928-448f-9c4a-61d9baf2263e', '6da9010e-bb9d-4877-871a-44b9f0292a5a', '2025-11-25 20:24:36.241', 95.3290321314553, 96.46299004843199, 163.7226482990194, '2025-12-25 20:24:36.343'),
('9ccbe9b1-fd7f-4822-95bc-61056e88ac3b', '3ad0ee34-3bbe-4c3a-b5c2-0a08ef986b44', '2025-11-25 20:24:36.241', 96.90503767205911, 97.80586356355268, 168.8391062447493, '2025-12-25 20:24:36.300'),
('a1ff2d58-2d66-4bd6-a4cb-18d78cd7ecc4', '6c6da0ee-60e3-4281-8f02-f269979dbb04', '2025-11-25 20:24:36.241', 97.10938173574932, 97.79884373256546, 172.3273674503419, '2025-12-25 20:24:36.243'),
('a4ceb642-1748-4390-b2e3-f70973118cdd', 'ef381123-efc2-4250-9c0c-5a5e52b684ef', '2025-11-25 20:24:36.241', 92.78937911067243, 97.0397494648665, 172.2876526686548, '2025-12-25 20:24:36.283'),
('ad9dfab9-78ca-4cf3-811c-dae9bce31020', 'ab14dfcb-9cbd-4226-afb8-b871ceeb79f3', '2025-11-25 20:24:36.241', 93.82403752032769, 96.73634733190178, 166.4927090228388, '2025-12-25 20:24:36.329'),
('b04040c4-7264-48d5-aa43-18e950fa6273', '30d6d8a3-d532-42b4-88cf-4f9e65c8b640', '2025-11-25 20:24:36.241', 96.14676481994772, 95.19986738953675, 171.0585383738861, '2025-12-25 20:24:36.273'),
('b6df5931-3c27-4a74-bcea-38b0d02f8c0c', '28f1d6dd-7f3d-4565-b51a-b673f96c0cab', '2025-11-25 20:24:36.241', 93.93903148741148, 97.02545035278531, 176.4835481025857, '2025-12-25 20:24:36.249'),
('c7189462-4957-47e9-915b-674e5fed8475', '419d8a22-d662-48d9-9caa-1cc8fea06484', '2025-11-25 20:24:36.241', 93.07317354950119, 96.54297192161197, 166.4913439514141, '2025-12-25 20:24:36.246'),
('ca029c6d-1008-4e5e-8a24-7d71076134bd', '21d538cd-8e0c-4f2a-b536-67f5d99c42da', '2025-11-25 20:24:36.241', 96.73546477474122, 95.46188762982639, 178.4364629407761, '2025-12-25 20:24:36.317'),
('ccfe9237-410f-41b2-9463-2f9e53317e76', '5fcb008b-3321-4f1d-83cd-8abaf9edec28', '2025-11-25 20:24:36.241', 94.36539946647274, 97.64816814615146, 172.096877393821, '2025-12-25 20:24:36.263'),
('d856e62a-a956-4bee-b63c-69f291c66246', '3459bbc2-129b-4b95-b797-d42627d75176', '2025-11-25 20:24:36.241', 97.82244007425528, 97.64949523310433, 168.1107318184051, '2025-12-25 20:24:36.363'),
('da69cab2-4103-4965-862a-82e9a3c46212', '01603fb8-9b5f-45c2-8cb1-b668853cc058', '2025-11-25 20:24:36.241', 92.96793860144882, 97.12574401363247, 166.5721244384682, '2025-12-25 20:24:36.268'),
('e285f07a-ca70-40ae-99f1-18b498e5d608', '58623fb5-b8f3-430a-8d44-33598682af88', '2025-11-25 20:24:36.241', 92.9102464694151, 96.31277663656552, 172.7325605243999, '2025-12-25 20:24:36.306'),
('edf8cbaa-0f89-4c40-921c-d81224862d64', '20e68ea8-eb2e-4828-8793-16a2635f0d6c', '2025-11-25 20:24:36.241', 92.30975458227844, 96.92110987417166, 170.8272865815747, '2025-12-25 20:24:36.354'),
('f4ca034d-850b-4f1f-8696-96bb2d9c4722', '57553575-661a-44c6-9afd-c5ecf78d8e9f', '2025-11-25 20:24:36.241', 95.16919210319456, 97.0586418069774, 167.4539672581359, '2025-12-25 20:24:36.286'),
('f5caf686-7275-48b6-8807-8a5692f76551', 'd52bd303-9513-44b9-96a8-a2d6694aedd5', '2025-11-25 20:24:36.241', 95.84847507428618, 95.85389681241622, 166.016058045758, '2025-12-25 20:24:36.366'),
('fa57c581-b3aa-4f3d-aa7f-18c77f1499f6', '12d84464-f35e-4134-a4d4-531713c1cf9e', '2025-11-25 20:24:36.241', 93.25659778609658, 96.07966204341896, 175.7297721590863, '2025-12-25 20:24:36.278');

-- --------------------------------------------------------

--
-- Tablo için tablo yapısı `settings`
--

DROP TABLE IF EXISTS `settings`;
CREATE TABLE IF NOT EXISTS `settings` (
  `id` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `key` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `value` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `userId` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `Settings_key_userId_key` (`key`,`userId`),
  KEY `Settings_userId_idx` (`userId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Tablo döküm verisi `settings`
--

INSERT INTO `settings` (`id`, `key`, `value`, `userId`, `createdAt`, `updatedAt`) VALUES
('464f5c72-4d68-4f29-82c0-3a04f048a388', 'notifications_push', 'true', NULL, '2025-12-25 20:24:36.371', '2025-12-25 20:24:36.371'),
('5807f760-7fde-4a06-9cfa-a4cb03be7b1e', 'notifications_inapp', 'true', NULL, '2025-12-25 20:24:36.371', '2025-12-25 20:24:36.371'),
('5bc22475-419d-41b4-a1c3-752c3b24315a', 'notifications_email', 'true', NULL, '2025-12-25 20:24:36.371', '2025-12-25 20:24:36.371'),
('909967f8-40bf-4baa-8eb2-bf9dfd3dbaf4', 'theme', 'light', NULL, '2025-12-25 20:24:36.371', '2025-12-25 20:24:36.371');

-- --------------------------------------------------------

--
-- Tablo için tablo yapısı `shift`
--

DROP TABLE IF EXISTS `shift`;
CREATE TABLE IF NOT EXISTS `shift` (
  `id` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `date` datetime(3) NOT NULL,
  `startTime` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `endTime` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `departmentId` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `maxStaff` int NOT NULL DEFAULT '1',
  `notes` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `Shift_date_idx` (`date`),
  KEY `Shift_departmentId_idx` (`departmentId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Tablo döküm verisi `shift`
--

INSERT INTO `shift` (`id`, `date`, `startTime`, `endTime`, `departmentId`, `maxStaff`, `notes`, `createdAt`, `updatedAt`) VALUES
('17e05045-94cd-48e5-a329-753618b2e010', '2025-12-28 21:00:00.000', '09:00', '17:00', 'aa994345-3700-47d6-a977-30e9da07fc45', 3, NULL, '2025-12-25 20:24:36.201', '2025-12-25 20:24:36.201'),
('34de1722-9d5e-4246-94e7-93a018e41175', '2025-12-27 21:00:00.000', '09:00', '17:00', 'aa994345-3700-47d6-a977-30e9da07fc45', 3, NULL, '2025-12-25 20:24:36.192', '2025-12-25 20:24:36.192'),
('394eb741-3f91-4ea8-a4d1-dd3a25964325', '2025-12-30 21:00:00.000', '17:00', '01:00', 'aa994345-3700-47d6-a977-30e9da07fc45', 4, NULL, '2025-12-25 20:24:36.220', '2025-12-25 20:24:36.220'),
('457e7fc4-0dcc-4732-9b22-c0914cd4a1ff', '2025-12-28 21:00:00.000', '10:00', '18:00', '678dec66-8bd3-4972-9e9e-6f24667f8726', 2, NULL, '2025-12-25 20:24:36.206', '2025-12-25 20:24:36.206'),
('4c2a435b-86c5-484c-93e5-573d2c671465', '2025-12-24 21:00:00.000', '09:00', '17:00', 'aa994345-3700-47d6-a977-30e9da07fc45', 3, NULL, '2025-12-25 20:24:36.167', '2025-12-25 20:24:36.167'),
('5f5fc53e-65a0-4659-a353-bc4551d81889', '2025-12-29 21:00:00.000', '10:00', '18:00', '678dec66-8bd3-4972-9e9e-6f24667f8726', 2, NULL, '2025-12-25 20:24:36.214', '2025-12-25 20:24:36.214'),
('8c33c510-1857-4132-9230-c410ddb1890d', '2025-12-25 21:00:00.000', '10:00', '18:00', '678dec66-8bd3-4972-9e9e-6f24667f8726', 2, NULL, '2025-12-25 20:24:36.182', '2025-12-25 20:24:36.182'),
('8d33fcbb-fa1f-49aa-ab10-e18881d0ae08', '2025-12-26 21:00:00.000', '10:00', '18:00', '678dec66-8bd3-4972-9e9e-6f24667f8726', 2, NULL, '2025-12-25 20:24:36.190', '2025-12-25 20:24:36.190'),
('8ea8aca5-f59d-457a-a5b1-184652cc139c', '2025-12-30 21:00:00.000', '09:00', '17:00', 'aa994345-3700-47d6-a977-30e9da07fc45', 3, NULL, '2025-12-25 20:24:36.217', '2025-12-25 20:24:36.217'),
('905ee52c-a776-411b-9aec-6d5e4dd7f038', '2025-12-24 21:00:00.000', '10:00', '18:00', '678dec66-8bd3-4972-9e9e-6f24667f8726', 2, NULL, '2025-12-25 20:24:36.173', '2025-12-25 20:24:36.173'),
('9e51caa0-5c01-45ab-a327-35f228a95ea4', '2025-12-26 21:00:00.000', '17:00', '01:00', 'aa994345-3700-47d6-a977-30e9da07fc45', 4, NULL, '2025-12-25 20:24:36.187', '2025-12-25 20:24:36.187'),
('a97d0e45-d110-4b6a-8fb9-e4641d79ef7e', '2025-12-29 21:00:00.000', '09:00', '17:00', 'aa994345-3700-47d6-a977-30e9da07fc45', 3, NULL, '2025-12-25 20:24:36.209', '2025-12-25 20:24:36.209'),
('b01c2023-dc45-4a01-bdc4-2f6183816394', '2025-12-25 21:00:00.000', '17:00', '01:00', 'aa994345-3700-47d6-a977-30e9da07fc45', 4, NULL, '2025-12-25 20:24:36.179', '2025-12-25 20:24:36.179'),
('b14a993a-2393-47b4-8da2-701ac251df00', '2025-12-26 21:00:00.000', '09:00', '17:00', 'aa994345-3700-47d6-a977-30e9da07fc45', 3, NULL, '2025-12-25 20:24:36.184', '2025-12-25 20:24:36.184'),
('b315a07a-b740-4e51-b676-2a8b184dad83', '2025-12-27 21:00:00.000', '10:00', '18:00', '678dec66-8bd3-4972-9e9e-6f24667f8726', 2, NULL, '2025-12-25 20:24:36.198', '2025-12-25 20:24:36.198'),
('bc1defe4-fb70-4f0e-8047-3874e7e46209', '2025-12-29 21:00:00.000', '17:00', '01:00', 'aa994345-3700-47d6-a977-30e9da07fc45', 4, NULL, '2025-12-25 20:24:36.212', '2025-12-25 20:24:36.212'),
('c1ebd605-1b2c-4d4f-9b42-3628894049dd', '2025-12-27 21:00:00.000', '17:00', '01:00', 'aa994345-3700-47d6-a977-30e9da07fc45', 4, NULL, '2025-12-25 20:24:36.195', '2025-12-25 20:24:36.195'),
('d829b8c5-4c79-42d5-8584-b19a3abe7073', '2025-12-28 21:00:00.000', '17:00', '01:00', 'aa994345-3700-47d6-a977-30e9da07fc45', 4, NULL, '2025-12-25 20:24:36.204', '2025-12-25 20:24:36.204'),
('dab32717-13a6-4958-a787-9d2ca946dcae', '2025-12-30 21:00:00.000', '10:00', '18:00', '678dec66-8bd3-4972-9e9e-6f24667f8726', 2, NULL, '2025-12-25 20:24:36.222', '2025-12-25 20:24:36.222'),
('e827257b-ecde-49a4-8356-4af461de0d3d', '2025-12-25 21:00:00.000', '09:00', '17:00', 'aa994345-3700-47d6-a977-30e9da07fc45', 3, NULL, '2025-12-25 20:24:36.176', '2025-12-25 20:24:36.176'),
('ec75b57f-727a-434f-a3e9-fbe22910081c', '2025-12-24 21:00:00.000', '17:00', '01:00', 'aa994345-3700-47d6-a977-30e9da07fc45', 4, NULL, '2025-12-25 20:24:36.170', '2025-12-25 20:24:36.170');

-- --------------------------------------------------------

--
-- Tablo için tablo yapısı `shiftassignment`
--

DROP TABLE IF EXISTS `shiftassignment`;
CREATE TABLE IF NOT EXISTS `shiftassignment` (
  `id` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `shiftId` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `userId` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'ASSIGNED',
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ShiftAssignment_shiftId_userId_key` (`shiftId`,`userId`),
  KEY `ShiftAssignment_shiftId_idx` (`shiftId`),
  KEY `ShiftAssignment_userId_idx` (`userId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Tablo döküm verisi `shiftassignment`
--

INSERT INTO `shiftassignment` (`id`, `shiftId`, `userId`, `status`, `createdAt`, `updatedAt`) VALUES
('17b4e561-6461-4fa6-a2f6-05ec19b4cf1d', '4c2a435b-86c5-484c-93e5-573d2c671465', '419d8a22-d662-48d9-9caa-1cc8fea06484', 'ASSIGNED', '2025-12-25 20:24:36.225', '2025-12-25 20:24:36.225'),
('4a278d60-51a7-4f05-8fdd-113b26f03900', 'ec75b57f-727a-434f-a3e9-fbe22910081c', '28f1d6dd-7f3d-4565-b51a-b673f96c0cab', 'ASSIGNED', '2025-12-25 20:24:36.225', '2025-12-25 20:24:36.225'),
('538a6890-51a8-404c-8cf9-3272acec3da9', '905ee52c-a776-411b-9aec-6d5e4dd7f038', 'ef892162-3771-4a5d-b9bb-673577a0c2c0', 'ASSIGNED', '2025-12-25 20:24:36.225', '2025-12-25 20:24:36.225'),
('67a95fad-d844-4811-beb0-642b262f5379', '905ee52c-a776-411b-9aec-6d5e4dd7f038', '6c6da0ee-60e3-4281-8f02-f269979dbb04', 'ASSIGNED', '2025-12-25 20:24:36.225', '2025-12-25 20:24:36.225'),
('685683f1-d074-46b8-b005-05c6dff7bbd1', '4c2a435b-86c5-484c-93e5-573d2c671465', '28f1d6dd-7f3d-4565-b51a-b673f96c0cab', 'ASSIGNED', '2025-12-25 20:24:36.225', '2025-12-25 20:24:36.225'),
('aee90415-d9a1-423c-a5e0-fa248dd12584', 'e827257b-ecde-49a4-8356-4af461de0d3d', '419d8a22-d662-48d9-9caa-1cc8fea06484', 'ASSIGNED', '2025-12-25 20:24:36.225', '2025-12-25 20:24:36.225'),
('fb5e7ea6-79f6-4cd2-8e81-f3c740268baf', 'ec75b57f-727a-434f-a3e9-fbe22910081c', '419d8a22-d662-48d9-9caa-1cc8fea06484', 'ASSIGNED', '2025-12-25 20:24:36.225', '2025-12-25 20:24:36.225');

-- --------------------------------------------------------

--
-- Tablo için tablo yapısı `skill`
--

DROP TABLE IF EXISTS `skill`;
CREATE TABLE IF NOT EXISTS `skill` (
  `id` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `category` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `Skill_name_key` (`name`),
  KEY `Skill_name_idx` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Tablo döküm verisi `skill`
--

INSERT INTO `skill` (`id`, `name`, `category`, `createdAt`) VALUES
('17cc730d-4a77-4a2d-890d-1a3ed5c5904b', 'Mutfak Yönetimi', 'Operasyon', '2025-12-25 20:24:36.087'),
('4891e9a1-d8a5-4ed7-b677-865a65ec0ca1', 'Müşteri Hizmetleri', 'Servis', '2025-12-25 20:24:36.087'),
('59a468dc-5eb8-4eac-be9e-38274257ba68', 'Takım Çalışması', 'Genel', '2025-12-25 20:24:36.088'),
('7060f552-d31e-44eb-a010-339d4b7f93c7', 'Bar İşlemleri', 'Operasyon', '2025-12-25 20:24:36.087'),
('adb68347-55e5-440e-b838-4b8403832f8f', 'Hızlı Servis', 'Servis', '2025-12-25 20:24:36.088');

-- --------------------------------------------------------

--
-- Tablo için tablo yapısı `swaprequest`
--

DROP TABLE IF EXISTS `swaprequest`;
CREATE TABLE IF NOT EXISTS `swaprequest` (
  `id` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `requesterId` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `targetUserId` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `targetShiftId` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `offeredShiftId` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `reason` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` enum('PENDING','APPROVED','REJECTED','CANCELLED') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PENDING',
  `approvedBy` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `approvedAt` datetime(3) DEFAULT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `SwapRequest_requesterId_idx` (`requesterId`),
  KEY `SwapRequest_targetUserId_idx` (`targetUserId`),
  KEY `SwapRequest_status_idx` (`status`),
  KEY `SwapRequest_targetShiftId_fkey` (`targetShiftId`),
  KEY `SwapRequest_offeredShiftId_fkey` (`offeredShiftId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Tablo döküm verisi `swaprequest`
--

INSERT INTO `swaprequest` (`id`, `requesterId`, `targetUserId`, `targetShiftId`, `offeredShiftId`, `reason`, `status`, `approvedBy`, `approvedAt`, `createdAt`, `updatedAt`) VALUES
('06cc96a2-3063-4101-b72d-850f833402b5', '28f1d6dd-7f3d-4565-b51a-b673f96c0cab', '419d8a22-d662-48d9-9caa-1cc8fea06484', 'e827257b-ecde-49a4-8356-4af461de0d3d', 'b01c2023-dc45-4a01-bdc4-2f6183816394', 'Kişisel neden', 'PENDING', NULL, NULL, '2025-12-25 20:24:36.235', '2025-12-25 20:24:36.235');

-- --------------------------------------------------------

--
-- Tablo için tablo yapısı `user`
--

DROP TABLE IF EXISTS `user`;
CREATE TABLE IF NOT EXISTS `user` (
  `id` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `password` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `role` enum('ADMIN','MANAGER','SUPERVISOR','STAFF','MUHASEBE') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'STAFF',
  `departmentId` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `avatarUrl` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `isExtra` tinyint(1) NOT NULL DEFAULT '0',
  `annualLeaveDays` int NOT NULL DEFAULT '14',
  `location` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `User_email_key` (`email`),
  KEY `User_email_idx` (`email`),
  KEY `User_departmentId_idx` (`departmentId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Tablo döküm verisi `user`
--

INSERT INTO `user` (`id`, `email`, `password`, `name`, `role`, `departmentId`, `avatarUrl`, `isExtra`, `annualLeaveDays`, `location`, `createdAt`, `updatedAt`) VALUES
('01603fb8-9b5f-45c2-8cb1-b668853cc058', 'komi2@rwm.com', '$2b$10$j7Gjsrmr.fg8X4bD2rcT9uXVqEeuVjpN5ejLZcFrIYh6I67JdjG/W', 'Burak Komi', 'STAFF', '53866aad-e160-4d20-920f-900f6a7345cc', NULL, 0, 14, NULL, '2025-12-25 20:24:36.113', '2025-12-25 20:24:36.113'),
('07a53fe6-119c-4b50-81a0-f2c8859614d6', 'aylin.celik@rwm.com', '$2b$10$j7Gjsrmr.fg8X4bD2rcT9uXVqEeuVjpN5ejLZcFrIYh6I67JdjG/W', 'Aylin Çelik', 'STAFF', '53866aad-e160-4d20-920f-900f6a7345cc', NULL, 0, 14, NULL, '2025-12-25 20:24:36.114', '2025-12-25 20:24:36.114'),
('0d2e290e-a794-44f3-a352-024067067fad', 'komi5@rwm.com', '$2b$10$j7Gjsrmr.fg8X4bD2rcT9uXVqEeuVjpN5ejLZcFrIYh6I67JdjG/W', 'Furkan Komi', 'STAFF', '53866aad-e160-4d20-920f-900f6a7345cc', NULL, 0, 14, NULL, '2025-12-25 20:24:36.113', '2025-12-25 20:24:36.113'),
('12d84464-f35e-4134-a4d4-531713c1cf9e', 'temizlik1@rwm.com', '$2b$10$j7Gjsrmr.fg8X4bD2rcT9uXVqEeuVjpN5ejLZcFrIYh6I67JdjG/W', 'Ayşe Temizlik', 'STAFF', '613072d9-3926-45a1-a73b-2a14f167c267', NULL, 0, 14, NULL, '2025-12-25 20:24:36.113', '2025-12-25 20:24:36.113'),
('182391c4-dec2-4cf6-85d0-9bdfa7a20962', 'bulasikci1@rwm.com', '$2b$10$j7Gjsrmr.fg8X4bD2rcT9uXVqEeuVjpN5ejLZcFrIYh6I67JdjG/W', 'Hasan Bulaşıkçı', 'STAFF', '83fd938d-f0d6-48c8-9697-dd2aae2f5aff', NULL, 0, 14, NULL, '2025-12-25 20:24:36.113', '2025-12-25 20:24:36.113'),
('1b2a9cb2-5c5b-46ec-8925-95a23124426d', 'kasap1@rwm.com', '$2b$10$j7Gjsrmr.fg8X4bD2rcT9uXVqEeuVjpN5ejLZcFrIYh6I67JdjG/W', 'Osman Kasap', 'STAFF', 'd44bbb73-a22d-43f2-a03e-46c9971982ce', NULL, 0, 14, NULL, '2025-12-25 20:24:36.113', '2025-12-25 20:24:36.113'),
('20e68ea8-eb2e-4828-8793-16a2635f0d6c', 'alper.koc@rwm.com', '$2b$10$j7Gjsrmr.fg8X4bD2rcT9uXVqEeuVjpN5ejLZcFrIYh6I67JdjG/W', 'Alper Koç', 'STAFF', '83fd938d-f0d6-48c8-9697-dd2aae2f5aff', NULL, 0, 14, NULL, '2025-12-25 20:24:36.114', '2025-12-25 20:24:36.114'),
('21d538cd-8e0c-4f2a-b536-67f5d99c42da', 'omer.kaya@rwm.com', '$2b$10$j7Gjsrmr.fg8X4bD2rcT9uXVqEeuVjpN5ejLZcFrIYh6I67JdjG/W', 'Ömer Kaya', 'STAFF', '678dec66-8bd3-4972-9e9e-6f24667f8726', NULL, 0, 14, NULL, '2025-12-25 20:24:36.114', '2025-12-25 20:24:36.114'),
('279dfd5b-97a3-4fd9-b91c-1a3d3ae00be1', 'selin.demir@rwm.com', '$2b$10$j7Gjsrmr.fg8X4bD2rcT9uXVqEeuVjpN5ejLZcFrIYh6I67JdjG/W', 'Selin Demir', 'STAFF', 'aa994345-3700-47d6-a977-30e9da07fc45', NULL, 0, 14, NULL, '2025-12-25 20:24:36.114', '2025-12-25 20:24:36.114'),
('28f1d6dd-7f3d-4565-b51a-b673f96c0cab', 'altay.muradov@rwm.com', '$2b$10$j7Gjsrmr.fg8X4bD2rcT9uXVqEeuVjpN5ejLZcFrIYh6I67JdjG/W', 'Altay Muradov', 'STAFF', 'aa994345-3700-47d6-a977-30e9da07fc45', NULL, 0, 14, NULL, '2025-12-25 20:24:36.113', '2025-12-25 20:24:36.113'),
('30d6d8a3-d532-42b4-88cf-4f9e65c8b640', 'komi4@rwm.com', '$2b$10$j7Gjsrmr.fg8X4bD2rcT9uXVqEeuVjpN5ejLZcFrIYh6I67JdjG/W', 'Emre Komi', 'STAFF', '53866aad-e160-4d20-920f-900f6a7345cc', NULL, 0, 14, NULL, '2025-12-25 20:24:36.113', '2025-12-25 20:24:36.113'),
('3459bbc2-129b-4b95-b797-d42627d75176', 'nazli.kurt@rwm.com', '$2b$10$j7Gjsrmr.fg8X4bD2rcT9uXVqEeuVjpN5ejLZcFrIYh6I67JdjG/W', 'Nazlı Kurt', 'STAFF', '8237b29f-3b61-4838-bd57-fb559e1f1bec', NULL, 0, 14, NULL, '2025-12-25 20:24:36.114', '2025-12-25 20:24:36.114'),
('3ad0ee34-3bbe-4c3a-b5c2-0a08ef986b44', 'vale2@rwm.com', '$2b$10$j7Gjsrmr.fg8X4bD2rcT9uXVqEeuVjpN5ejLZcFrIYh6I67JdjG/W', 'Burak Vale', 'STAFF', '05e00969-33c2-476c-821a-59a2f62bd0fd', NULL, 0, 14, NULL, '2025-12-25 20:24:36.113', '2025-12-25 20:24:36.113'),
('3d8af699-6b04-40d1-8435-b00457e93124', 'komi1@rwm.com', '$2b$10$j7Gjsrmr.fg8X4bD2rcT9uXVqEeuVjpN5ejLZcFrIYh6I67JdjG/W', 'Can Komi', 'STAFF', '53866aad-e160-4d20-920f-900f6a7345cc', NULL, 0, 14, NULL, '2025-12-25 20:24:36.113', '2025-12-25 20:24:36.113'),
('419d8a22-d662-48d9-9caa-1cc8fea06484', 'fatih.gassaloglu@rwm.com', '$2b$10$j7Gjsrmr.fg8X4bD2rcT9uXVqEeuVjpN5ejLZcFrIYh6I67JdjG/W', 'Fatih Gassaloğlu', 'STAFF', 'aa994345-3700-47d6-a977-30e9da07fc45', NULL, 0, 14, NULL, '2025-12-25 20:24:36.113', '2025-12-25 20:24:36.113'),
('4dd5aa75-833f-46a7-a5df-500d17e224d9', 'bulasikci2@rwm.com', '$2b$10$j7Gjsrmr.fg8X4bD2rcT9uXVqEeuVjpN5ejLZcFrIYh6I67JdjG/W', 'Hüseyin Bulaşıkçı', 'STAFF', '83fd938d-f0d6-48c8-9697-dd2aae2f5aff', NULL, 0, 14, NULL, '2025-12-25 20:24:36.113', '2025-12-25 20:24:36.113'),
('542f13e7-ab99-4f20-bd96-91bcfc0edf61', 'komi3@rwm.com', '$2b$10$j7Gjsrmr.fg8X4bD2rcT9uXVqEeuVjpN5ejLZcFrIYh6I67JdjG/W', 'Deniz Komi', 'STAFF', '53866aad-e160-4d20-920f-900f6a7345cc', NULL, 0, 14, NULL, '2025-12-25 20:24:36.113', '2025-12-25 20:24:36.113'),
('57553575-661a-44c6-9afd-c5ecf78d8e9f', 'depo2@rwm.com', '$2b$10$j7Gjsrmr.fg8X4bD2rcT9uXVqEeuVjpN5ejLZcFrIYh6I67JdjG/W', 'Ali Depo', 'STAFF', 'a14f9dc2-86a1-4e8c-8e5c-4f885e2f9459', NULL, 0, 14, NULL, '2025-12-25 20:24:36.113', '2025-12-25 20:24:36.113'),
('58623fb5-b8f3-430a-8d44-33598682af88', 'kasap2@rwm.com', '$2b$10$j7Gjsrmr.fg8X4bD2rcT9uXVqEeuVjpN5ejLZcFrIYh6I67JdjG/W', 'İbrahim Kasap', 'STAFF', 'd44bbb73-a22d-43f2-a03e-46c9971982ce', NULL, 0, 14, NULL, '2025-12-25 20:24:36.113', '2025-12-25 20:24:36.113'),
('5e23c354-082a-46e9-8ac1-e7f95d87844a', 'vale1@rwm.com', '$2b$10$j7Gjsrmr.fg8X4bD2rcT9uXVqEeuVjpN5ejLZcFrIYh6I67JdjG/W', 'Can Vale', 'STAFF', '05e00969-33c2-476c-821a-59a2f62bd0fd', NULL, 0, 14, NULL, '2025-12-25 20:24:36.113', '2025-12-25 20:24:36.113'),
('5fcb008b-3321-4f1d-83cd-8abaf9edec28', 'kasiyer2@rwm.com', '$2b$10$j7Gjsrmr.fg8X4bD2rcT9uXVqEeuVjpN5ejLZcFrIYh6I67JdjG/W', 'Zeynep Kasiyer', 'STAFF', 'f38303a1-fb79-4838-a534-6ac7303baaeb', NULL, 0, 14, NULL, '2025-12-25 20:24:36.113', '2025-12-25 20:24:36.113'),
('6c6da0ee-60e3-4281-8f02-f269979dbb04', 'ahmet.yilmaz@rwm.com', '$2b$10$j7Gjsrmr.fg8X4bD2rcT9uXVqEeuVjpN5ejLZcFrIYh6I67JdjG/W', 'Ahmet Yılmaz', 'STAFF', '678dec66-8bd3-4972-9e9e-6f24667f8726', NULL, 0, 14, NULL, '2025-12-25 20:24:36.113', '2025-12-25 20:24:36.113'),
('6da9010e-bb9d-4877-871a-44b9f0292a5a', 'emre.sahin@rwm.com', '$2b$10$j7Gjsrmr.fg8X4bD2rcT9uXVqEeuVjpN5ejLZcFrIYh6I67JdjG/W', 'Emre Şahin', 'STAFF', '645c9798-05ed-44b3-857d-d0441d284ffd', NULL, 0, 14, NULL, '2025-12-25 20:24:36.114', '2025-12-25 20:24:36.114'),
('83dafd69-5bfe-4833-a2aa-2e024514dbb2', 'defne.aksoy@rwm.com', '$2b$10$j7Gjsrmr.fg8X4bD2rcT9uXVqEeuVjpN5ejLZcFrIYh6I67JdjG/W', 'Defne Aksoy', 'STAFF', 'f38303a1-fb79-4838-a534-6ac7303baaeb', NULL, 0, 14, NULL, '2025-12-25 20:24:36.114', '2025-12-25 20:24:36.114'),
('870275f4-beb6-458e-b78f-01f70d7fb560', 'camasir2@rwm.com', '$2b$10$j7Gjsrmr.fg8X4bD2rcT9uXVqEeuVjpN5ejLZcFrIYh6I67JdjG/W', 'Elif Çamaşır', 'STAFF', '8237b29f-3b61-4838-bd57-fb559e1f1bec', NULL, 0, 14, NULL, '2025-12-25 20:24:36.113', '2025-12-25 20:24:36.113'),
('91026aef-f9b5-4c13-b91c-7aaa41b7b2b5', 'kasiyer1@rwm.com', '$2b$10$j7Gjsrmr.fg8X4bD2rcT9uXVqEeuVjpN5ejLZcFrIYh6I67JdjG/W', 'Ayşe Kasiyer', 'STAFF', 'f38303a1-fb79-4838-a534-6ac7303baaeb', NULL, 0, 14, NULL, '2025-12-25 20:24:36.113', '2025-12-25 20:24:36.113'),
('9d1df1bc-943b-451f-9065-c089ce65130d', 'guvenlik1@rwm.com', '$2b$10$j7Gjsrmr.fg8X4bD2rcT9uXVqEeuVjpN5ejLZcFrIYh6I67JdjG/W', 'Mehmet Güvenlik', 'STAFF', '645c9798-05ed-44b3-857d-d0441d284ffd', NULL, 0, 14, NULL, '2025-12-25 20:24:36.113', '2025-12-25 20:24:36.113'),
('9fc69388-b2e2-49de-88e0-9cb01a33c0a6', 'camasir1@rwm.com', '$2b$10$j7Gjsrmr.fg8X4bD2rcT9uXVqEeuVjpN5ejLZcFrIYh6I67JdjG/W', 'Zeynep Çamaşır', 'STAFF', '8237b29f-3b61-4838-bd57-fb559e1f1bec', NULL, 0, 14, NULL, '2025-12-25 20:24:36.113', '2025-12-25 20:24:36.113'),
('a3cc86ec-f0d9-479d-bb27-cdd8b90c4929', 'burak.arslan@rwm.com', '$2b$10$j7Gjsrmr.fg8X4bD2rcT9uXVqEeuVjpN5ejLZcFrIYh6I67JdjG/W', 'Burak Arslan', 'STAFF', '1229a415-44b5-4d85-9627-3167067e0763', NULL, 0, 14, NULL, '2025-12-25 20:24:36.114', '2025-12-25 20:24:36.114'),
('a914703d-6618-4821-81fa-67eb4e654070', 'kerem.yilmaz@rwm.com', '$2b$10$j7Gjsrmr.fg8X4bD2rcT9uXVqEeuVjpN5ejLZcFrIYh6I67JdjG/W', 'Kerem Yılmaz', 'STAFF', '613072d9-3926-45a1-a73b-2a14f167c267', NULL, 0, 14, NULL, '2025-12-25 20:24:36.114', '2025-12-25 20:24:36.114'),
('ab14dfcb-9cbd-4226-afb8-b871ceeb79f3', 'melis.yildiz@rwm.com', '$2b$10$j7Gjsrmr.fg8X4bD2rcT9uXVqEeuVjpN5ejLZcFrIYh6I67JdjG/W', 'Melis Yıldız', 'STAFF', 'aa994345-3700-47d6-a977-30e9da07fc45', NULL, 0, 14, NULL, '2025-12-25 20:24:36.114', '2025-12-25 20:24:36.114'),
('b376bfc1-70ea-43c6-ad63-65c952a07742', 'temizlik2@rwm.com', '$2b$10$j7Gjsrmr.fg8X4bD2rcT9uXVqEeuVjpN5ejLZcFrIYh6I67JdjG/W', 'Fatma Temizlik', 'STAFF', '613072d9-3926-45a1-a73b-2a14f167c267', NULL, 0, 14, NULL, '2025-12-25 20:24:36.113', '2025-12-25 20:24:36.113'),
('bcba717b-c525-435b-be1a-a702994e5b69', 'admin@rwm.com', '$2b$10$j7Gjsrmr.fg8X4bD2rcT9uXVqEeuVjpN5ejLZcFrIYh6I67JdjG/W', 'Admin Kullanıcı', 'ADMIN', '8ccbea70-1e23-4dee-80e1-e6560ae6fb78', NULL, 0, 14, NULL, '2025-12-25 20:24:36.106', '2025-12-25 20:24:36.106'),
('c8e41052-e527-4371-8b6e-77d8c1f49d6c', 'guvenlik2@rwm.com', '$2b$10$j7Gjsrmr.fg8X4bD2rcT9uXVqEeuVjpN5ejLZcFrIYh6I67JdjG/W', 'Ali Güvenlik', 'STAFF', '645c9798-05ed-44b3-857d-d0441d284ffd', NULL, 0, 14, NULL, '2025-12-25 20:24:36.113', '2025-12-25 20:24:36.113'),
('cfc89370-6307-4d4e-add7-e7208e0e9faf', 'eray.tanrikulu@rwm.com', '$2b$10$j7Gjsrmr.fg8X4bD2rcT9uXVqEeuVjpN5ejLZcFrIYh6I67JdjG/W', 'Eray Tanrıkulu', 'STAFF', '1229a415-44b5-4d85-9627-3167067e0763', NULL, 0, 14, NULL, '2025-12-25 20:24:36.113', '2025-12-25 20:24:36.113'),
('d1066b04-e8d0-4b44-9563-fcc789ad1c06', 'sude.avci@rwm.com', '$2b$10$j7Gjsrmr.fg8X4bD2rcT9uXVqEeuVjpN5ejLZcFrIYh6I67JdjG/W', 'Sude Avcı', 'STAFF', '05e00969-33c2-476c-821a-59a2f62bd0fd', NULL, 0, 14, NULL, '2025-12-25 20:24:36.114', '2025-12-25 20:24:36.114'),
('d52bd303-9513-44b9-96a8-a2d6694aedd5', 'berk.unal@rwm.com', '$2b$10$j7Gjsrmr.fg8X4bD2rcT9uXVqEeuVjpN5ejLZcFrIYh6I67JdjG/W', 'Berk Ünal', 'STAFF', 'aa994345-3700-47d6-a977-30e9da07fc45', NULL, 0, 14, NULL, '2025-12-25 20:24:36.114', '2025-12-25 20:24:36.114'),
('db3e5396-d3c6-467c-9b02-cf212cfbbf98', 'can.ozturk@rwm.com', '$2b$10$j7Gjsrmr.fg8X4bD2rcT9uXVqEeuVjpN5ejLZcFrIYh6I67JdjG/W', 'Can Öztürk', 'STAFF', '678dec66-8bd3-4972-9e9e-6f24667f8726', NULL, 0, 14, NULL, '2025-12-25 20:24:36.114', '2025-12-25 20:24:36.114'),
('dbfb0b00-2e31-47c4-bad7-86935b1d3741', 'zeynep.aydin@rwm.com', '$2b$10$j7Gjsrmr.fg8X4bD2rcT9uXVqEeuVjpN5ejLZcFrIYh6I67JdjG/W', 'Zeynep Aydın', 'STAFF', 'a14f9dc2-86a1-4e8c-8e5c-4f885e2f9459', NULL, 0, 14, NULL, '2025-12-25 20:24:36.114', '2025-12-25 20:24:36.114'),
('ed4b0d69-5bcd-4f96-8434-7331bf465001', 'muhasebe@rwm.com', '$2b$10$j7Gjsrmr.fg8X4bD2rcT9uXVqEeuVjpN5ejLZcFrIYh6I67JdjG/W', 'Muhasebe Kullanıcı', 'MUHASEBE', '8ccbea70-1e23-4dee-80e1-e6560ae6fb78', NULL, 0, 14, NULL, '2025-12-25 20:24:36.109', '2025-12-25 20:24:36.109'),
('ef381123-efc2-4250-9c0c-5a5e52b684ef', 'depo1@rwm.com', '$2b$10$j7Gjsrmr.fg8X4bD2rcT9uXVqEeuVjpN5ejLZcFrIYh6I67JdjG/W', 'Mehmet Depo', 'STAFF', 'a14f9dc2-86a1-4e8c-8e5c-4f885e2f9459', NULL, 0, 14, NULL, '2025-12-25 20:24:36.113', '2025-12-25 20:24:36.113'),
('ef892162-3771-4a5d-b9bb-673577a0c2c0', 'bilgin.yildiz@rwm.com', '$2b$10$j7Gjsrmr.fg8X4bD2rcT9uXVqEeuVjpN5ejLZcFrIYh6I67JdjG/W', 'Bilgin Yıldız', 'STAFF', '678dec66-8bd3-4972-9e9e-6f24667f8726', NULL, 0, 14, NULL, '2025-12-25 20:24:36.113', '2025-12-25 20:24:36.113'),
('fbcb3efc-1c1d-453b-9eb3-da4bf8e9fff2', 'dilara.kilic@rwm.com', '$2b$10$j7Gjsrmr.fg8X4bD2rcT9uXVqEeuVjpN5ejLZcFrIYh6I67JdjG/W', 'Dilara Kılıç', 'STAFF', '1229a415-44b5-4d85-9627-3167067e0763', NULL, 0, 14, NULL, '2025-12-25 20:24:36.114', '2025-12-25 20:24:36.114'),
('fc6bfa56-7022-4a05-be8f-35ee5c623c37', 'onur.erdogan@rwm.com', '$2b$10$j7Gjsrmr.fg8X4bD2rcT9uXVqEeuVjpN5ejLZcFrIYh6I67JdjG/W', 'Onur Erdoğan', 'STAFF', 'd44bbb73-a22d-43f2-a03e-46c9971982ce', NULL, 0, 14, NULL, '2025-12-25 20:24:36.114', '2025-12-25 20:24:36.114');

-- --------------------------------------------------------

--
-- Tablo için tablo yapısı `userskill`
--

DROP TABLE IF EXISTS `userskill`;
CREATE TABLE IF NOT EXISTS `userskill` (
  `id` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `userId` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `skillId` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `level` int NOT NULL DEFAULT '1',
  PRIMARY KEY (`id`),
  UNIQUE KEY `UserSkill_userId_skillId_key` (`userId`,`skillId`),
  KEY `UserSkill_userId_idx` (`userId`),
  KEY `UserSkill_skillId_fkey` (`skillId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Tablo döküm verisi `userskill`
--

INSERT INTO `userskill` (`id`, `userId`, `skillId`, `level`) VALUES
('032646c0-fdec-473c-830d-f6e2e84cab29', '6c6da0ee-60e3-4281-8f02-f269979dbb04', '59a468dc-5eb8-4eac-be9e-38274257ba68', 4),
('1d2daea0-2e07-46b5-b389-48eb42b6d9cf', 'ef892162-3771-4a5d-b9bb-673577a0c2c0', '17cc730d-4a77-4a2d-890d-1a3ed5c5904b', 4),
('6ace3515-d0f8-425b-bb27-c3727c432545', '419d8a22-d662-48d9-9caa-1cc8fea06484', '4891e9a1-d8a5-4ed7-b677-865a65ec0ca1', 5),
('a0358658-16b6-4276-bed3-b9b61aa67eef', '6c6da0ee-60e3-4281-8f02-f269979dbb04', '17cc730d-4a77-4a2d-890d-1a3ed5c5904b', 5),
('d5d926b4-12a1-4d54-92e7-4568a8b5fd2a', '419d8a22-d662-48d9-9caa-1cc8fea06484', 'adb68347-55e5-440e-b838-4b8403832f8f', 5),
('eadbf987-8ac2-450b-b1a3-3a23f577146a', '28f1d6dd-7f3d-4565-b51a-b673f96c0cab', '7060f552-d31e-44eb-a010-339d4b7f93c7', 4),
('f2eec761-4863-4078-9993-13f9c3262e99', 'cfc89370-6307-4d4e-add7-e7208e0e9faf', '7060f552-d31e-44eb-a010-339d4b7f93c7', 4);

-- --------------------------------------------------------

--
-- Tablo için tablo yapısı `_prisma_migrations`
--

DROP TABLE IF EXISTS `_prisma_migrations`;
CREATE TABLE IF NOT EXISTS `_prisma_migrations` (
  `id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `checksum` varchar(64) COLLATE utf8mb4_unicode_ci NOT NULL,
  `finished_at` datetime(3) DEFAULT NULL,
  `migration_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `logs` text COLLATE utf8mb4_unicode_ci,
  `rolled_back_at` datetime(3) DEFAULT NULL,
  `started_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `applied_steps_count` int UNSIGNED NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Tablo döküm verisi `_prisma_migrations`
--

INSERT INTO `_prisma_migrations` (`id`, `checksum`, `finished_at`, `migration_name`, `logs`, `rolled_back_at`, `started_at`, `applied_steps_count`) VALUES
('2210dede-a35e-4e9a-a64b-11150760aa1c', '2e8d0723c2519d7df02af0a1a5ed754323f362afcee3f2a7e3f9356957bedb98', '2025-12-25 20:24:19.710', '20251225202408_init_mysql', NULL, NULL, '2025-12-25 20:24:18.699', 1);

--
-- Dökümü yapılmış tablolar için kısıtlamalar
--

--
-- Tablo kısıtlamaları `leaverequest`
--
ALTER TABLE `leaverequest`
  ADD CONSTRAINT `LeaveRequest_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Tablo kısıtlamaları `notification`
--
ALTER TABLE `notification`
  ADD CONSTRAINT `Notification_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Tablo kısıtlamaları `performancesnapshot`
--
ALTER TABLE `performancesnapshot`
  ADD CONSTRAINT `PerformanceSnapshot_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Tablo kısıtlamaları `shift`
--
ALTER TABLE `shift`
  ADD CONSTRAINT `Shift_departmentId_fkey` FOREIGN KEY (`departmentId`) REFERENCES `department` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

--
-- Tablo kısıtlamaları `shiftassignment`
--
ALTER TABLE `shiftassignment`
  ADD CONSTRAINT `ShiftAssignment_shiftId_fkey` FOREIGN KEY (`shiftId`) REFERENCES `shift` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `ShiftAssignment_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Tablo kısıtlamaları `swaprequest`
--
ALTER TABLE `swaprequest`
  ADD CONSTRAINT `SwapRequest_offeredShiftId_fkey` FOREIGN KEY (`offeredShiftId`) REFERENCES `shift` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `SwapRequest_requesterId_fkey` FOREIGN KEY (`requesterId`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `SwapRequest_targetShiftId_fkey` FOREIGN KEY (`targetShiftId`) REFERENCES `shift` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `SwapRequest_targetUserId_fkey` FOREIGN KEY (`targetUserId`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Tablo kısıtlamaları `user`
--
ALTER TABLE `user`
  ADD CONSTRAINT `User_departmentId_fkey` FOREIGN KEY (`departmentId`) REFERENCES `department` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Tablo kısıtlamaları `userskill`
--
ALTER TABLE `userskill`
  ADD CONSTRAINT `UserSkill_skillId_fkey` FOREIGN KEY (`skillId`) REFERENCES `skill` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `UserSkill_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
