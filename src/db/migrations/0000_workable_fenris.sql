-- Current sql file was generated after introspecting the database
-- If you want to run this migration please uncomment this code before executing migrations
/*
CREATE TABLE "status_period" (
	"PK_status_period" serial PRIMARY KEY NOT NULL,
	"name_status_period" varchar(50) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "status_tabel" (
	"PK_status_tabel" serial PRIMARY KEY NOT NULL,
	"name_status_period" varchar(50) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "user_role" (
	"PK_user_role" serial PRIMARY KEY NOT NULL,
	"name_role" varchar(50) NOT NULL,
	"opisanie_polnomochiy" varchar(200) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "document_osnovanie" (
	"PK_document_osnovanie" serial PRIMARY KEY NOT NULL,
	"nomer_document" integer NOT NULL,
	"date_document" date NOT NULL,
	"date_start_action" date NOT NULL,
	"date_end_action" date NOT NULL,
	"PK_document_tip" integer,
	"PK_sotrudnik" integer
);
--> statement-breakpoint
CREATE TABLE "Sotrudnik" (
	"PK_sotrudnik" serial PRIMARY KEY NOT NULL,
	"tabel_nomer" integer NOT NULL,
	"fio" varchar(80) NOT NULL,
	"date_rozdenia" date NOT NULL,
	"date_priema_na_rabotu" date NOT NULL,
	"date_uvolnenia" date,
	"PK_forma_oplati_truda" integer,
	"PK_dolznost" integer,
	"PK_grafik_raboti" integer,
	"PK_podrazdelenie" integer
);
--> statement-breakpoint
CREATE TABLE "tabel" (
	"PK_tabel" serial PRIMARY KEY NOT NULL,
	"nomer_tabel" integer NOT NULL,
	"data_utverzdenia" date NOT NULL,
	"data_formirovania" date NOT NULL,
	"PK_podrazdelenie" integer,
	"PK_status_tabel" integer,
	"PK_period_tabel_uchet" integer
);
--> statement-breakpoint
CREATE TABLE "period_tabel_uchet" (
	"PK_period_tabel_uchet" serial PRIMARY KEY NOT NULL,
	"month_and_year" varchar(50) NOT NULL,
	"date_start_period" date NOT NULL,
	"date_end_period" date NOT NULL,
	"PK_status_period" integer
);
--> statement-breakpoint
CREATE TABLE "podrazdelenie" (
	"PK_podrazdelenie" serial PRIMARY KEY NOT NULL,
	"kod_podrazdelenia" integer NOT NULL,
	"name_podrazdelenia" varchar(100) NOT NULL,
	"FK_PK_podrazdelenie" integer
);
--> statement-breakpoint
CREATE TABLE "user_system" (
	"PK_user_system" serial PRIMARY KEY NOT NULL,
	"login" varchar(30) NOT NULL,
	"password" varchar(50) NOT NULL,
	"PK_user_role" integer,
	"PK_sotrudnik" integer
);
--> statement-breakpoint
CREATE TABLE "forma_oplati_truda" (
	"PK_forma_oplati_truda" serial PRIMARY KEY NOT NULL
);
--> statement-breakpoint
CREATE TABLE "priznak_oplachivaemosti" (
	"PK_priznak_oplachivaemosti" serial PRIMARY KEY NOT NULL,
	"name_priznak_oplachivaemosti" varchar(50) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "document_tip" (
	"PK_document_tip" serial PRIMARY KEY NOT NULL,
	"name_tip_document" varchar(100) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "dolznost" (
	"PK_dolznost" serial PRIMARY KEY NOT NULL,
	"full_name_dolznost" varchar(100) NOT NULL,
	"kratkoe_name_dolznost" varchar(40) NOT NULL,
	"PK_kategoria_personala" integer
);
--> statement-breakpoint
CREATE TABLE "kategoria_personala" (
	"PK_kategoria_personala" serial PRIMARY KEY NOT NULL,
	"name_kategoria_personala" varchar(50) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "tip_rabochey_nedeli" (
	"PK_tip_rabochey_nedeli" serial PRIMARY KEY NOT NULL,
	"name_rabochey_nedeli" varchar(50) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "kod_y_n" (
	"PK_kod_y_n" serial PRIMARY KEY NOT NULL,
	"code" varchar(10) NOT NULL,
	"full_name_code_y_n" varchar(50) NOT NULL,
	"primechanie" varchar(100) NOT NULL,
	"PK_priznak_oplachivaemosti" integer
);
--> statement-breakpoint
CREATE TABLE "grafik_raboti" (
	"PK_grafik_raboti" serial PRIMARY KEY NOT NULL,
	"code_grafik" integer NOT NULL,
	"hours_in_work_day" integer NOT NULL,
	"PK_tip_rabochey_nedeli" integer
);
--> statement-breakpoint
CREATE TABLE "otmetka_tabel" (
	"PK_otmetka_tabel" serial NOT NULL,
	"date_otmetka_tabel" date NOT NULL,
	"work_hours" integer NOT NULL,
	"PK_sotrudnik" integer NOT NULL,
	"PK_tabel" integer NOT NULL,
	"PK_kod_y_n" integer,
	CONSTRAINT "PK_otmetka_tabel" PRIMARY KEY("PK_tabel","PK_sotrudnik","PK_otmetka_tabel")
);
--> statement-breakpoint
CREATE TABLE "journal_izmeneniy_otmetok" (
	"PK_journal_izmeneniy_otmetok" serial NOT NULL,
	"date_and_time_izmenenia" varchar(50) NOT NULL,
	"old_code" varchar(10) NOT NULL,
	"new_code" varchar(10) NOT NULL,
	"old_hours" integer NOT NULL,
	"new_hours" integer NOT NULL,
	"prichina_izmenenia" varchar(100) NOT NULL,
	"PK_otmetka_tabel" integer NOT NULL,
	"PK_user_system" integer,
	"PK_sotrudnik" integer NOT NULL,
	"PK_tabel" integer NOT NULL,
	CONSTRAINT "PK_journal_izmeneniy_otmetok" PRIMARY KEY("PK_tabel","PK_sotrudnik","PK_otmetka_tabel","PK_journal_izmeneniy_otmetok")
);
--> statement-breakpoint
ALTER TABLE "document_osnovanie" ADD CONSTRAINT "Relationship14" FOREIGN KEY ("PK_document_tip") REFERENCES "public"."document_tip"("PK_document_tip") ON DELETE restrict ON UPDATE restrict;--> statement-breakpoint
ALTER TABLE "document_osnovanie" ADD CONSTRAINT "Relationship18" FOREIGN KEY ("PK_sotrudnik") REFERENCES "public"."Sotrudnik"("PK_sotrudnik") ON DELETE restrict ON UPDATE restrict;--> statement-breakpoint
ALTER TABLE "Sotrudnik" ADD CONSTRAINT "Relationship1" FOREIGN KEY ("PK_forma_oplati_truda") REFERENCES "public"."forma_oplati_truda"("PK_forma_oplati_truda") ON DELETE restrict ON UPDATE restrict;--> statement-breakpoint
ALTER TABLE "Sotrudnik" ADD CONSTRAINT "Relationship2" FOREIGN KEY ("PK_dolznost") REFERENCES "public"."dolznost"("PK_dolznost") ON DELETE restrict ON UPDATE restrict;--> statement-breakpoint
ALTER TABLE "Sotrudnik" ADD CONSTRAINT "Relationship5" FOREIGN KEY ("PK_grafik_raboti") REFERENCES "public"."grafik_raboti"("PK_grafik_raboti") ON DELETE restrict ON UPDATE restrict;--> statement-breakpoint
ALTER TABLE "Sotrudnik" ADD CONSTRAINT "Relationship6" FOREIGN KEY ("PK_podrazdelenie") REFERENCES "public"."podrazdelenie"("PK_podrazdelenie") ON DELETE restrict ON UPDATE restrict;--> statement-breakpoint
ALTER TABLE "tabel" ADD CONSTRAINT "Relationship15" FOREIGN KEY ("PK_status_tabel") REFERENCES "public"."status_tabel"("PK_status_tabel") ON DELETE restrict ON UPDATE restrict;--> statement-breakpoint
ALTER TABLE "tabel" ADD CONSTRAINT "Relationship16" FOREIGN KEY ("PK_period_tabel_uchet") REFERENCES "public"."period_tabel_uchet"("PK_period_tabel_uchet") ON DELETE restrict ON UPDATE restrict;--> statement-breakpoint
ALTER TABLE "tabel" ADD CONSTRAINT "Relationship7" FOREIGN KEY ("PK_podrazdelenie") REFERENCES "public"."podrazdelenie"("PK_podrazdelenie") ON DELETE restrict ON UPDATE restrict;--> statement-breakpoint
ALTER TABLE "period_tabel_uchet" ADD CONSTRAINT "Relationship17" FOREIGN KEY ("PK_status_period") REFERENCES "public"."status_period"("PK_status_period") ON DELETE restrict ON UPDATE restrict;--> statement-breakpoint
ALTER TABLE "podrazdelenie" ADD CONSTRAINT "Relationship20" FOREIGN KEY ("FK_PK_podrazdelenie") REFERENCES "public"."podrazdelenie"("PK_podrazdelenie") ON DELETE restrict ON UPDATE restrict;--> statement-breakpoint
ALTER TABLE "user_system" ADD CONSTRAINT "Relationship13" FOREIGN KEY ("PK_user_role") REFERENCES "public"."user_role"("PK_user_role") ON DELETE restrict ON UPDATE restrict;--> statement-breakpoint
ALTER TABLE "user_system" ADD CONSTRAINT "Relationship19" FOREIGN KEY ("PK_sotrudnik") REFERENCES "public"."Sotrudnik"("PK_sotrudnik") ON DELETE restrict ON UPDATE restrict;--> statement-breakpoint
ALTER TABLE "dolznost" ADD CONSTRAINT "Relationship3" FOREIGN KEY ("PK_kategoria_personala") REFERENCES "public"."kategoria_personala"("PK_kategoria_personala") ON DELETE restrict ON UPDATE restrict;--> statement-breakpoint
ALTER TABLE "kod_y_n" ADD CONSTRAINT "Relationship10" FOREIGN KEY ("PK_priznak_oplachivaemosti") REFERENCES "public"."priznak_oplachivaemosti"("PK_priznak_oplachivaemosti") ON DELETE restrict ON UPDATE restrict;--> statement-breakpoint
ALTER TABLE "grafik_raboti" ADD CONSTRAINT "Relationship4" FOREIGN KEY ("PK_tip_rabochey_nedeli") REFERENCES "public"."tip_rabochey_nedeli"("PK_tip_rabochey_nedeli") ON DELETE restrict ON UPDATE restrict;--> statement-breakpoint
ALTER TABLE "otmetka_tabel" ADD CONSTRAINT "Relationship21" FOREIGN KEY ("PK_kod_y_n") REFERENCES "public"."kod_y_n"("PK_kod_y_n") ON DELETE restrict ON UPDATE restrict;--> statement-breakpoint
ALTER TABLE "otmetka_tabel" ADD CONSTRAINT "Relationship8" FOREIGN KEY ("PK_sotrudnik") REFERENCES "public"."Sotrudnik"("PK_sotrudnik") ON DELETE cascade ON UPDATE restrict;--> statement-breakpoint
ALTER TABLE "otmetka_tabel" ADD CONSTRAINT "Relationship9" FOREIGN KEY ("PK_tabel") REFERENCES "public"."tabel"("PK_tabel") ON DELETE cascade ON UPDATE restrict;--> statement-breakpoint
ALTER TABLE "journal_izmeneniy_otmetok" ADD CONSTRAINT "Relationship11" FOREIGN KEY ("PK_otmetka_tabel","PK_sotrudnik","PK_tabel") REFERENCES "public"."otmetka_tabel"("PK_otmetka_tabel","PK_sotrudnik","PK_tabel") ON DELETE cascade ON UPDATE restrict;--> statement-breakpoint
ALTER TABLE "journal_izmeneniy_otmetok" ADD CONSTRAINT "Relationship12" FOREIGN KEY ("PK_user_system") REFERENCES "public"."user_system"("PK_user_system") ON DELETE restrict ON UPDATE restrict;--> statement-breakpoint
CREATE INDEX "IX_Relationship14" ON "document_osnovanie" USING btree ("PK_document_tip" int4_ops);--> statement-breakpoint
CREATE INDEX "IX_Relationship18" ON "document_osnovanie" USING btree ("PK_sotrudnik" int4_ops);--> statement-breakpoint
CREATE INDEX "IX_Relationship1" ON "Sotrudnik" USING btree ("PK_forma_oplati_truda" int4_ops);--> statement-breakpoint
CREATE INDEX "IX_Relationship2" ON "Sotrudnik" USING btree ("PK_dolznost" int4_ops);--> statement-breakpoint
CREATE INDEX "IX_Relationship5" ON "Sotrudnik" USING btree ("PK_grafik_raboti" int4_ops);--> statement-breakpoint
CREATE INDEX "IX_Relationship6" ON "Sotrudnik" USING btree ("PK_podrazdelenie" int4_ops);--> statement-breakpoint
CREATE INDEX "IX_Relationship15" ON "tabel" USING btree ("PK_status_tabel" int4_ops);--> statement-breakpoint
CREATE INDEX "IX_Relationship16" ON "tabel" USING btree ("PK_period_tabel_uchet" int4_ops);--> statement-breakpoint
CREATE INDEX "IX_Relationship7" ON "tabel" USING btree ("PK_podrazdelenie" int4_ops);--> statement-breakpoint
CREATE INDEX "IX_Relationship17" ON "period_tabel_uchet" USING btree ("PK_status_period" int4_ops);--> statement-breakpoint
CREATE INDEX "IX_Relationship20" ON "podrazdelenie" USING btree ("FK_PK_podrazdelenie" int4_ops);--> statement-breakpoint
CREATE INDEX "IX_Relationship13" ON "user_system" USING btree ("PK_user_role" int4_ops);--> statement-breakpoint
CREATE INDEX "IX_Relationship19" ON "user_system" USING btree ("PK_sotrudnik" int4_ops);--> statement-breakpoint
CREATE INDEX "IX_Relationship3" ON "dolznost" USING btree ("PK_kategoria_personala" int4_ops);--> statement-breakpoint
CREATE INDEX "IX_Relationship10" ON "kod_y_n" USING btree ("PK_priznak_oplachivaemosti" int4_ops);--> statement-breakpoint
CREATE INDEX "IX_Relationship4" ON "grafik_raboti" USING btree ("PK_tip_rabochey_nedeli" int4_ops);--> statement-breakpoint
CREATE INDEX "IX_Relationship21" ON "otmetka_tabel" USING btree ("PK_kod_y_n" int4_ops);--> statement-breakpoint
CREATE INDEX "IX_Relationship12" ON "journal_izmeneniy_otmetok" USING btree ("PK_user_system" int4_ops);
*/