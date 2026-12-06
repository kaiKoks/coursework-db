import { db, client } from '@/db';

export interface TabelListItem {
  pkTabel: number;
  nomerTabel: number;
  dataFormirovania: string;
  dataUtverzdenia: string;
  podrazdelenie: string;
  podrazdelenieId: number;
  status: string;
  statusId: number;
  monthAndYear: string;
  periodId: number;
  dateStart: string;
  dateEnd: string;
  sotrudnikCount: number;
}

export interface TabelHeader {
  nomer_tabel: number;
  podrazdelenie: string;
  rukovoditel: string;
  period: string;
  date_start: string;
  date_end: string;
  status_tabel: string;
}

export interface TabelRow {
  tabel_nomer: number;
  fio: string;
  kod_vida_oplati: number;
  worked_days: number;
  worked_hours: number;
  [day: `d${number}`]: string | number;
}

export async function getTabelsList(): Promise<TabelListItem[]> {
  const rows = await client<any[]>`
    SELECT 
      t."PK_tabel" as "pkTabel",
      t."nomer_tabel" as "nomerTabel",
      to_char(t."data_formirovania", 'YYYY-MM-DD') as "dataFormirovania",
      to_char(t."data_utverzdenia", 'YYYY-MM-DD') as "dataUtverzdenia",
      p."name_podrazdelenia" as "podrazdelenie",
      p."PK_podrazdelenie" as "podrazdelenieId",
      st."name_status_period" as "status",
      st."PK_status_tabel" as "statusId",
      per."month_and_year" as "monthAndYear",
      per."PK_period_tabel_uchet" as "periodId",
      to_char(per."date_start_period", 'YYYY-MM-DD') as "dateStart",
      to_char(per."date_end_period", 'YYYY-MM-DD') as "dateEnd",
      COUNT(DISTINCT ot."PK_sotrudnik")::int as "sotrudnikCount"
    FROM "tabel" t
    JOIN "podrazdelenie" p ON t."PK_podrazdelenie" = p."PK_podrazdelenie"
    JOIN "status_tabel" st ON t."PK_status_tabel" = st."PK_status_tabel"
    JOIN "period_tabel_uchet" per ON t."PK_period_tabel_uchet" = per."PK_period_tabel_uchet"
    LEFT JOIN "otmetka_tabel" ot ON t."PK_tabel" = ot."PK_tabel"
    GROUP BY t."PK_tabel", t."nomer_tabel", t."data_formirovania", t."data_utverzdenia",
             p."name_podrazdelenia", p."PK_podrazdelenie", st."name_status_period", st."PK_status_tabel",
             per."month_and_year", per."PK_period_tabel_uchet", per."date_start_period", per."date_end_period"
    ORDER BY t."PK_tabel" DESC
  `;
  return rows;
}

export async function getTabelDetails(tabelId: number) {
  const [check] = await client<{ total_cnt: number; null_cnt: number; status: string }[]>`
    SELECT
      (SELECT COUNT(*)::int FROM "otmetka_tabel" WHERE "PK_tabel" = ${tabelId}) AS "total_cnt",
      (SELECT COUNT(*)::int FROM "otmetka_tabel" WHERE "PK_tabel" = ${tabelId} AND "PK_kod_y_n" IS NULL) AS "null_cnt",
      st."name_status_period" AS "status"
    FROM "tabel" t
    JOIN "status_tabel" st ON st."PK_status_tabel" = t."PK_status_tabel"
    WHERE t."PK_tabel" = ${tabelId}
  `;

  if (check && check.status === 'Формируется' && (check.total_cnt === 0 || check.null_cnt > 0)) {
    await client`SELECT public.fill_tabel_from_documents(${tabelId}::int, true)`;
  }

  const [headerRows, matrixRows, headRows] = await Promise.all([
    client<TabelHeader[]>`SELECT * FROM get_tabel_t13_header(${tabelId})`,
    client<TabelRow[]>`SELECT * FROM get_tabel_t13(${tabelId})`,
    client<{ rukovoditel_fio: string | null }[]>`
      SELECT ruk."fio" AS "rukovoditel_fio"
      FROM "tabel" t
      JOIN "podrazdelenie" p ON p."PK_podrazdelenie" = t."PK_podrazdelenie"
      LEFT JOIN "Sotrudnik" ruk ON ruk."PK_sotrudnik" = p."PK_rukovoditel"
      WHERE t."PK_tabel" = ${tabelId}
    `,
  ]);

  const header = headerRows[0] || null;
  if (header && headRows[0]?.rukovoditel_fio) {
    header.rukovoditel = headRows[0].rukovoditel_fio;
  }

  return {
    header,
    rows: matrixRows,
  };
}
export async function getCodesList() {
  return await client<any[]>`
    SELECT 
      "PK_kod_y_n" as id,
      "code",
      "full_name_code_y_n" as name,
      "primechanie" as description
    FROM "kod_y_n"
    ORDER BY "code"
  `;
}
export async function getEmployeesList() {
  const rows = await client<any[]>`
    SELECT
      s."PK_sotrudnik" AS "id",
      s."tabel_nomer" AS "tabelNomer",
      s."fio",
      to_char(s."date_rozdenia", 'DD.MM.YYYY') AS "birthDate",
      to_char(s."date_priema_na_rabotu", 'DD.MM.YYYY') AS "hireDate",
      to_char(s."date_uvolnenia", 'DD.MM.YYYY') AS "fireDate",
      p."name_podrazdelenia" AS "podrazdelenie",
      d."full_name_dolznost" AS "dolznost",
      tn."name_rabochey_nedeli" AS "workWeekType",
      g."hours_in_work_day" AS "hoursInWorkDay",
      pp."nomer_prikaza" AS "prikazPriemaNomer",
      to_char(pp."date_prikaza", 'DD.MM.YYYY') AS "prikazPriemaDate",
      pu."nomer_prikaza" AS "prikazUvolneniaNomer",
      to_char(pu."date_prikaza", 'DD.MM.YYYY') AS "prikazUvolneniaDate"
    FROM "Sotrudnik" s
    LEFT JOIN "podrazdelenie" p ON p."PK_podrazdelenie" = s."PK_podrazdelenie"
    LEFT JOIN "dolznost" d ON d."PK_dolznost" = s."PK_dolznost"
    LEFT JOIN "grafik_raboti" g ON g."PK_grafik_raboti" = s."PK_grafik_raboti"
    LEFT JOIN "tip_rabochey_nedeli" tn ON tn."PK_tip_rabochey_nedeli" = g."PK_tip_rabochey_nedeli"
    LEFT JOIN "prikaz" pp ON pp."PK_prikaz" = s."PK_prikaz_priema"
    LEFT JOIN "prikaz" pu ON pu."PK_prikaz" = s."PK_prikaz_uvolnenia"
    ORDER BY s."tabel_nomer" ASC
  `;
  return rows;
}
export interface OperatorUser {
  id: number;
  login: string;
  role: string;
  fio?: string | null;
  department?: string | null;
}

export async function getSystemUsers(): Promise<OperatorUser[]> {
  return await client<OperatorUser[]>`
    SELECT 
      u."PK_user_system" as id,
      u."login",
      r."name_role" as role,
      s."fio",
      p."name_podrazdelenia" as department
    FROM "user_system" u
    LEFT JOIN "user_role" r ON u."PK_user_role" = r."PK_user_role"
    LEFT JOIN "Sotrudnik" s ON u."PK_sotrudnik" = s."PK_sotrudnik"
    LEFT JOIN "podrazdelenie" p ON s."PK_podrazdelenie" = p."PK_podrazdelenie"
    ORDER BY u."PK_user_system" ASC
  `;
}

export async function getDictionaries() {
  const [departments, positions, periods, schedules, payForms, users] = await Promise.all([
    client<any[]>`SELECT "PK_podrazdelenie" as id, "name_podrazdelenia" as name, "kod_podrazdelenia" as code FROM "podrazdelenie" ORDER BY id`,
    client<any[]>`SELECT "PK_dolznost" as id, "full_name_dolznost" as name, "kratkoe_name_dolznost" as short_name FROM "dolznost" ORDER BY id`,
    client<any[]>`
      SELECT 
        p."PK_period_tabel_uchet" as id, 
        p."month_and_year" as name, 
        to_char(p."date_start_period", 'YYYY-MM-DD') as "startDate",
        to_char(p."date_end_period", 'YYYY-MM-DD') as "endDate",
        sp."name_status_period" as status
      FROM "period_tabel_uchet" p
      JOIN "status_period" sp ON p."PK_status_period" = sp."PK_status_period"
      ORDER BY p."date_start_period" DESC
    `,
    client<any[]>`
      SELECT g."PK_grafik_raboti" as id, g."code_grafik" as code, g."hours_in_work_day" as hours, tn."name_rabochey_nedeli" as name
      FROM "grafik_raboti" g
      JOIN "tip_rabochey_nedeli" tn ON g."PK_tip_rabochey_nedeli" = tn."PK_tip_rabochey_nedeli"
      ORDER BY id
    `,
    client<any[]>`SELECT "PK_forma_oplati_truda" as id FROM "forma_oplati_truda" ORDER BY id`,
    client<any[]>`
      SELECT u."PK_user_system" as id, u."login", r."name_role" as role, u."PK_sotrudnik" as "sotrudnikId"
      FROM "user_system" u
      LEFT JOIN "user_role" r ON u."PK_user_role" = r."PK_user_role"
      ORDER BY id
    `,
  ]);

  return { departments, positions, periods, schedules, payForms, users };
}

export async function getAuditJournal(tabelId?: number) {
  if (tabelId) {
    return await client<any[]>`
      SELECT 
        j."PK_journal_izmeneniy_otmetok" as id,
        j."date_and_time_izmenenia" as "timestamp",
        j."old_code" as "oldCode",
        j."new_code" as "newCode",
        j."old_hours" as "oldHours",
        j."new_hours" as "newHours",
        j."prichina_izmenenia" as "reason",
        u."login" as "userLogin",
        s."fio" as "sotrudnikFio",
        s."tabel_nomer" as "tabelNomer",
        j."PK_tabel" as "tabelId",
        t."nomer_tabel" as "nomerTabel"
      FROM "journal_izmeneniy_otmetok" j
      LEFT JOIN "user_system" u ON j."PK_user_system" = u."PK_user_system"
      LEFT JOIN "Sotrudnik" s ON j."PK_sotrudnik" = s."PK_sotrudnik"
      LEFT JOIN "tabel" t ON j."PK_tabel" = t."PK_tabel"
      WHERE j."PK_tabel" = ${tabelId}
      ORDER BY j."PK_journal_izmeneniy_otmetok" DESC
    `;
  }

  return await client<any[]>`
    SELECT 
      j."PK_journal_izmeneniy_otmetok" as id,
      j."date_and_time_izmenenia" as "timestamp",
      j."old_code" as "oldCode",
      j."new_code" as "newCode",
      j."old_hours" as "oldHours",
      j."new_hours" as "newHours",
      j."prichina_izmenenia" as "reason",
      u."login" as "userLogin",
      s."fio" as "sotrudnikFio",
      s."tabel_nomer" as "tabelNomer",
      j."PK_tabel" as "tabelId",
      t."nomer_tabel" as "nomerTabel"
    FROM "journal_izmeneniy_otmetok" j
    LEFT JOIN "user_system" u ON j."PK_user_system" = u."PK_user_system"
    LEFT JOIN "Sotrudnik" s ON j."PK_sotrudnik" = s."PK_sotrudnik"
    LEFT JOIN "tabel" t ON j."PK_tabel" = t."PK_tabel"
    ORDER BY j."PK_journal_izmeneniy_otmetok" DESC
    LIMIT 100
  `;
}
// 1. Получение приказов о приёме и увольнении
export async function getPrikazy() {
  return await client<
    {
      PK_prikaz: number;
      name_prikaz: string;
      nomer_prikaza: number;
      date_prikaza: string;
    }[]
  >`
    SELECT
      "PK_prikaz",
      "name_prikaz",
      "nomer_prikaza",
      to_char("date_prikaza", 'YYYY-MM-DD') AS "date_prikaza"
    FROM "prikaz"
    ORDER BY "PK_prikaz"
  `;
}

// 2. Обновлённый список сотрудников с приказами приёма и увольнения
export async function getEmployees() {
  return await client<any[]>`
    SELECT
      s."PK_sotrudnik",
      s."tabel_nomer",
      s."fio",
      to_char(s."date_rozdenia", 'DD.MM.YYYY') AS "date_rozdenia",
      to_char(s."date_priema_na_rabotu", 'DD.MM.YYYY') AS "date_priema_na_rabotu",
      to_char(s."date_uvolnenia", 'DD.MM.YYYY') AS "date_uvolnenia",
      d."full_name_dolznost" AS "dolznost",
      d."kratkoe_name_dolznost",
      p."name_podrazdelenia" AS "podrazdelenie",
      g."code_grafik",
      g."hours_in_work_day",
      s."PK_forma_oplati_truda",
      pp."nomer_prikaza" AS "prikaz_priema_nomer",
      to_char(pp."date_prikaza", 'DD.MM.YYYY') AS "prikaz_priema_date",
      pu."nomer_prikaza" AS "prikaz_uvolnenia_nomer",
      to_char(pu."date_prikaza", 'DD.MM.YYYY') AS "prikaz_uvolnenia_date"
    FROM "Sotrudnik" s
    LEFT JOIN "dolznost" d ON d."PK_dolznost" = s."PK_dolznost"
    LEFT JOIN "podrazdelenie" p ON p."PK_podrazdelenie" = s."PK_podrazdelenie"
    LEFT JOIN "grafik_raboti" g ON g."PK_grafik_raboti" = s."PK_grafik_raboti"
    LEFT JOIN "prikaz" pp ON pp."PK_prikaz" = s."PK_prikaz_priema"
    LEFT JOIN "prikaz" pu ON pu."PK_prikaz" = s."PK_prikaz_uvolnenia"
    ORDER BY s."tabel_nomer"
  `;
}

// 3. Загрузка всех справочников БД для администратора
export async function getAllDictionaries() {
  const [
    prikazy,
    podrazdelenia,
    dolznosti,
    kategorii,
    grafiki,
    tipyNedeli,
    formyOplati,
    kodyYN,
    priznakiOplati,
    tipyDokumentov,
    statusyTabel,
    statusyPeriod,
    roli,
    sotrudniki,
    polzovateli,
    periody
  ] = await Promise.all([
    getPrikazy(),
    client<any[]>`
      SELECT
        p."PK_podrazdelenie",
        p."kod_podrazdelenia",
        p."name_podrazdelenia",
        p."FK_PK_podrazdelenie",
        parent."name_podrazdelenia" AS "parent_name",
        p."PK_rukovoditel",
        ruk."fio" AS "rukovoditel_fio",
        ruk."tabel_nomer" AS "rukovoditel_tabel_nomer",
        u."PK_user_system" AS "rukovoditel_user_id",
        u."login" AS "rukovoditel_login",
        ur."name_role" AS "rukovoditel_role"
      FROM "podrazdelenie" p
      LEFT JOIN "podrazdelenie" parent ON parent."PK_podrazdelenie" = p."FK_PK_podrazdelenie"
      LEFT JOIN "Sotrudnik" ruk ON ruk."PK_sotrudnik" = p."PK_rukovoditel"
      LEFT JOIN "user_system" u ON u."PK_sotrudnik" = ruk."PK_sotrudnik"
      LEFT JOIN "user_role" ur ON ur."PK_user_role" = u."PK_user_role"
      ORDER BY p."kod_podrazdelenia" ASC
    `,
    client<any[]>`
      SELECT d."PK_dolznost", d."full_name_dolznost", d."kratkoe_name_dolznost",
             d."PK_kategoria_personala",
             kp."name_kategoria_personala"
      FROM "dolznost" d
      LEFT JOIN "kategoria_personala" kp ON kp."PK_kategoria_personala" = d."PK_kategoria_personala"
      ORDER BY d."PK_dolznost"
    `,
    client<any[]>`SELECT * FROM "kategoria_personala" ORDER BY "PK_kategoria_personala"`,
    client<any[]>`
      SELECT g."PK_grafik_raboti", g."code_grafik", g."hours_in_work_day",
             g."PK_tip_rabochey_nedeli",
             tn."name_rabochey_nedeli"
      FROM "grafik_raboti" g
      LEFT JOIN "tip_rabochey_nedeli" tn ON tn."PK_tip_rabochey_nedeli" = g."PK_tip_rabochey_nedeli"
      ORDER BY g."code_grafik"
    `,
    client<any[]>`SELECT * FROM "tip_rabochey_nedeli" ORDER BY "PK_tip_rabochey_nedeli"`,
    client<any[]>`SELECT * FROM "forma_oplati_truda" ORDER BY "PK_forma_oplati_truda"`,
    client<any[]>`
      SELECT k."PK_kod_y_n", k."code", k."full_name_code_y_n", k."primechanie",
             k."PK_priznak_oplachivaemosti",
             po."name_priznak_oplachivaemosti"
      FROM "kod_y_n" k
      LEFT JOIN "priznak_oplachivaemosti" po ON po."PK_priznak_oplachivaemosti" = k."PK_priznak_oplachivaemosti"
      ORDER BY k."PK_kod_y_n"
    `,
    client<any[]>`SELECT * FROM "priznak_oplachivaemosti" ORDER BY "PK_priznak_oplachivaemosti"`,
    client<any[]>`
      SELECT dt."PK_document_tip", dt."name_tip_document", dt."PK_kod_y_n",
             k."code" AS "tabel_code", k."full_name_code_y_n" AS "tabel_code_name"
      FROM "document_tip" dt
      LEFT JOIN "kod_y_n" k ON k."PK_kod_y_n" = dt."PK_kod_y_n"
      ORDER BY dt."PK_document_tip"
    `,
    client<any[]>`SELECT * FROM "status_tabel" ORDER BY "PK_status_tabel"`,
    client<any[]>`SELECT * FROM "status_period" ORDER BY "PK_status_period"`,
    client<any[]>`SELECT * FROM "user_role" ORDER BY "PK_user_role"`,
    client<any[]>`
      SELECT
        s."PK_sotrudnik",
        s."tabel_nomer",
        s."fio",
        s."PK_podrazdelenie",
        p."name_podrazdelenia",
        u."PK_user_system",
        u."login",
        ur."name_role" AS "role_name"
      FROM "Sotrudnik" s
      LEFT JOIN "podrazdelenie" p ON p."PK_podrazdelenie" = s."PK_podrazdelenie"
      LEFT JOIN "user_system" u ON u."PK_sotrudnik" = s."PK_sotrudnik"
      LEFT JOIN "user_role" ur ON ur."PK_user_role" = u."PK_user_role"
      WHERE s."date_uvolnenia" IS NULL
      ORDER BY s."fio" ASC
    `,
    client<any[]>`
      SELECT
        u."PK_user_system",
        u."login",
        u."PK_user_role",
        ur."name_role",
        u."PK_sotrudnik",
        s."fio",
        s."tabel_nomer"
      FROM "user_system" u
      LEFT JOIN "user_role" ur ON ur."PK_user_role" = u."PK_user_role"
      LEFT JOIN "Sotrudnik" s ON s."PK_sotrudnik" = u."PK_sotrudnik"
      ORDER BY u."PK_user_system" ASC
    `,
    client<any[]>`
      SELECT
        pu."PK_period_tabel_uchet",
        pu."month_and_year",
        to_char(pu."date_start_period", 'DD.MM.YYYY') AS "date_start_formatted",
        to_char(pu."date_end_period", 'DD.MM.YYYY') AS "date_end_formatted",
        pu."PK_status_period",
        sp."name_status_period"
      FROM "period_tabel_uchet" pu
      LEFT JOIN "status_period" sp ON sp."PK_status_period" = pu."PK_status_period"
      ORDER BY pu."date_start_period" DESC
    `,
  ]);

  return {
    prikazy,
    podrazdelenia,
    dolznosti,
    kategorii,
    grafiki,
    tipyNedeli,
    formyOplati,
    kodyYN,
    priznakiOplati,
    tipyDokumentov,
    statusyTabel,
    statusyPeriod,
    roli,
    sotrudniki,
    polzovateli,
    periody,
  };
}

export async function getPeriodsList() {
  return await client<
    {
      PK_period_tabel_uchet: number;
      month_and_year: string;
      date_start_period: string;
      date_end_period: string;
      date_start_period_formatted: string;
      date_end_period_formatted: string;
      PK_status_period: number;
      name_status_period: string;
    }[]
  >`
    SELECT
      pu."PK_period_tabel_uchet",
      pu."month_and_year",
      to_char(pu."date_start_period", 'YYYY-MM-DD') AS "date_start_period",
      to_char(pu."date_end_period", 'YYYY-MM-DD') AS "date_end_period",
      to_char(pu."date_start_period", 'DD.MM.YYYY') AS "date_start_period_formatted",
      to_char(pu."date_end_period", 'DD.MM.YYYY') AS "date_end_period_formatted",
      pu."PK_status_period",
      sp."name_status_period"
    FROM "period_tabel_uchet" pu
    LEFT JOIN "status_period" sp ON sp."PK_status_period" = pu."PK_status_period"
    ORDER BY pu."date_start_period" DESC
  `;
}
export async function getDocumentsOsnovania() {
  return await client<any[]>`
    SELECT
      doc."PK_document_osnovanie",
      doc."nomer_document",
      to_char(doc."date_document", 'YYYY-MM-DD') AS "date_document",
      to_char(doc."date_document", 'DD.MM.YYYY') AS "date_document_formatted",
      to_char(doc."date_start_action", 'YYYY-MM-DD') AS "date_start_action",
      to_char(doc."date_start_action", 'DD.MM.YYYY') AS "date_start_action_formatted",
      to_char(doc."date_end_action", 'YYYY-MM-DD') AS "date_end_action",
      to_char(doc."date_end_action", 'DD.MM.YYYY') AS "date_end_action_formatted",
      doc."PK_document_tip",
      dt."name_tip_document",
      k."code" AS "tabel_code",
      k."full_name_code_y_n" AS "tabel_code_name",
      doc."PK_sotrudnik",
      s."tabel_nomer",
      s."fio",
      p."name_podrazdelenia"
    FROM "document_osnovanie" doc
    JOIN "document_tip" dt ON dt."PK_document_tip" = doc."PK_document_tip"
    LEFT JOIN "kod_y_n" k ON k."PK_kod_y_n" = dt."PK_kod_y_n"
    JOIN "Sotrudnik" s ON s."PK_sotrudnik" = doc."PK_sotrudnik"
    LEFT JOIN "podrazdelenie" p ON p."PK_podrazdelenie" = s."PK_podrazdelenie"
    ORDER BY doc."date_document" DESC, doc."PK_document_osnovanie" DESC
  `;
}

export async function getDocumentsFormLookups() {
  const [tips, employees] = await Promise.all([
    client<any[]>`
      SELECT dt."PK_document_tip", dt."name_tip_document", dt."PK_kod_y_n", k."code"
      FROM "document_tip" dt
      LEFT JOIN "kod_y_n" k ON k."PK_kod_y_n" = dt."PK_kod_y_n"
      ORDER BY dt."PK_document_tip"
    `,
    client<any[]>`
      SELECT
        s."PK_sotrudnik",
        s."tabel_nomer",
        s."fio",
        to_char(s."date_uvolnenia", 'YYYY-MM-DD') AS "date_uvolnenia",
        p."name_podrazdelenia"
      FROM "Sotrudnik" s
      LEFT JOIN "podrazdelenie" p ON p."PK_podrazdelenie" = s."PK_podrazdelenie"
      ORDER BY s."tabel_nomer" ASC
    `,
  ]);

  return { tips, employees };
}