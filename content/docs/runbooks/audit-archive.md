---
title: Archive old audit entries
section: runbooks
slug: audit-archive
order: 21
label: 
source: docs/runbooks/audit-archive.md
summary: Apelora's audit trail grows with every change. This page is for the administrator of the Apelora host. After it, entries older than a period you choose move from the database to files, one file for…
---
Apelora's audit trail grows with every change. This page is for the administrator of the Apelora host. After it, entries older than a period you choose move from the database to files, one file for each month, and you can check those files at any time.

Nothing is archived until you set this up. Without it, Apelora keeps every audit entry in the database.

## Before you start

- A root shell on the Apelora host.
- Apelora `v0.1.0-alpha.38` or later, [installed as the guide says](../guides/installing-apelora.md), with the database owner's connection in `/etc/apelora/migrate.env`.
- A directory for the files, on storage that is backed up and that you keep as long as your rules ask. The files hold names and details in clear text, so use encrypted storage.
- A decision: how many days entries stay in the database. The default is 400.

> **Warning:** once entries are archived, going back to a release before `v0.1.0-alpha.38` makes that release report the trail as altered. Archive only after you have decided to keep the new release.

## Archive for the first time

1. **Create the directory.** This example uses `/srv/apelora-audit`:

   ```sh
   install -d -m 0700 -o root -g root /srv/apelora-audit
   ```

2. **Add the two settings** to `/etc/apelora/migrate.env`. Change the number of days if you decided on another:

   ```sh
   cat >>/etc/apelora/migrate.env <<'EOF'
   APELORA_AUDIT_ARCHIVE_DIR=/srv/apelora-audit
   APELORA_AUDIT_RETENTION_DAYS=400
   EOF
   ```

3. **See what would be archived.** This changes nothing:

   ```sh
   bash -c 'set -a; . /etc/apelora/migrate.env; set +a; exec /usr/local/bin/apelora-control-plane audit archive --plan'
   ```

   You should see one line for each file, with its number of entries. `Files: 0` means that no whole month is old enough yet.

4. **Back up the database** if the last backup is older than a day: [back up Apelora's own database](apelora-database-backup.md).

5. **Archive.** The command writes each file, reads it back and compares it with its seals. Only then does it delete those entries from the database:

   ```sh
   bash -c 'set -a; . /etc/apelora/migrate.env; set +a; exec /usr/local/bin/apelora-control-plane audit archive'
   ```

   You should see `Archived … entries in …` for each file, and `Files written:` with the same number as in step 3.

6. **Check the trail that is left:**

   ```sh
   bash -c 'set -a; . /etc/apelora/apelora.env; set +a; exec /usr/local/bin/apelora-control-plane audit verify'
   ```

   You should see `The audit trail matches its seals.`, and a line that names the newest archive if step 5 wrote one.

## Archive every month

1. **Install the example timer.** The files are in the release's `apelora-install-files` archive, in `infra/systemd/`. Set `SRC` to the directory where you unpacked it:

   ```sh
   SRC=/root/apelora-install-files
   install -m 0644 "$SRC"/infra/systemd/apelora-audit-archive.service "$SRC"/infra/systemd/apelora-audit-archive.timer /etc/systemd/system/
   ```

2. **Change the directory in the unit** if yours is not `/srv/apelora-audit`. It stands in `RequiresMountsFor=` and in `ReadWritePaths=`.

3. **Start the timer:**

   ```sh
   systemctl daemon-reload
   systemctl enable --now apelora-audit-archive.timer
   ```

4. **Run it once now, and read what it did:**

   ```sh
   systemctl start apelora-audit-archive.service
   journalctl -u apelora-audit-archive.service -n 20 --no-pager
   ```

   You should see `Files written: 0.` if you archived by hand just before.

The timer runs on the third of each month at 04:45 UTC, after that night's database backup.

## Read and check the files

**To check files,** on any computer that has the program, without a database:

```sh
/usr/local/bin/apelora-control-plane audit verify-archive /srv/apelora-audit/*.jsonl
```

You should see two lines for each file: the seals it holds, and its `sha256`. The command stops at a damaged file, and says when a file between two others is missing.

**To know that a file is the one Apelora wrote,** compare its `sha256`. Somebody who can change a file can also rewrite it so that the check above passes. For each file, Apelora wrote an audit entry `audit.archived`, with the file's name as the target and its `sha256` in the details:

1. Search your log collection for `audit.archived` and the file's name. Without a log collection, open **Audit log** in the Fabric Console and set **Action starts with** to `audit.archived`.
2. Compare the `sha256` there with the one printed for the file. They must be the same.

Keep the `audit.archived` entries of your log collection for as long as you keep the files. In the database, they too are archived after the retention period.

**To find an entry,** search the files. Each entry is one line: a list with the columns that the first line of the file names. This prints the time, who acted, the action and the target of every entry of one person, and needs `jq`:

```sh
jq -r 'select(type == "array" and .[4] == "ada") | [(.[1] / 1000000 | todate), .[4], .[5], .[6]] | @tsv' /srv/apelora-audit/*.jsonl
```

In the Fabric Console, **Audit log** says up to when entries are archived.

## If something goes wrong

The command stops at the first problem and deletes nothing for that month. Months it archived before stay archived.

| What you see | Why | What to do |
|---|---|---|
| `this database role may not delete audit entries` | The command ran with the services' connection, from `apelora.env`. | Load `/etc/apelora/migrate.env`, as in the steps. |
| `… do not match seal …. Nothing was deleted` | The entries in the database are not the ones that were sealed. | Treat it as [The audit trail was altered](alerts.md#the-audit-trail-was-altered). |
| `… exists with other content` | A file with that name is there, and it is not this archive. | Find out where it comes from, move it away, and run the command again. |
| `… is not the absolute path of an existing directory` | The directory is missing, or its storage is not mounted. | Mount it or create it, and run the command again. |
| `another audit archive is running`, or `another run archived entries meanwhile` | The timer's run has not ended, or has just ended. | Wait for it, then run the command again. |
| `others may write into …` | Other accounts could change the files. | `chown root:root` and `chmod 0700` the directory. |
| `… is not a regular file` | A link or a directory has the archive's name. | Find out who put it there, move it away, and run the command again. |
| `Operation not supported` with the archive's name | The storage has no hard links, as some Windows shares. | Archive to a local directory, and copy the files from there. |
| `Warning: entry … keeps them in the database` | An entry has a later time than the ones after it. The server's clock may have been wrong, or somebody made the entry up. | Open the entry in **Audit log**. The entries after it stay until that time is itself past the retention period, which for a made-up time may be never. They are safe where they are. |
| `… and its name says otherwise` | The file was renamed, or its content was replaced. | Compare its `sha256`, as described above. |
| `… does not go on where … ends` | `audit verify-archive` got files with a gap between them. | Look for the missing file, also in the backups of the directory. |
| The alert **The audit trail was altered** after going back to an older release | That release does not know of archives. | Install the newer release again. |

After you restore the database from a backup made before an archive run, its entries are back in the database. Run `audit archive` again: it writes the same files and deletes the entries.

## Details

| Setting | Meaning | Default |
|---|---|---|
| `APELORA_AUDIT_ARCHIVE_DIR` | The directory for the files | none: the command stops |
| `APELORA_AUDIT_RETENTION_DAYS` | Days that entries stay in the database: `0` for ever, or 30 to 36500 | `400` |

- **Whole months leave.** With 400 days, on 2 January 2027, everything written before 1 November 2025 is archived. So an entry stays up to a month longer than the setting.
- **Names:** `apelora-audit-2025-10-seals-187-207.jsonl` holds the entries of October 2025, sealed by the seals 187 to 207.
- **Content:** a first line that names the format and the columns, then the entries of each seal followed by the seal, then a last line. `at` is in microseconds since 1970, in UTC.
- **By hand:** a seal's digest is the SHA-256 of the digest before it and its entries, each followed by a line end. The first seal of all starts from the text `apelora-audit-seal/1`.
- **In the audit trail:** each file adds an entry `audit.archived`, with the file's name, its SHA-256, and its last seal. It reaches your log collection like every other entry.
- **Disk space:** PostgreSQL uses the space of the deleted entries for new ones. The database's files do not get smaller.

## Before you rely on it

- The commands ran on a database with 200,000 entries over two years. Ten files with 83,000 entries took under two seconds.
- A backup made after archiving passed the restore drill.
- It has not run for years on a real installation.
- Apelora does not delete the files. When your rules say they must go, delete them yourself, the oldest first. `audit verify-archive` then checks the rest from where they start.

## Further reading

- [ADR 0043](../adr/0043-old-audit-entries-leave-the-database-as-files.md): why it works this way.
- [Hardening Apelora, section 8](../guides/hardening-apelora.md#8-the-audit-trail): the audit trail, its seals and the log collection.
