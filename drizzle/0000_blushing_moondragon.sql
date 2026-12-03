CREATE TYPE "public"."box_condition" AS ENUM('otimo', 'manutencao', 'molhada', 'livro_cheio');--> statement-breakpoint
CREATE TYPE "public"."box_status" AS ENUM('ativa', 'indisponivel', 'aposentada', 'incerta', 'sumida');--> statement-breakpoint
CREATE TYPE "public"."box_type" AS ENUM('tradicional', 'misterio', 'bonus', 'serie', 'carona', 'microbox');--> statement-breakpoint
CREATE TYPE "public"."hike_type" AS ENUM('na_porta', 'passeio', 'caminhada', 'trilha', 'travessia');--> statement-breakpoint
CREATE TYPE "public"."log_kind" AS ENUM('achado', 'tentativa');--> statement-breakpoint
CREATE TYPE "public"."message_visibility" AS ENUM('todos', 'dono');--> statement-breakpoint
CREATE TYPE "public"."stamp_color" AS ENUM('lacre', 'tinta', 'mata');--> statement-breakpoint
CREATE TYPE "public"."stamp_origin" AS ENUM('mao', 'sob_medida', 'comprado');--> statement-breakpoint
CREATE TYPE "public"."clue_step_kind" AS ENUM('marco', 'passos', 'rumo', 'texto');--> statement-breakpoint
CREATE TYPE "public"."clue_visibility" AS ENUM('publica', 'boca_a_boca', 'clube');--> statement-breakpoint
CREATE TABLE "boxes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"owner_id" uuid NOT NULL,
	"type" "box_type" DEFAULT 'tradicional' NOT NULL,
	"status" "box_status" DEFAULT 'ativa' NOT NULL,
	"visibility" "clue_visibility" DEFAULT 'publica' NOT NULL,
	"published_at" timestamp with time zone,
	"place_name" text NOT NULL,
	"city" text NOT NULL,
	"state" text,
	"approx_lat" double precision,
	"approx_lng" double precision,
	"hike_type" "hike_type" DEFAULT 'passeio' NOT NULL,
	"distance_km" double precision,
	"duration_min" integer,
	"difficulty" smallint DEFAULT 1 NOT NULL,
	"terrain" smallint DEFAULT 1 NOT NULL,
	"size" text,
	"stamp_color" "stamp_color" DEFAULT 'lacre' NOT NULL,
	"stamp_glyph" text DEFAULT 'bussola' NOT NULL,
	"stamp_origin" "stamp_origin" DEFAULT 'mao' NOT NULL,
	"attributes" text[] DEFAULT '{}'::text[] NOT NULL,
	"intro" text,
	"hint" text,
	"clue_updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"planted_on" date,
	"parent_box_id" uuid,
	"series_id" uuid,
	"series_index" smallint,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "boxes_difficulty_ck" CHECK ("boxes"."difficulty" between 1 and 5),
	CONSTRAINT "boxes_terrain_ck" CHECK ("boxes"."terrain" between 1 and 5),
	CONSTRAINT "boxes_distance_ck" CHECK ("boxes"."distance_km" is null or "boxes"."distance_km" between 0 and 200),
	CONSTRAINT "boxes_duration_ck" CHECK ("boxes"."duration_min" is null or "boxes"."duration_min" between 0 and 2880),
	CONSTRAINT "boxes_series_index_ck" CHECK ("boxes"."series_index" is null or "boxes"."series_index" >= 1)
);
--> statement-breakpoint
ALTER TABLE "boxes" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "clue_steps" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"box_id" uuid NOT NULL,
	"position" smallint NOT NULL,
	"kind" "clue_step_kind" DEFAULT 'texto' NOT NULL,
	"text" text NOT NULL,
	"from_landmark" text,
	"paces" integer,
	"bearing" smallint,
	CONSTRAINT "clue_steps_paces_ck" CHECK ("clue_steps"."paces" is null or "clue_steps"."paces" between 1 and 5000),
	CONSTRAINT "clue_steps_bearing_ck" CHECK ("clue_steps"."bearing" is null or "clue_steps"."bearing" between 0 and 360)
);
--> statement-breakpoint
ALTER TABLE "clue_steps" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "logs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"box_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"kind" "log_kind" NOT NULL,
	"found_on" date NOT NULL,
	"condition" "box_condition",
	"rating" smallint,
	"message" text,
	"message_visibility" "message_visibility" DEFAULT 'todos' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "logs_rating_ck" CHECK ("logs"."rating" is null or "logs"."rating" between 1 and 5)
);
--> statement-breakpoint
ALTER TABLE "logs" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "series" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"owner_id" uuid NOT NULL,
	"total" smallint NOT NULL,
	CONSTRAINT "series_total_ck" CHECK ("series"."total" between 1 and 100)
);
--> statement-breakpoint
ALTER TABLE "series" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "sessions" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" uuid NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "sessions" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"trail_name" text NOT NULL,
	"slug" text NOT NULL,
	"email" text NOT NULL,
	"password_hash" text NOT NULL,
	"city" text NOT NULL,
	"state" text,
	"lat" double precision,
	"lng" double precision,
	"club_name" text,
	"stamp_color" "stamp_color" DEFAULT 'tinta' NOT NULL,
	"stamp_glyph" text DEFAULT 'passos' NOT NULL,
	"logbook_public" boolean DEFAULT false NOT NULL,
	"accepted_terms_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "users" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "wishlist" (
	"user_id" uuid NOT NULL,
	"box_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "wishlist_user_id_box_id_pk" PRIMARY KEY("user_id","box_id")
);
--> statement-breakpoint
ALTER TABLE "wishlist" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "boxes" ADD CONSTRAINT "boxes_owner_id_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "boxes" ADD CONSTRAINT "boxes_parent_box_id_boxes_id_fk" FOREIGN KEY ("parent_box_id") REFERENCES "public"."boxes"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "boxes" ADD CONSTRAINT "boxes_series_id_series_id_fk" FOREIGN KEY ("series_id") REFERENCES "public"."series"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "clue_steps" ADD CONSTRAINT "clue_steps_box_id_boxes_id_fk" FOREIGN KEY ("box_id") REFERENCES "public"."boxes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "logs" ADD CONSTRAINT "logs_box_id_boxes_id_fk" FOREIGN KEY ("box_id") REFERENCES "public"."boxes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "logs" ADD CONSTRAINT "logs_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "series" ADD CONSTRAINT "series_owner_id_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "wishlist" ADD CONSTRAINT "wishlist_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "wishlist" ADD CONSTRAINT "wishlist_box_id_boxes_id_fk" FOREIGN KEY ("box_id") REFERENCES "public"."boxes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "boxes_slug_uq" ON "boxes" USING btree ("slug");--> statement-breakpoint
CREATE INDEX "boxes_owner_idx" ON "boxes" USING btree ("owner_id");--> statement-breakpoint
CREATE INDEX "boxes_city_idx" ON "boxes" USING btree ("city");--> statement-breakpoint
CREATE INDEX "boxes_published_idx" ON "boxes" USING btree ("published_at");--> statement-breakpoint
CREATE UNIQUE INDEX "clue_steps_box_pos_uq" ON "clue_steps" USING btree ("box_id","position");--> statement-breakpoint
CREATE INDEX "logs_box_idx" ON "logs" USING btree ("box_id");--> statement-breakpoint
CREATE INDEX "logs_user_idx" ON "logs" USING btree ("user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "logs_one_find_per_user_uq" ON "logs" USING btree ("box_id","user_id") WHERE "logs"."kind" = 'achado';--> statement-breakpoint
CREATE UNIQUE INDEX "series_slug_uq" ON "series" USING btree ("slug");--> statement-breakpoint
CREATE INDEX "sessions_user_idx" ON "sessions" USING btree ("user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "users_email_uq" ON "users" USING btree ("email");--> statement-breakpoint
CREATE UNIQUE INDEX "users_slug_uq" ON "users" USING btree ("slug");--> statement-breakpoint
CREATE UNIQUE INDEX "users_trail_name_uq" ON "users" USING btree (lower("trail_name"));