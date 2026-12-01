CREATE TABLE `Race` (
  `id` INTEGER NOT NULL AUTO_INCREMENT,
  `year` INTEGER NOT NULL,
  `round` INTEGER NOT NULL,
  `name` VARCHAR(191) NOT NULL,
  `circuit` VARCHAR(191) NOT NULL,
  `country` VARCHAR(191) NOT NULL,
  `date` DATETIME(3) NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL,
  UNIQUE INDEX `Race_year_round_key`(`year`, `round`),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `RacePrediction` (
  `id` INTEGER NOT NULL AUTO_INCREMENT,
  `userId` INTEGER NOT NULL,
  `raceId` INTEGER NOT NULL,
  `positions` JSON NOT NULL,
  `fastestDriverId` INTEGER NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL,
  UNIQUE INDEX `RacePrediction_userId_raceId_key`(`userId`, `raceId`),
  PRIMARY KEY (`id`),
  CONSTRAINT `RacePrediction_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `RacePrediction_raceId_fkey` FOREIGN KEY (`raceId`) REFERENCES `Race`(`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `RacePrediction_fastestDriverId_fkey` FOREIGN KEY (`fastestDriverId`) REFERENCES `Driver`(`id`) ON DELETE SET NULL ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `DriverStanding` (
  `id` INTEGER NOT NULL AUTO_INCREMENT,
  `year` INTEGER NOT NULL,
  `driverId` INTEGER NOT NULL,
  `points` DOUBLE NOT NULL DEFAULT 0,
  UNIQUE INDEX `DriverStanding_year_driverId_key`(`year`, `driverId`),
  PRIMARY KEY (`id`),
  CONSTRAINT `DriverStanding_driverId_fkey` FOREIGN KEY (`driverId`) REFERENCES `Driver`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `TeamStanding` (
  `id` INTEGER NOT NULL AUTO_INCREMENT,
  `year` INTEGER NOT NULL,
  `teamId` INTEGER NOT NULL,
  `points` DOUBLE NOT NULL DEFAULT 0,
  UNIQUE INDEX `TeamStanding_year_teamId_key`(`year`, `teamId`),
  PRIMARY KEY (`id`),
  CONSTRAINT `TeamStanding_teamId_fkey` FOREIGN KEY (`teamId`) REFERENCES `Team`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
