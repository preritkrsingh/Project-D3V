import type { RoadmapPart } from '../../types/notes';

export const GIT_LINUX_GROUPS = [
  { label: 'Git & Collaboration', partNumbers: [1, 2, 3] },
  { label: 'Linux & Shell Debugging', partNumbers: [4, 5] },
];

export const GIT_LINUX_FOCUS_GUIDE = {
  focusFirst: [
    'Git object model, staging, commits, branches, merge vs rebase & conflict resolution (Parts 1–2)',
    'Clean PR hygiene, git revert/bisect/reflog recovery & .gitignore discipline (Parts 2–3)',
    'Linux filesystem, permissions, pipes (grep/awk/sed/jq), SSH & port/process debugging (Parts 4–5)',
  ],
  learnNext: [
    'Interactive rebase (squash/fixup) for clean commit history before merging PRs',
    'Reading systemd/journalctl logs and analyzing HTTP calls with curl -v',
  ],
  avoid: [
    'Running git push --force on shared main (use --force-with-lease on feature branches only)',
    'Committing .env files, private SSH keys, build artifacts, or IDE noise',
    'Memorizing obscure shell flags instead of mastering pipes & man/--help',
  ],
};

export const GIT_LINUX_ROADMAP: RoadmapPart[] = [
  {
    id: 'gl-part-1-git-core',
    partNumber: 1,
    title: 'Part 1 · Git Fundamentals & Mental Model',
    chapters: [
      {
        id: 'gl-1-internals',
        number: 1,
        title: 'Working Tree, Index, Commits & DAG',
        level: 'Core',
        subtopics: ['Working tree vs staging area vs HEAD', 'Blobs, trees, commits & SHA hashes', 'Commit graph (DAG) mental model', 'git status, diff & diff --staged'],
      },
      {
        id: 'gl-2-daily-commands',
        number: 2,
        title: 'Daily Workflow & History Inspection',
        level: 'Core',
        subtopics: ['init, clone, add -p, commit & push', 'git log --oneline --graph --decorate', 'git show, blame & search (-S / -G)', 'Atomic conventional commits'],
      },
      {
        id: 'gl-3-gitignore-config',
        number: 3,
        title: 'Config, .gitignore & Secret Hygiene',
        level: 'Core',
        subtopics: ['Global vs repo .gitconfig & aliases', '.gitignore rules & git rm --cached', 'Line endings (LF vs CRLF) & .editorconfig', 'Preventing leaked .env & API keys'],
      },
      {
        id: 'gl-4-undo-basics',
        number: 4,
        title: 'Undoing Mistakes Safely',
        level: 'Core',
        subtopics: ['git restore vs legacy checkout', 'reset (--soft / --mixed / --hard)', 'git revert for pushed commits', 'git commit --amend rules'],
      },
    ],
  },
  {
    id: 'gl-part-2-branching',
    partNumber: 2,
    title: 'Part 2 · Branching, Rebasing & Recovery',
    chapters: [
      {
        id: 'gl-5-branches-merge',
        number: 5,
        title: 'Branches, Fast-Forward & 3-Way Merge',
        level: 'Core',
        subtopics: ['Lightweight branch pointers', 'Fast-forward vs merge commit', 'Resolving merge conflicts cleanly', 'git merge --abort & diff3 markers'],
      },
      {
        id: 'gl-6-rebase-stash',
        number: 6,
        title: 'Rebase, Squash & Stashing',
        level: 'Intermediate',
        subtopics: ['merge vs rebase trade-offs', 'Interactive rebase (pick, squash, fixup, reword)', 'Golden rule: never rebase shared history', 'git stash push -u, list, pop & apply'],
      },
      {
        id: 'gl-7-recovery-tools',
        number: 7,
        title: 'Reflog, Cherry-Pick & Bisect',
        level: 'Intermediate',
        subtopics: ['Rescuing "lost" commits via git reflog', 'git cherry-pick hotfixes cleanly', 'git bisect binary-search bug finding', 'git worktree for parallel branches'],
      },
      {
        id: 'gl-8-tags-releases',
        number: 8,
        title: 'Tags, Releases & Sub-Workflows',
        level: 'Intermediate',
        subtopics: ['Lightweight vs annotated tags', 'Semantic versioning (MAJOR.MINOR.PATCH)', 'Release branches vs trunk-based dev', 'Git LFS basics for large assets'],
      },
    ],
  },
  {
    id: 'gl-part-3-collaboration',
    partNumber: 3,
    title: 'Part 3 · GitHub, PRs & Team Workflows',
    chapters: [
      {
        id: 'gl-9-remotes',
        number: 9,
        title: 'Remotes, Fetch vs Pull & Upstreams',
        level: 'Core',
        subtopics: ['origin vs upstream (forks)', 'fetch vs pull (--rebase / --ff-only)', 'Tracking branches & prune stale refs', 'SSH keys vs PAT authentication'],
      },
      {
        id: 'gl-10-branch-models',
        number: 10,
        title: 'GitHub Flow vs Trunk-Based vs GitFlow',
        level: 'Core',
        subtopics: ['Short-lived feature branches', 'Small PRs (<400 lines) ship faster', 'Branch protection & required checks', 'Squash-and-merge linear main'],
      },
      {
        id: 'gl-11-code-reviews',
        number: 11,
        title: 'Pull Requests & Code Review Craft',
        level: 'Core',
        subtopics: ['PR descriptions (what, why, test proof)', 'Reviewing logic, edge cases & security', 'Draft PRs for early feedback', 'Addressing review comments cleanly'],
      },
      {
        id: 'gl-12-hooks-signing',
        number: 12,
        title: 'Hooks, Pre-Commit & Signed Commits',
        level: 'Intermediate',
        subtopics: ['pre-commit formatting & secret scan', 'Husky / lint-staged / Spotless hooks', 'SSH/GPG commit signing (Verified)', 'CODEOWNERS & issue templates'],
      },
    ],
  },
  {
    id: 'gl-part-4-linux-shell',
    partNumber: 4,
    title: 'Part 4 · Linux Filesystem, Permissions & Shell',
    chapters: [
      {
        id: 'gl-13-filesystem',
        number: 13,
        title: 'Linux FHS, Paths & Navigation',
        level: 'Core',
        subtopics: ['/etc, /var/log, /usr, /tmp, /opt, /proc', 'Absolute vs relative paths & symlinks', 'ls -la, cp, mv, rm, mkdir -p, touch', 'Disk usage: df -h & du -sh *'],
      },
      {
        id: 'gl-14-permissions',
        number: 14,
        title: 'Users, Groups & File Permissions',
        level: 'Core',
        subtopics: ['rwx bits, octal (755/644/600) & umask', 'chmod, chown & sudo least privilege', 'Why SSH keys require chmod 600', 'Service users (non-root execution)'],
      },
      {
        id: 'gl-15-streams-pipes',
        number: 15,
        title: 'STDIN/STDOUT/STDERR, Pipes & Scripting',
        level: 'Core',
        subtopics: ['Redirects (>, >>, 2>&1, |, tee)', 'Exit codes ($?) & set -euo pipefail', 'Env vars, export, PATH & ~/.bashrc', 'Writing safe small bash scripts'],
      },
      {
        id: 'gl-16-text-tools',
        number: 16,
        title: 'Log & Text Processing Toolkit',
        level: 'Intermediate',
        subtopics: ['grep -rnE, ripgrep (rg) & less/tail -f', 'cut, sort, uniq -c, head, tail, wc', 'find with -name / -mtime / -exec', 'awk, sed basics & jq for JSON logs'],
      },
    ],
  },
  {
    id: 'gl-part-5-linux-ops',
    partNumber: 5,
    title: 'Part 5 · Processes, Networking & Debugging CLI',
    chapters: [
      {
        id: 'gl-17-processes',
        number: 17,
        title: 'Processes, Signals & Resource Checks',
        level: 'Core',
        subtopics: ['ps aux, top/htop, free -h & uptime', 'SIGTERM (15) vs SIGKILL (9) vs SIGHUP', 'Foreground/background jobs (&, fg, nohup)', 'Watching OOM killer via dmesg'],
      },
      {
        id: 'gl-18-services-cron',
        number: 18,
        title: 'systemd Services, Logs & Cron',
        level: 'Intermediate',
        subtopics: ['systemctl status/start/restart/enable', 'journalctl -u app -f --since', 'Package managers (apt / dnf / brew)', 'crontab syntax & flock overlap guard'],
      },
      {
        id: 'gl-19-net-cli',
        number: 19,
        title: 'Networking & Port Debugging CLI',
        level: 'Core',
        subtopics: ['curl -v / -i / -H / -d API testing', 'ss -tulpn & lsof -i :8080 conflicts', 'dig / nslookup, ping & nc port checks', 'Inspecting TLS certs with openssl s_client'],
      },
      {
        id: 'gl-20-ssh-transfers',
        number: 20,
        title: 'SSH, Tunnels & File Transfers',
        level: 'Intermediate',
        subtopics: ['SSH keygen, ~/.ssh/config & ssh-agent', 'Local port forwarding (SSH -L DB tunnel)', 'scp & rsync incremental sync', 'tar -czf / -xzf & checksum verification'],
      },
    ],
  },
];
