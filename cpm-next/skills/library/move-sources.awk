# The move of move-sources.sh: reads the overlays and sources.md named as operands, writes each changed file
# to the directory in MOVE_SOURCES_OUT, and prints the report. Replaces nothing; the script checks and does that.
#
# A rule is a `## ` heading outside a fence, to the next. Its provenance lines are those outside a fence that
# start `**Source**:`, or `**Reworded**:` with text after the date.

function fail(why) { print "move-sources: " why > "/dev/stderr"; exit 1 }

# The fence state after a line: fmark is its character while one is open, flen its length.
function fence(s,   c, n, rest) {
  sub(/^[ \t]+/, "", s)
  c = substr(s, 1, 1)
  if (c != "`" && c != "~") return
  for (n = 1; substr(s, n + 1, 1) == c; n++);
  if (n < 3) return
  rest = substr(s, n + 1)
  if (fmark == "") {
    if (c == "`" && index(rest, "`")) return
    fmark = c; flen = n
  } else if (c == fmark && n >= flen && rest ~ /^[ \t]*$/) fmark = ""
}

# "source", "reworded" (a date, then text), "date" (a date alone) or "".
function kind(s) {
  if (index(s, "**Source**:") == 1) return "source"
  if (s ~ /^\*\*Reworded\*\*:[ \t]*[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]/)
    return s ~ /^\*\*Reworded\*\*:[ \t]*[0-9-]+[ \t]*$/ ? "date" : "reworded"
  return ""
}
function dateof(s) { match(s, /[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]/); return substr(s, RSTART, RLENGTH) "" }
function latest(key, s,   d) { d = dateof(s); if (d > last[key] "") last[key] = d }
function name(s) { sub(/^## /, "", s); sub(/[ \t]+$/, "", s); return s }

function readoverlay(file, o,   s, r, n, k) {
  n = 0; r = 0; fmark = ""
  while ((got = (getline s < file)) > 0) {
    text[o, ++n] = s
    if (fmark == "" && index(s, "## ") == 1) {
      r = ++rules; ruleof[r] = o; key[r] = o " → " name(s)
      holders[key[r]]++
    }
    owner[o, n] = r
    k = ""
    if (fmark == "" && r) {
      k = kind(s)
      if (k == "source" || k == "reworded") inline[r]++
      if (k == "date" && !dateline[r]) dateline[r] = n
      if (index(s, "**Added**:") == 1 && !added[r]) added[r] = n
    }
    what[o, n] = k
    fence(s)
  }
  if (got < 0) fail("cannot read " file)
  close(file)
  length_[o] = n
}

function readsources(file,   s, e, n) {
  n = 0; e = ""
  while ((got = (getline s < file)) > 0) {
    if (++n == 1) continue
    if (index(s, "## ") == 1) { e = name(s); entry[e] = 1; order[++entries] = e; continue }
    if (s ~ /^[ \t]*$/) continue
    if (e == "") preamble[++preambles] = s
    else had[e, ++hads[e]] = s
  }
  if (got < 0) fail("cannot read " file)
  close(file)
}

function add(e, s) { if (!((e, s) in seen)) { seen[e, s] = 1; now[e, ++nows[e]] = s } }

# A changed entry: source lines, then rewordings, then anything else, each kind as found, those it had first.
function mergeentry(e, r,   i, o, pass, k) {
  o = ruleof[r]
  for (pass = 1; pass <= 3; pass++) {
    for (i = 1; i <= hads[e]; i++) {
      k = kind(had[e, i])
      if ((pass == 1 && k == "source") || (pass == 2 && k == "reworded") || (pass == 3 && k != "source" && k != "reworded")) add(e, had[e, i])
    }
    for (i = 1; i <= length_[o]; i++)
      if (owner[o, i] == r && ((pass == 1 && what[o, i] == "source") || (pass == 2 && what[o, i] == "reworded"))) add(e, text[o, i])
  }
  changed[e] = 1
}

function putentry(e,   i, f) {
  if (written[e]) return
  written[e] = 1; f = out "/sources.md"
  printf "\n## %s\n", e > f
  if (changed[e]) for (i = 1; i <= nows[e]; i++) printf "%s\n", now[e, i] > f
  else for (i = 1; i <= hads[e]; i++) printf "%s\n", had[e, i] > f
}

function putoverlay(o,   i, r, k, f) {
  f = out "/" o ".md"
  for (i = 1; i <= length_[o]; i++) {
    r = owner[o, i]; k = what[o, i]
    if (r && moves[r]) {
      if (k == "source" || k == "reworded") continue
      if (k == "date") {
        if (i == dateline[r]) printf "%s\n", (dateof(text[o, i]) == last[key[r]] "" ? text[o, i] : "**Reworded**: " last[key[r]]) > f
        continue
      }
      printf "%s\n", text[o, i] > f
      if (last[key[r]] != "" && !dateline[r] && i == after[r]) printf "**Reworded**: %s\n", last[key[r]] > f
      continue
    }
    printf "%s\n", text[o, i] > f
  }
  if (close(f) != 0) fail("cannot write " f)
}

BEGIN {
  out = ENVIRON["MOVE_SOURCES_OUT"]
  for (a = 1; a < ARGC; a++) {
    o = ARGV[a]; sub(/^.*\//, "", o); sub(/\.md$/, "", o)
    if (o == "sources") readsources(ARGV[a])
    else { overlays[++count] = o; readoverlay(ARGV[a], o) }
  }

  for (r = 1; r <= rules; r++) {
    k = key[r]; o = ruleof[r]
    if (!inline[r]) { untouched++; continue }
    if (holders[k] > 1) {
      left++
      printf "left inline: %s: two rules share this title, rename one\n", k
      continue
    }
    if (k in entry) merged++; else { moved++; entry[k] = 1 }
    moves[r] = 1; touched[o] = 1; any = 1
    for (i = 1; i <= hads[k]; i++) if (kind(had[k, i]) ~ /^(reworded|date)$/) latest(k, had[k, i])
    for (i = 1; i <= length_[o]; i++) {
      if (owner[o, i] != r) continue
      if (!after[r]) after[r] = i
      if (what[o, i] == "reworded" || what[o, i] == "date") latest(k, text[o, i])
    }
    if (added[r]) after[r] = added[r]
    mergeentry(k, r)
  }

  # Entries with no rule, in overlay order and then those of no overlay read.
  split("plan do review auditor test-writer", five, " ")
  for (g = 1; g <= 6; g++) for (i = 1; i <= entries; i++) {
    if (order[i] in holders) continue
    n = 6
    for (h = 1; h <= 5; h++) if (index(order[i], five[h] " → ") == 1) n = h
    if (n == g) { gone[g, ++gones[g]] = order[i]; printf "no rule: %s\n", order[i] }
  }

  if (any) {
    f = out "/sources.md"
    printf "# Overlay sources\n" > f
    for (i = 1; i <= preambles; i++) printf "%s%s\n", (i == 1 ? "\n" : ""), preamble[i] > f
    for (g = 1; g <= 6; g++) {
      for (r = 1; r <= rules; r++) if (ruleof[r] == five[g] && (key[r] in entry)) putentry(key[r])
      for (i = 1; i <= gones[g]; i++) putentry(gone[g, i])
    }
    if (close(f) != 0) fail("cannot write " f)
    for (a = 1; a <= count; a++) if (touched[overlays[a]]) putoverlay(overlays[a])
  }
  printf "%d moved, %d merged, %d untouched, %d left inline\n", moved, merged, untouched, left
}
