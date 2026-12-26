#!/bin/sh
# move-sources.sh {overlays directory}
#
# Moves the `**Source**` lines, and the `**Reworded**` lines that name signals, of the five overlays to
# sources.md beside them, byte for byte. move-sources.awk, beside this file, makes the new files in a working
# directory; this script compares every line before and after, without that program, and only then replaces
# the old ones. Exits 0 when it finishes, 1 with `move-sources: {reason}` when it changed nothing or, if a
# replacement itself fails, when a second run will complete it.

LC_ALL=C
export LC_ALL

tmp=
die() {
  echo "move-sources: $1" >&2
  exit 1
}
trap 'status=$?; [ -z "$tmp" ] || rm -rf "$tmp"; exit $status' EXIT
trap 'exit 1' HUP INT TERM

[ $# -eq 1 ] || die 'give one argument, the overlays directory'
[ -n "$1" ] && [ -d "$1" ] || die "no such directory: $1"
case $1 in /*) dir=$1 ;; *) dir=./$1 ;; esac
case $0 in */*) here=${0%/*} ;; *) here=. ;; esac
[ -r "$here/move-sources.awk" ] || die "cannot read $here/move-sources.awk"

tmp=$dir/.move-sources.tmp
rm -rf "$tmp" || die "cannot remove $tmp, left by an earlier run"
mkdir "$tmp" "$tmp/new" "$tmp/put" || die "cannot write to $dir"

# Lists what a move must keep. Overlays: `L {overlay → title}` and the line for a provenance line, and
# `T {overlay}` and the line for every other but a rule's bare date line, in order. sources.md: `L {entry}` and
# the line, whatever it is; `H` for a line before the first entry. The overlays' names are their files'.
# shellcheck disable=SC2016
list='
  function strip(s) { sub(/^## /, "", s); sub(/[ \t]+$/, "", s); return s }
  function flush() { if (open != "") { print "move-sources: a fence is not closed in " was > "/dev/stderr"; bad = 1; exit 1 } }
  FNR == 1 {
    flush(); was = FILENAME; o = FILENAME; sub(/^.*\//, "", o); sub(/\.md$/, "", o); rule = ""
    if (o == "sources") next
  }
  o == "sources" {
    if (/^## /) { rule = strip($0); print "L " rule; next }
    if ($0 ~ /^[ \t]*$/) next
    print (rule == "" ? "H" : "L " rule) "\t" $0
    next
  }
  {
    fenced = open != ""
    if (match($0, /^[ \t]*(```+|~~~+)/)) {
      run = substr($0, 1, RLENGTH); gsub(/[ \t]/, "", run); rest = substr($0, RLENGTH + 1)
      if (open == "") { if (!(run ~ /`/ && rest ~ /`/)) open = run }
      else if (substr(run, 1, 1) == substr(open, 1, 1) && length(run) >= length(open) && rest ~ /^[ \t]*$/) open = ""
    }
    if (!fenced && /^## /) rule = strip($0)
    if (!fenced && rule != "") {
      day = "[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]"
      if ($0 ~ ("^[*][*]Reworded[*][*]:[ \t]*" day "[ \t]*$")) next
      if (/^\*\*Source\*\*:/ || $0 ~ ("^[*][*]Reworded[*][*]:[ \t]*" day)) { print "L " o " → " rule "\t" $0; next }
    }
    print "T " o "\t" $0
  }
  END { if (!bad) flush(); if (bad) exit 1 }
'

# lists {output} {file}…: {output}.lines, the provenance lines as a set, and {output}.text, the rest in order.
lists() {
  to=$1
  shift
  awk "$list" "$@" > "$to" || return 1
  awk '/^L [^\t]*\t/' "$to" > "$to.found" && sort -u "$to.found" > "$to.lines" || return 1
  awk '/^[TH]/' "$to" > "$to.text"
}

# The overlays there are, in the contract's order, then sources.md.
set --
for name in plan 'do' review auditor test-writer sources; do
  file=$dir/$name.md
  [ ! -L "$file" ] || die "$file is a symlink"
  [ -e "$file" ] || continue
  [ -f "$file" ] || die "$file is not a file"
  [ -r "$file" ] || die "cannot read $file"
  [ -w "$file" ] || die "cannot write $file"
  tr -d '\000' < "$file" > "$tmp/plain" || die "cannot read $file"
  cmp -s "$tmp/plain" "$file" || die "$file holds a NUL byte"
  tr -d '\r' < "$file" > "$tmp/plain" || die "cannot read $file"
  cmp -s "$tmp/plain" "$file" || die "$file holds a carriage return (CR)"
  if [ "$name" = sources ]; then
    [ "$(sed -n 1p "$file")" = '# Overlay sources' ] || die "$file does not open with the header '# Overlay sources'"
    awk '/^## / { sub(/[ \t]+$/, ""); if (seen[$0]++) { print substr($0, 4); exit } }' "$file" > "$tmp/twice" || die "cannot read $file"
    [ ! -s "$tmp/twice" ] || die "$file has two entries named: $(cat "$tmp/twice")"
  fi
  set -- "$@" "$file"
done

if [ $# -eq 0 ]; then
  echo '0 moved, 0 merged, 0 untouched, 0 left inline'
else
  lists "$tmp/before" "$@" || die 'cannot list the lines the overlays hold'
  MOVE_SOURCES_OUT=$tmp/new awk -f "$here/move-sources.awk" "$@" > "$tmp/report" || die 'the move failed; nothing was changed'

  # The new files with the old ones' modes, and the old ones that stay.
  set --
  for name in plan 'do' review auditor test-writer sources; do
    if [ -f "$tmp/new/$name.md" ]; then
      if [ -f "$dir/$name.md" ]; then cp -p "$dir/$name.md" "$tmp/put/$name.md" || die "cannot copy $dir/$name.md"; fi
      cat "$tmp/new/$name.md" > "$tmp/put/$name.md" || die "cannot write in $tmp"
      set -- "$@" "$tmp/put/$name.md"
    elif [ -f "$dir/$name.md" ]; then
      set -- "$@" "$dir/$name.md"
    fi
  done
  lists "$tmp/after" "$@" || die 'cannot list the lines the new files hold'
  cmp -s "$tmp/before.lines" "$tmp/after.lines" || die 'the move would lose or misplace a source line; nothing was changed'
  cmp -s "$tmp/before.text" "$tmp/after.text" || die 'the move would change the text of a rule; nothing was changed'

  # sources.md first: until an overlay is replaced too, its lines stand in both, and the next run merges them.
  for name in sources plan 'do' review auditor test-writer; do
    [ -f "$tmp/put/$name.md" ] || continue
    if [ -f "$dir/$name.md" ] && cmp -s "$tmp/put/$name.md" "$dir/$name.md"; then continue; fi
    mv "$tmp/put/$name.md" "$dir/$name.md" || die "cannot replace $dir/$name.md; no line is lost, and running this again completes the move"
  done
  cat "$tmp/report" || die 'cannot print the report'
fi

rm -rf "$tmp" || die "cannot remove $tmp"
tmp=
