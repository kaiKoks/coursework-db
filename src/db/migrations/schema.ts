import { pgTable, serial, varchar, index, foreignKey, integer, date, primaryKey } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"



export const statusPeriod = pgTable("status_period", {
	pkStatusPeriod: serial("PK_status_period").primaryKey().notNull(),
	nameStatusPeriod: varchar("name_status_period", { length: 50 }).notNull(),
});

export const statusTabel = pgTable("status_tabel", {
	pkStatusTabel: serial("PK_status_tabel").primaryKey().notNull(),
	nameStatusPeriod: varchar("name_status_period", { length: 50 }).notNull(),
});

export const userRole = pgTable("user_role", {
	pkUserRole: serial("PK_user_role").primaryKey().notNull(),
	nameRole: varchar("name_role", { length: 50 }).notNull(),
	opisaniePolnomochiy: varchar("opisanie_polnomochiy", { length: 200 }).notNull(),
});

export const documentOsnovanie = pgTable("document_osnovanie", {
	pkDocumentOsnovanie: serial("PK_document_osnovanie").primaryKey().notNull(),
	nomerDocument: integer("nomer_document").notNull(),
	dateDocument: date("date_document").notNull(),
	dateStartAction: date("date_start_action").notNull(),
	dateEndAction: date("date_end_action").notNull(),
	pkDocumentTip: integer("PK_document_tip"),
	pkSotrudnik: integer("PK_sotrudnik"),
}, (table) => [
	index("IX_Relationship14").using("btree", table.pkDocumentTip.asc().nullsLast().op("int4_ops")),
	index("IX_Relationship18").using("btree", table.pkSotrudnik.asc().nullsLast().op("int4_ops")),
	foreignKey({
			columns: [table.pkDocumentTip],
			foreignColumns: [documentTip.pkDocumentTip],
			name: "Relationship14"
		}).onUpdate("restrict").onDelete("restrict"),
	foreignKey({
			columns: [table.pkSotrudnik],
			foreignColumns: [sotrudnik.pkSotrudnik],
			name: "Relationship18"
		}).onUpdate("restrict").onDelete("restrict"),
]);

export const sotrudnik = pgTable("Sotrudnik", {
	pkSotrudnik: serial("PK_sotrudnik").primaryKey().notNull(),
	tabelNomer: integer("tabel_nomer").notNull(),
	fio: varchar({ length: 80 }).notNull(),
	dateRozdenia: date("date_rozdenia").notNull(),
	datePriemaNaRabotu: date("date_priema_na_rabotu").notNull(),
	dateUvolnenia: date("date_uvolnenia"),
	pkFormaOplatiTruda: integer("PK_forma_oplati_truda"),
	pkDolznost: integer("PK_dolznost"),
	pkGrafikRaboti: integer("PK_grafik_raboti"),
	pkPodrazdelenie: integer("PK_podrazdelenie"),
}, (table) => [
	index("IX_Relationship1").using("btree", table.pkFormaOplatiTruda.asc().nullsLast().op("int4_ops")),
	index("IX_Relationship2").using("btree", table.pkDolznost.asc().nullsLast().op("int4_ops")),
	index("IX_Relationship5").using("btree", table.pkGrafikRaboti.asc().nullsLast().op("int4_ops")),
	index("IX_Relationship6").using("btree", table.pkPodrazdelenie.asc().nullsLast().op("int4_ops")),
	foreignKey({
			columns: [table.pkFormaOplatiTruda],
			foreignColumns: [formaOplatiTruda.pkFormaOplatiTruda],
			name: "Relationship1"
		}).onUpdate("restrict").onDelete("restrict"),
	foreignKey({
			columns: [table.pkDolznost],
			foreignColumns: [dolznost.pkDolznost],
			name: "Relationship2"
		}).onUpdate("restrict").onDelete("restrict"),
	foreignKey({
			columns: [table.pkGrafikRaboti],
			foreignColumns: [grafikRaboti.pkGrafikRaboti],
			name: "Relationship5"
		}).onUpdate("restrict").onDelete("restrict"),
	foreignKey({
			columns: [table.pkPodrazdelenie],
			foreignColumns: [podrazdelenie.pkPodrazdelenie],
			name: "Relationship6"
		}).onUpdate("restrict").onDelete("restrict"),
]);

export const tabel = pgTable("tabel", {
	pkTabel: serial("PK_tabel").primaryKey().notNull(),
	nomerTabel: integer("nomer_tabel").notNull(),
	dataUtverzdenia: date("data_utverzdenia").notNull(),
	dataFormirovania: date("data_formirovania").notNull(),
	pkPodrazdelenie: integer("PK_podrazdelenie"),
	pkStatusTabel: integer("PK_status_tabel"),
	pkPeriodTabelUchet: integer("PK_period_tabel_uchet"),
}, (table) => [
	index("IX_Relationship15").using("btree", table.pkStatusTabel.asc().nullsLast().op("int4_ops")),
	index("IX_Relationship16").using("btree", table.pkPeriodTabelUchet.asc().nullsLast().op("int4_ops")),
	index("IX_Relationship7").using("btree", table.pkPodrazdelenie.asc().nullsLast().op("int4_ops")),
	foreignKey({
			columns: [table.pkStatusTabel],
			foreignColumns: [statusTabel.pkStatusTabel],
			name: "Relationship15"
		}).onUpdate("restrict").onDelete("restrict"),
	foreignKey({
			columns: [table.pkPeriodTabelUchet],
			foreignColumns: [periodTabelUchet.pkPeriodTabelUchet],
			name: "Relationship16"
		}).onUpdate("restrict").onDelete("restrict"),
	foreignKey({
			columns: [table.pkPodrazdelenie],
			foreignColumns: [podrazdelenie.pkPodrazdelenie],
			name: "Relationship7"
		}).onUpdate("restrict").onDelete("restrict"),
]);

export const periodTabelUchet = pgTable("period_tabel_uchet", {
	pkPeriodTabelUchet: serial("PK_period_tabel_uchet").primaryKey().notNull(),
	monthAndYear: varchar("month_and_year", { length: 50 }).notNull(),
	dateStartPeriod: date("date_start_period").notNull(),
	dateEndPeriod: date("date_end_period").notNull(),
	pkStatusPeriod: integer("PK_status_period"),
}, (table) => [
	index("IX_Relationship17").using("btree", table.pkStatusPeriod.asc().nullsLast().op("int4_ops")),
	foreignKey({
			columns: [table.pkStatusPeriod],
			foreignColumns: [statusPeriod.pkStatusPeriod],
			name: "Relationship17"
		}).onUpdate("restrict").onDelete("restrict"),
]);

export const podrazdelenie = pgTable("podrazdelenie", {
	pkPodrazdelenie: serial("PK_podrazdelenie").primaryKey().notNull(),
	kodPodrazdelenia: integer("kod_podrazdelenia").notNull(),
	namePodrazdelenia: varchar("name_podrazdelenia", { length: 100 }).notNull(),
	fkPkPodrazdelenie: integer("FK_PK_podrazdelenie"),
}, (table) => [
	index("IX_Relationship20").using("btree", table.fkPkPodrazdelenie.asc().nullsLast().op("int4_ops")),
	foreignKey({
			columns: [table.fkPkPodrazdelenie],
			foreignColumns: [table.pkPodrazdelenie],
			name: "Relationship20"
		}).onUpdate("restrict").onDelete("restrict"),
]);

export const userSystem = pgTable("user_system", {
	pkUserSystem: serial("PK_user_system").primaryKey().notNull(),
	login: varchar({ length: 30 }).notNull(),
	password: varchar({ length: 50 }).notNull(),
	pkUserRole: integer("PK_user_role"),
	pkSotrudnik: integer("PK_sotrudnik"),
}, (table) => [
	index("IX_Relationship13").using("btree", table.pkUserRole.asc().nullsLast().op("int4_ops")),
	index("IX_Relationship19").using("btree", table.pkSotrudnik.asc().nullsLast().op("int4_ops")),
	foreignKey({
			columns: [table.pkUserRole],
			foreignColumns: [userRole.pkUserRole],
			name: "Relationship13"
		}).onUpdate("restrict").onDelete("restrict"),
	foreignKey({
			columns: [table.pkSotrudnik],
			foreignColumns: [sotrudnik.pkSotrudnik],
			name: "Relationship19"
		}).onUpdate("restrict").onDelete("restrict"),
]);

export const formaOplatiTruda = pgTable("forma_oplati_truda", {
	pkFormaOplatiTruda: serial("PK_forma_oplati_truda").primaryKey().notNull(),
});

export const priznakOplachivaemosti = pgTable("priznak_oplachivaemosti", {
	pkPriznakOplachivaemosti: serial("PK_priznak_oplachivaemosti").primaryKey().notNull(),
	namePriznakOplachivaemosti: varchar("name_priznak_oplachivaemosti", { length: 50 }).notNull(),
});

export const documentTip = pgTable("document_tip", {
	pkDocumentTip: serial("PK_document_tip").primaryKey().notNull(),
	nameTipDocument: varchar("name_tip_document", { length: 100 }).notNull(),
});

export const dolznost = pgTable("dolznost", {
	pkDolznost: serial("PK_dolznost").primaryKey().notNull(),
	fullNameDolznost: varchar("full_name_dolznost", { length: 100 }).notNull(),
	kratkoeNameDolznost: varchar("kratkoe_name_dolznost", { length: 40 }).notNull(),
	pkKategoriaPersonala: integer("PK_kategoria_personala"),
}, (table) => [
	index("IX_Relationship3").using("btree", table.pkKategoriaPersonala.asc().nullsLast().op("int4_ops")),
	foreignKey({
			columns: [table.pkKategoriaPersonala],
			foreignColumns: [kategoriaPersonala.pkKategoriaPersonala],
			name: "Relationship3"
		}).onUpdate("restrict").onDelete("restrict"),
]);

export const kategoriaPersonala = pgTable("kategoria_personala", {
	pkKategoriaPersonala: serial("PK_kategoria_personala").primaryKey().notNull(),
	nameKategoriaPersonala: varchar("name_kategoria_personala", { length: 50 }).notNull(),
});

export const tipRabocheyNedeli = pgTable("tip_rabochey_nedeli", {
	pkTipRabocheyNedeli: serial("PK_tip_rabochey_nedeli").primaryKey().notNull(),
	nameRabocheyNedeli: varchar("name_rabochey_nedeli", { length: 50 }).notNull(),
});

export const kodYN = pgTable("kod_y_n", {
	pkKodYN: serial("PK_kod_y_n").primaryKey().notNull(),
	code: varchar({ length: 10 }).notNull(),
	fullNameCodeYN: varchar("full_name_code_y_n", { length: 50 }).notNull(),
	primechanie: varchar({ length: 100 }).notNull(),
	pkPriznakOplachivaemosti: integer("PK_priznak_oplachivaemosti"),
}, (table) => [
	index("IX_Relationship10").using("btree", table.pkPriznakOplachivaemosti.asc().nullsLast().op("int4_ops")),
	foreignKey({
			columns: [table.pkPriznakOplachivaemosti],
			foreignColumns: [priznakOplachivaemosti.pkPriznakOplachivaemosti],
			name: "Relationship10"
		}).onUpdate("restrict").onDelete("restrict"),
]);

export const grafikRaboti = pgTable("grafik_raboti", {
	pkGrafikRaboti: serial("PK_grafik_raboti").primaryKey().notNull(),
	codeGrafik: integer("code_grafik").notNull(),
	hoursInWorkDay: integer("hours_in_work_day").notNull(),
	pkTipRabocheyNedeli: integer("PK_tip_rabochey_nedeli"),
}, (table) => [
	index("IX_Relationship4").using("btree", table.pkTipRabocheyNedeli.asc().nullsLast().op("int4_ops")),
	foreignKey({
			columns: [table.pkTipRabocheyNedeli],
			foreignColumns: [tipRabocheyNedeli.pkTipRabocheyNedeli],
			name: "Relationship4"
		}).onUpdate("restrict").onDelete("restrict"),
]);

export const otmetkaTabel = pgTable("otmetka_tabel", {
	pkOtmetkaTabel: serial("PK_otmetka_tabel").notNull(),
	dateOtmetkaTabel: date("date_otmetka_tabel").notNull(),
	workHours: integer("work_hours").notNull(),
	pkSotrudnik: integer("PK_sotrudnik").notNull(),
	pkTabel: integer("PK_tabel").notNull(),
	pkKodYN: integer("PK_kod_y_n"),
}, (table) => [
	index("IX_Relationship21").using("btree", table.pkKodYN.asc().nullsLast().op("int4_ops")),
	foreignKey({
			columns: [table.pkKodYN],
			foreignColumns: [kodYN.pkKodYN],
			name: "Relationship21"
		}).onUpdate("restrict").onDelete("restrict"),
	foreignKey({
			columns: [table.pkSotrudnik],
			foreignColumns: [sotrudnik.pkSotrudnik],
			name: "Relationship8"
		}).onUpdate("restrict").onDelete("cascade"),
	foreignKey({
			columns: [table.pkTabel],
			foreignColumns: [tabel.pkTabel],
			name: "Relationship9"
		}).onUpdate("restrict").onDelete("cascade"),
	primaryKey({ columns: [table.pkTabel, table.pkSotrudnik, table.pkOtmetkaTabel], name: "PK_otmetka_tabel"}),
]);

export const journalIzmeneniyOtmetok = pgTable("journal_izmeneniy_otmetok", {
	pkJournalIzmeneniyOtmetok: serial("PK_journal_izmeneniy_otmetok").notNull(),
	dateAndTimeIzmenenia: varchar("date_and_time_izmenenia", { length: 50 }).notNull(),
	oldCode: varchar("old_code", { length: 10 }).notNull(),
	newCode: varchar("new_code", { length: 10 }).notNull(),
	oldHours: integer("old_hours").notNull(),
	newHours: integer("new_hours").notNull(),
	prichinaIzmenenia: varchar("prichina_izmenenia", { length: 100 }).notNull(),
	pkOtmetkaTabel: integer("PK_otmetka_tabel").notNull(),
	pkUserSystem: integer("PK_user_system"),
	pkSotrudnik: integer("PK_sotrudnik").notNull(),
	pkTabel: integer("PK_tabel").notNull(),
}, (table) => [
	index("IX_Relationship12").using("btree", table.pkUserSystem.asc().nullsLast().op("int4_ops")),
	foreignKey({
			columns: [table.pkOtmetkaTabel, table.pkSotrudnik, table.pkTabel],
			foreignColumns: [otmetkaTabel.pkOtmetkaTabel, otmetkaTabel.pkSotrudnik, otmetkaTabel.pkTabel],
			name: "Relationship11"
		}).onUpdate("restrict").onDelete("cascade"),
	foreignKey({
			columns: [table.pkUserSystem],
			foreignColumns: [userSystem.pkUserSystem],
			name: "Relationship12"
		}).onUpdate("restrict").onDelete("restrict"),
	primaryKey({ columns: [table.pkTabel, table.pkSotrudnik, table.pkOtmetkaTabel, table.pkJournalIzmeneniyOtmetok], name: "PK_journal_izmeneniy_otmetok"}),
]);
