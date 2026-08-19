CREATE TABLE `admin_ownership` (
	`id` integer PRIMARY KEY NOT NULL,
	`email` text NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `admin_ownership_email_unique` ON `admin_ownership` (`email`);--> statement-breakpoint
CREATE TABLE `products` (
	`id` text PRIMARY KEY NOT NULL,
	`name_az` text NOT NULL,
	`name_en` text NOT NULL,
	`name_ru` text NOT NULL,
	`description_az` text DEFAULT '' NOT NULL,
	`description_en` text DEFAULT '' NOT NULL,
	`description_ru` text DEFAULT '' NOT NULL,
	`category` text NOT NULL,
	`price_cents` integer NOT NULL,
	`price_label` text NOT NULL,
	`accent` text DEFAULT '#9a6845' NOT NULL,
	`image_key` text,
	`image_filename` text,
	`image_content_type` text,
	`active` integer DEFAULT true NOT NULL,
	`featured` integer DEFAULT false NOT NULL,
	`stock_status` text DEFAULT 'in_stock' NOT NULL,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
