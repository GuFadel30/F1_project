CREATE TABLE `RaceResult` (
  `id` INTEGER NOT NULL AUTO_INCREMENT,
  `raceId` INTEGER NOT NULL,
  `positions` JSON NOT NULL,
  `fastestDriverId` INTEGER NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL,
  UNIQUE INDEX `RaceResult_raceId_key`(`raceId`),
  INDEX `RaceResult_fastestDriverId_idx`(`fastestDriverId`),
  PRIMARY KEY (`id`),
  CONSTRAINT `RaceResult_raceId_fkey` FOREIGN KEY (`raceId`) REFERENCES `Race`(`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `RaceResult_fastestDriverId_fkey` FOREIGN KEY (`fastestDriverId`) REFERENCES `Driver`(`id`) ON DELETE SET NULL ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;