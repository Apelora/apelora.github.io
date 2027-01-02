---
title: ADR 0043 — Old audit entries leave the database as files, a month at a time
section: decisions
slug: 0043-old-audit-entries-leave-the-database-as-files
order: 41
label: 
source: docs/adr/0043-old-audit-entries-leave-the-database-as-files.md
summary: The audit trail only grows. ADR 0024 decided on a retention period chosen by each installation, 400 days by default, with monthly archives. Three earlier decisions limit…
---
Status: **accepted** (2027-01-02, roadmap item B6, following [ADR 0024](0024-enterprise-roadmap-decisions.md), decision 9) · Date: 2027-01-02

## Context

The audit trail only grows. [ADR 0024](0024-enterprise-roadmap-decisions.md) decided on a retention period
chosen by each installation, 400 days by default, with monthly archives. Three earlier decisions limit how:

- The services can add audit entries and never delete one
  ([ADR 0023](0023-schema-changes-run-by-the-owner-services-run-least-privilege.md)).
- The entries are sealed in a chain, and the chain must stay checkable
  ([ADR 0031](0031-the-audit-trail-is-sealed-in-a-chain.md)).
- The previous release must run on the new tables
  ([ADR 0025](0025-schema-changes-expand-then-contract.md)).

## Decision

1. **A command archives, as the database's owner:** `apelora-control-plane audit archive`, by hand or from
   an example timer each month. The services get no right to delete. Nothing leaves the database until an
   administrator runs the command or starts the timer.
2. **Whole seals, in whole months.** A seal leaves when all its entries were written before the month that
   the retention period reaches back to. An entry therefore stays at least as long as the setting says,
   and up to a month longer. One file holds one month.
3. **A file shows damage by itself, and its SHA-256 shows whose it is.** It holds each entry as the exact
   text that the seal's digest covers, then the seal. `audit verify-archive` checks that on any computer,
   without a database. Somebody who rewrites a file on purpose, for example without its first seals, can
   make it pass. So the audit entry `audit.archived` carries the file's SHA-256, and the log collection
   keeps a copy of that entry.
4. **The file first, then the delete.** The command writes the file under a name no other program uses,
   flushes it to the disk, and compares every seal. It gives the file its name without replacing one that
   is there, and reads it again under that name. Only then does one transaction record the archive, delete
   the entries and add the audit entry `audit.archived`. A trail that does not match its seals is not
   archived.
5. **The seals stay in the database.** They are small. The check of the chain starts after the last
   archived seal, and a seal from a copy kept elsewhere can still be compared, also an archived one.
6. **A trigger lets an entry go only when an archive is recorded for it.** An owner's mistyped `DELETE`
   is refused as before.
7. **A file depends only on its entries,** not on when it was written. After a run that was cut short, or
   a restore of an older backup, the command writes the same file again and goes on.
8. **The Console says so.** `GET /api/v1/audit` has `archivedUpTo`, and the Audit log shows it where a
   reader would otherwise conclude that nothing had happened.

## Consequences

- **Going back to a release without this** works as long as nothing was archived. After that, the older
  release reports archived entries as removed (`audit-altered`), because it knows nothing of archives.
- The files hold names and details in clear text, with mode `0600`. Encrypting them at rest is up to the
  storage, as for a database backup without a recipient.
- A backup from before an archive run still holds the archived entries, until that backup is deleted.
- Whoever has the owner's rights could delete entries and record a made-up archive. The entry
  `audit.archived` and the seals in the log collection, and the missing file, show it.
- The services may add a row to `audit_archives`, because every release asks for that right on every table
  when it starts. A made-up row removes nothing: the entries it names are still there, and the check says so.
  It does stop further archiving until the owner removes the row. An entry with a made-up time in the
  future also holds back what follows it, and the command names that entry.
- The space of deleted rows is used again by PostgreSQL. The files of the database do not shrink.

## Alternatives considered

- **Partitions by month, and dropping them.** Faster for very large tables. It needs the table rebuilt
  with another primary key, which the previous release could not run on, and a seal can span two months.
- **The worker deletes.** No timer to set up, but the services' password could then remove audit entries.
- **CSV or the export's JSON.** Easier to open. Neither holds the text the digest covers, so neither could
  be checked.
- **Writing to an object store as well.** The directory can be copied there by the tool the organisation
  uses. It remains an option, with write-once export, of ADR 0024.
