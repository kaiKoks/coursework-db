import { relations } from "drizzle-orm/relations";
import { documentTip, documentOsnovanie, sotrudnik, formaOplatiTruda, dolznost, grafikRaboti, podrazdelenie, statusTabel, tabel, periodTabelUchet, statusPeriod, userRole, userSystem, kategoriaPersonala, priznakOplachivaemosti, kodYN, tipRabocheyNedeli, otmetkaTabel, journalIzmeneniyOtmetok } from "./schema";

export const documentOsnovanieRelations = relations(documentOsnovanie, ({one}) => ({
	documentTip: one(documentTip, {
		fields: [documentOsnovanie.pkDocumentTip],
		references: [documentTip.pkDocumentTip]
	}),
	sotrudnik: one(sotrudnik, {
		fields: [documentOsnovanie.pkSotrudnik],
		references: [sotrudnik.pkSotrudnik]
	}),
}));

export const documentTipRelations = relations(documentTip, ({many}) => ({
	documentOsnovanies: many(documentOsnovanie),
}));

export const sotrudnikRelations = relations(sotrudnik, ({one, many}) => ({
	documentOsnovanies: many(documentOsnovanie),
	formaOplatiTruda: one(formaOplatiTruda, {
		fields: [sotrudnik.pkFormaOplatiTruda],
		references: [formaOplatiTruda.pkFormaOplatiTruda]
	}),
	dolznost: one(dolznost, {
		fields: [sotrudnik.pkDolznost],
		references: [dolznost.pkDolznost]
	}),
	grafikRaboti: one(grafikRaboti, {
		fields: [sotrudnik.pkGrafikRaboti],
		references: [grafikRaboti.pkGrafikRaboti]
	}),
	podrazdelenie: one(podrazdelenie, {
		fields: [sotrudnik.pkPodrazdelenie],
		references: [podrazdelenie.pkPodrazdelenie]
	}),
	userSystems: many(userSystem),
	otmetkaTabels: many(otmetkaTabel),
}));

export const formaOplatiTrudaRelations = relations(formaOplatiTruda, ({many}) => ({
	sotrudniks: many(sotrudnik),
}));

export const dolznostRelations = relations(dolznost, ({one, many}) => ({
	sotrudniks: many(sotrudnik),
	kategoriaPersonala: one(kategoriaPersonala, {
		fields: [dolznost.pkKategoriaPersonala],
		references: [kategoriaPersonala.pkKategoriaPersonala]
	}),
}));

export const grafikRabotiRelations = relations(grafikRaboti, ({one, many}) => ({
	sotrudniks: many(sotrudnik),
	tipRabocheyNedeli: one(tipRabocheyNedeli, {
		fields: [grafikRaboti.pkTipRabocheyNedeli],
		references: [tipRabocheyNedeli.pkTipRabocheyNedeli]
	}),
}));

export const podrazdelenieRelations = relations(podrazdelenie, ({one, many}) => ({
	sotrudniks: many(sotrudnik),
	tabels: many(tabel),
	podrazdelenie: one(podrazdelenie, {
		fields: [podrazdelenie.fkPkPodrazdelenie],
		references: [podrazdelenie.pkPodrazdelenie],
		relationName: "podrazdelenie_fkPkPodrazdelenie_podrazdelenie_pkPodrazdelenie"
	}),
	podrazdelenies: many(podrazdelenie, {
		relationName: "podrazdelenie_fkPkPodrazdelenie_podrazdelenie_pkPodrazdelenie"
	}),
}));

export const tabelRelations = relations(tabel, ({one, many}) => ({
	statusTabel: one(statusTabel, {
		fields: [tabel.pkStatusTabel],
		references: [statusTabel.pkStatusTabel]
	}),
	periodTabelUchet: one(periodTabelUchet, {
		fields: [tabel.pkPeriodTabelUchet],
		references: [periodTabelUchet.pkPeriodTabelUchet]
	}),
	podrazdelenie: one(podrazdelenie, {
		fields: [tabel.pkPodrazdelenie],
		references: [podrazdelenie.pkPodrazdelenie]
	}),
	otmetkaTabels: many(otmetkaTabel),
}));

export const statusTabelRelations = relations(statusTabel, ({many}) => ({
	tabels: many(tabel),
}));

export const periodTabelUchetRelations = relations(periodTabelUchet, ({one, many}) => ({
	tabels: many(tabel),
	statusPeriod: one(statusPeriod, {
		fields: [periodTabelUchet.pkStatusPeriod],
		references: [statusPeriod.pkStatusPeriod]
	}),
}));

export const statusPeriodRelations = relations(statusPeriod, ({many}) => ({
	periodTabelUchets: many(periodTabelUchet),
}));

export const userSystemRelations = relations(userSystem, ({one, many}) => ({
	userRole: one(userRole, {
		fields: [userSystem.pkUserRole],
		references: [userRole.pkUserRole]
	}),
	sotrudnik: one(sotrudnik, {
		fields: [userSystem.pkSotrudnik],
		references: [sotrudnik.pkSotrudnik]
	}),
	journalIzmeneniyOtmetoks: many(journalIzmeneniyOtmetok),
}));

export const userRoleRelations = relations(userRole, ({many}) => ({
	userSystems: many(userSystem),
}));

export const kategoriaPersonalaRelations = relations(kategoriaPersonala, ({many}) => ({
	dolznosts: many(dolznost),
}));

export const kodYNRelations = relations(kodYN, ({one, many}) => ({
	priznakOplachivaemosti: one(priznakOplachivaemosti, {
		fields: [kodYN.pkPriznakOplachivaemosti],
		references: [priznakOplachivaemosti.pkPriznakOplachivaemosti]
	}),
	otmetkaTabels: many(otmetkaTabel),
}));

export const priznakOplachivaemostiRelations = relations(priznakOplachivaemosti, ({many}) => ({
	kodYNS: many(kodYN),
}));

export const tipRabocheyNedeliRelations = relations(tipRabocheyNedeli, ({many}) => ({
	grafikRabotis: many(grafikRaboti),
}));

export const otmetkaTabelRelations = relations(otmetkaTabel, ({one, many}) => ({
	kodYN: one(kodYN, {
		fields: [otmetkaTabel.pkKodYN],
		references: [kodYN.pkKodYN]
	}),
	sotrudnik: one(sotrudnik, {
		fields: [otmetkaTabel.pkSotrudnik],
		references: [sotrudnik.pkSotrudnik]
	}),
	tabel: one(tabel, {
		fields: [otmetkaTabel.pkTabel],
		references: [tabel.pkTabel]
	}),
	journalIzmeneniyOtmetoks: many(journalIzmeneniyOtmetok),
}));

export const journalIzmeneniyOtmetokRelations = relations(journalIzmeneniyOtmetok, ({one}) => ({
	otmetkaTabel: one(otmetkaTabel, {
		fields: [journalIzmeneniyOtmetok.pkOtmetkaTabel],
		references: [otmetkaTabel.pkOtmetkaTabel]
	}),
	userSystem: one(userSystem, {
		fields: [journalIzmeneniyOtmetok.pkUserSystem],
		references: [userSystem.pkUserSystem]
	}),
}));