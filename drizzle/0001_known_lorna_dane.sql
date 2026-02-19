CREATE TABLE `earned_medals` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`medalId` varchar(100) NOT NULL,
	`earnedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `earned_medals_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `exercises` (
	`id` int AUTO_INCREMENT NOT NULL,
	`workoutId` int NOT NULL,
	`userId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`muscleGroup` varchar(100),
	`orderIndex` int DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `exercises_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `leaderboard_stats` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`totalVolume` float DEFAULT 0,
	`totalGymWorkouts` int DEFAULT 0,
	`totalSets` int DEFAULT 0,
	`totalReps` int DEFAULT 0,
	`totalDistance` float DEFAULT 0,
	`totalRunWorkouts` int DEFAULT 0,
	`bestPaceSeconds` int,
	`currentStreak` int DEFAULT 0,
	`longestStreak` int DEFAULT 0,
	`totalWorkouts` int DEFAULT 0,
	`exerciseBests` json,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `leaderboard_stats_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `measurements` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`date` timestamp NOT NULL,
	`weight` float,
	`bodyFat` float,
	`chest` float,
	`arms` float,
	`waist` float,
	`legs` float,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `measurements_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `personal_records` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`exerciseName` varchar(255) NOT NULL,
	`type` enum('weight','distance','pace') NOT NULL,
	`value` float NOT NULL,
	`unit` varchar(20),
	`date` timestamp NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `personal_records_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `sets` (
	`id` int AUTO_INCREMENT NOT NULL,
	`exerciseId` int NOT NULL,
	`userId` int NOT NULL,
	`weight` float DEFAULT 0,
	`reps` int DEFAULT 0,
	`isWarmup` boolean DEFAULT false,
	`completed` boolean DEFAULT false,
	`orderIndex` int DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `sets_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `user_profiles` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`displayName` varchar(100),
	`avatarUrl` text,
	`bio` text,
	`country` varchar(100),
	`state` varchar(100),
	`city` varchar(100),
	`heightCm` float,
	`weightUnit` varchar(10) DEFAULT 'lbs',
	`distanceUnit` varchar(10) DEFAULT 'mi',
	`onboardingCompleted` boolean DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `user_profiles_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `workout_photos` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`workoutId` int NOT NULL,
	`localId` varchar(64),
	`storageKey` varchar(500) NOT NULL,
	`url` text NOT NULL,
	`mimeType` varchar(50) DEFAULT 'image/jpeg',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `workout_photos_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `workouts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`localId` varchar(64) NOT NULL,
	`name` varchar(255) NOT NULL,
	`type` enum('gym','running') NOT NULL DEFAULT 'gym',
	`date` timestamp NOT NULL,
	`duration` int NOT NULL,
	`notes` text,
	`totalVolume` float DEFAULT 0,
	`totalSets` int DEFAULT 0,
	`totalReps` int DEFAULT 0,
	`distance` float,
	`avgPace` varchar(20),
	`calories` float,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `workouts_id` PRIMARY KEY(`id`)
);
