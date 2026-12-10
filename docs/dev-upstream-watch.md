# Development upstream watcher

Checks the Production and MasterClass main branches every 10 minutes, with a manual run under Actions and a validation run on installation. GitHub schedules can be delayed. No updates means no scheduled build.

Production history is merged without force; any conflict stops the run. MasterClass updates apply a three-way patch between old and new normalized source snapshots. Local edits are not blindly overwritten. The existing importer's exclusions, no-delete policy and shared header/footer integration remain in effect. Website-owned Python and SQL lessons and recordings are protected. Unexpected file types, hidden paths, symlinks and oversized imports stop for review.

The candidate is published only after npm ci, high-severity audit, TypeScript, lint and build pass. The only push destination is Development main. No Azure credentials, PAT or Production write permissions are required. Incoming changes to automation files require review. If Dev advances during validation the run stops instead of force-pushing.

The .dev-sync-production marker records the last merged Production commit; masterclass-source.json records the last imported MasterClass commit. They advance with the validated candidate. When a run fails, inspect its logs, resolve the issue in Dev and rerun. Do not force-push. On public repositories, GitHub may disable schedules after 60 days without repository activity; re-enable in Actions if needed.
